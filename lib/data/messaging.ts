import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";
import { otherPartyId, unreadFor } from "@/lib/domain/messaging";

type Client = Awaited<ReturnType<typeof createServerSupabaseClient>>;
type ConversationRow = Database["public"]["Tables"]["conversations"]["Row"];
type MessageRow = Database["public"]["Tables"]["messages"]["Row"];
type ConversationListRow = Pick<
  ConversationRow,
  | "id"
  | "listing_id"
  | "buyer_id"
  | "seller_id"
  | "last_message_at"
  | "last_message_preview"
  | "buyer_unread"
  | "seller_unread"
>;
type NotificationRow = Database["public"]["Tables"]["notifications"]["Row"];

/** Columns a participant needs. Never `select *`: keep responses minimal. */
const CONVERSATION_COLUMNS =
  "id, listing_id, buyer_id, seller_id, last_message_at, last_message_preview, buyer_unread, seller_unread, created_at" as const;
export const MESSAGE_COLUMNS =
  "id, conversation_id, sender_id, kind, body, offer_pkr, flagged, read_at, created_at" as const;
const NOTIFICATION_COLUMNS = "id, type, title, body, link, data, read_at, created_at" as const;

export type ChatMessage = Pick<
  MessageRow,
  | "id"
  | "conversation_id"
  | "sender_id"
  | "kind"
  | "body"
  | "offer_pkr"
  | "flagged"
  | "read_at"
  | "created_at"
>;
export type InboxNotification = Pick<
  NotificationRow,
  "id" | "type" | "title" | "body" | "link" | "data" | "read_at" | "created_at"
>;

export interface ConversationSummary {
  id: string;
  otherName: string | null;
  listingTitle: string | null;
  listingHref: string | null;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  unread: number;
}

export type Viewer =
  | { state: "unconfigured" }
  | { state: "signed_out" }
  | { state: "error" }
  | { state: "signed_in"; userId: string; client: Client };

/** Who is looking. Honest states only: no sample account when Supabase or a session is missing. */
export async function getMessagingViewer(): Promise<Viewer> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { state: "unconfigured" };
  }
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return { state: "signed_out" };
    return { state: "signed_in", userId: data.user.id, client };
  } catch {
    return { state: "error" };
  }
}

/** Display names come from `public_profiles` (no phone column exists there). */
async function displayNames(client: Client, ids: string[]) {
  const names = new Map<string, string>();
  if (ids.length === 0) return names;
  const { data } = await client.from("public_profiles").select("id, display_name").in("id", ids);
  for (const p of data ?? []) if (p.id && p.display_name) names.set(p.id, p.display_name);
  return names;
}

/** Listing titles the viewer may see (RLS: active/sold, or their own). */
async function listingInfo(client: Client, ids: string[]) {
  const info = new Map<string, { title: string; href: string }>();
  if (ids.length === 0) return info;
  const { data } = await client.from("listings").select("id, title, slug, short_id").in("id", ids);
  for (const l of data ?? []) {
    info.set(l.id, { title: l.title, href: `/listing/${l.slug}-${l.short_id}` });
  }
  return info;
}

function summarise(
  c: ConversationListRow,
  viewerId: string,
  names: Map<string, string>,
  listings: Map<string, { title: string; href: string }>,
): ConversationSummary {
  const listing = listings.get(c.listing_id);
  return {
    id: c.id,
    otherName: names.get(otherPartyId(c, viewerId)) ?? null,
    listingTitle: listing?.title ?? null,
    listingHref: listing?.href ?? null,
    lastMessageAt: c.last_message_at,
    lastMessagePreview: c.last_message_preview,
    unread: unreadFor(c, viewerId),
  };
}

export async function listConversations(
  client: Client,
  viewerId: string,
): Promise<ConversationSummary[]> {
  const { data, error } = await client
    .from("conversations")
    .select(CONVERSATION_COLUMNS)
    .order("last_message_at", { ascending: false, nullsFirst: false })
    .limit(100);
  if (error) throw new Error("Conversations could not be loaded");
  const rows: ConversationListRow[] = data;
  const [names, listings] = await Promise.all([
    displayNames(client, [...new Set(rows.map((c) => otherPartyId(c, viewerId)))]),
    listingInfo(client, [...new Set(rows.map((c) => c.listing_id))]),
  ]);
  return rows.map((c) => summarise(c, viewerId, names, listings));
}

/** One conversation with its latest 200 messages, oldest first. Null when not a participant. */
export async function getConversation(client: Client, viewerId: string, conversationId: string) {
  const { data: conversation, error } = await client
    .from("conversations")
    .select(CONVERSATION_COLUMNS)
    .eq("id", conversationId)
    .maybeSingle();
  if (error) throw new Error("Conversation could not be loaded");
  if (!conversation) return null;
  const row: ConversationListRow = conversation;
  const [{ data: messages, error: messagesError }, names, listings] = await Promise.all([
    client
      .from("messages")
      .select(MESSAGE_COLUMNS)
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(200),
    displayNames(client, [otherPartyId(row, viewerId)]),
    listingInfo(client, [row.listing_id]),
  ]);
  if (messagesError) throw new Error("Messages could not be loaded");
  return {
    summary: summarise(row, viewerId, names, listings),
    messages: [...(messages ?? [])].reverse() satisfies ChatMessage[],
  };
}

export async function listNotifications(client: Client): Promise<InboxNotification[]> {
  const { data, error } = await client
    .from("notifications")
    .select(NOTIFICATION_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("Notifications could not be loaded");
  return data satisfies InboxNotification[];
}
