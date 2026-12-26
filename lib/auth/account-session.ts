"use client";

import { useSyncExternalStore } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { getAuthMode } from "./auth-mode";
import { needsOnboarding } from "./profile-onboarding";

/**
 * The member's session as the browser sees it, shared by the header, dashboard and login page.
 * Demo mode never touches Supabase and always reports `demo`. In real mode it reads the user
 * (`getUser()`, checked by the Auth server) and their own profile row (RLS: own row only), and
 * follows sign-in / sign-out events. This is for display; access is enforced in `proxy.ts`.
 */
export type AccountSession =
  | { status: "demo" }
  | { status: "loading" }
  | { status: "signed_out" }
  | {
      status: "signed_in";
      userId: string;
      displayName: string;
      username: string | null;
      cityId: number | null;
      citySlug: string | null;
      needsOnboarding: boolean;
    };

const DEMO: AccountSession = { status: "demo" };
const LOADING: AccountSession = { status: "loading" };
const SIGNED_OUT: AccountSession = { status: "signed_out" };

let snapshot: AccountSession = LOADING;
let started = false;
let loadSeq = 0;
const listeners = new Set<() => void>();

function emit(next: AccountSession) {
  snapshot = next;
  for (const listener of listeners) listener();
}

type ProfileRow = {
  display_name: string;
  username: string | null;
  city_id: number | null;
  cities: { slug: string } | null;
};

async function load(): Promise<void> {
  const seq = ++loadSeq;
  try {
    const supabase = createBrowserSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (seq !== loadSeq) return;
    if (!user) return emit(SIGNED_OUT);
    const { data } = await supabase
      .from("profiles")
      .select("display_name, username, city_id, cities(slug)")
      .eq("id", user.id)
      .maybeSingle();
    if (seq !== loadSeq) return;
    const profile = (data ?? null) as ProfileRow | null;
    emit({
      status: "signed_in",
      userId: user.id,
      displayName: profile?.display_name?.trim() ?? "",
      username: profile?.username ?? null,
      cityId: profile?.city_id ?? null,
      citySlug: profile?.cities?.slug ?? null,
      needsOnboarding: needsOnboarding(profile),
    });
  } catch {
    if (seq === loadSeq) emit(SIGNED_OUT);
  }
}

function start() {
  if (started || getAuthMode() !== "real") return;
  started = true;
  void load();
  try {
    createBrowserSupabaseClient().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        loadSeq++;
        emit(SIGNED_OUT);
      } else if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        void load();
      }
    });
  } catch {
    emit(SIGNED_OUT);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => listeners.delete(listener);
}

const getSnapshot = () => (getAuthMode() === "real" ? snapshot : DEMO);
const getServerSnapshot = () => (getAuthMode() === "real" ? LOADING : DEMO);

export function useAccountSession(): AccountSession {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Re-read after the server changed the session or profile (verify, onboarding). */
export function refreshAccountSession(): Promise<void> {
  if (getAuthMode() !== "real") return Promise.resolve();
  start();
  return load();
}

/** Sign out in this browser (clears the session cookies; Supabase revokes the refresh token). */
export async function signOutAccount(): Promise<boolean> {
  if (getAuthMode() !== "real") return false;
  try {
    const { error } = await createBrowserSupabaseClient().auth.signOut();
    loadSeq++;
    emit(SIGNED_OUT);
    return !error;
  } catch {
    loadSeq++;
    emit(SIGNED_OUT);
    return false;
  }
}
