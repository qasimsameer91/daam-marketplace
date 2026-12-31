"use server";

import { getMessagingViewer, MESSAGE_COLUMNS, type ChatMessage } from "@/lib/data/messaging";
import { messagingErrorFromDb, type MessagingError } from "@/lib/domain/messaging";
import {
  conversationIdSchema,
  sendMessageSchema,
  startConversationSchema,
} from "@/lib/validation/messaging";

type Result<T> = { ok: true; data: T } | { ok: false; error: MessagingError };

async function signedIn() {
  const viewer = await getMessagingViewer();
  if (viewer.state === "signed_in") return { ok: true as const, viewer };
  const error: MessagingError =
    viewer.state === "unconfigured"
      ? "unconfigured"
      : viewer.state === "signed_out"
        ? "signed_out"
        : "failed";
  return { ok: false as const, error };
}

/** Buyer → seller. Returns the (new or existing) conversation id. RLS + DB function decide. */
export async function startConversation(input: unknown): Promise<Result<{ id: string }>> {
  const parsed = startConversationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const auth = await signedIn();
  if (!auth.ok) return auth;
  try {
    const { data, error } = await auth.viewer.client.rpc("start_conversation", {
      p_listing_id: parsed.data.listingId,
    });
    if (error || !data) return { ok: false, error: messagingErrorFromDb(error?.message) };
    return { ok: true, data: { id: data } };
  } catch {
    return { ok: false, error: "failed" };
  }
}

/** Text messages only. Body is stored and rendered as plain text. */
export async function sendMessage(input: unknown): Promise<Result<ChatMessage>> {
  const parsed = sendMessageSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const auth = await signedIn();
  if (!auth.ok) return auth;
  try {
    const { data, error } = await auth.viewer.client
      .from("messages")
      .insert({
        conversation_id: parsed.data.conversationId,
        sender_id: auth.viewer.userId,
        kind: "text",
        body: parsed.data.body,
      })
      .select(MESSAGE_COLUMNS)
      .single();
    if (error || !data) return { ok: false, error: messagingErrorFromDb(error?.message) };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "failed" };
  }
}

export async function markConversationRead(input: unknown): Promise<Result<null>> {
  const parsed = conversationIdSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const auth = await signedIn();
  if (!auth.ok) return auth;
  try {
    const { error } = await auth.viewer.client.rpc("mark_conversation_read", {
      p_conversation_id: parsed.data.conversationId,
    });
    return error
      ? { ok: false, error: messagingErrorFromDb(error.message) }
      : { ok: true, data: null };
  } catch {
    return { ok: false, error: "failed" };
  }
}
