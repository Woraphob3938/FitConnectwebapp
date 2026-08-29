import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  conversationMembers,
  conversations,
  messages,
  profiles,
} from "@/lib/db/schema";

/**
 * Chat queries. Every function takes the caller's profile id and scopes the
 * query through `conversation_members` — non-members get empty results, so
 * the join is the authorization boundary (architecture §13).
 */

export interface InboxItem {
  conversationId: number;
  otherName: string;
  lastMessageAt: Date | null;
}

export async function listInbox(profileId: string, limit = 30): Promise<InboxItem[]> {
  const rows = await db
    .select({
      conversationId: conversations.id,
      lastMessageAt: conversations.lastMessageAt,
      updatedAt: conversations.updatedAt,
    })
    .from(conversationMembers)
    .innerJoin(
      conversations,
      eq(conversations.id, conversationMembers.conversationId),
    )
    .where(eq(conversationMembers.profileId, profileId))
    .orderBy(desc(sql`coalesce(${conversations.lastMessageAt}, ${conversations.updatedAt})`))
    .limit(limit);

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.conversationId);
  const others = await db
    .select({
      conversationId: conversationMembers.conversationId,
      otherName: profiles.displayName,
    })
    .from(conversationMembers)
    .innerJoin(profiles, eq(profiles.id, conversationMembers.profileId))
    .where(
      and(
        sql`${conversationMembers.conversationId} = ANY(${sql.raw(
          `ARRAY[${ids.join(",")}]::bigint[]`,
        )})`,
        ne(conversationMembers.profileId, profileId),
      ),
    );

  const nameByConversation = new Map(
    others.map((o) => [o.conversationId, o.otherName]),
  );

  return rows.map((r) => ({
    conversationId: r.conversationId,
    otherName: nameByConversation.get(r.conversationId) ?? "ผู้ใช้",
    lastMessageAt: r.lastMessageAt,
  }));
}

/** Thread metadata + membership check in one query. */
export async function getThreadForProfile(conversationId: number, profileId: string) {
  const [row] = await db
    .select({
      id: conversations.id,
      bookingId: conversations.bookingId,
      otherName: sql<string>`(
        SELECT p.display_name FROM conversation_members cm
        JOIN profiles p ON p.id = cm.profile_id
        WHERE cm.conversation_id = ${conversations.id}
          AND cm.profile_id <> ${profileId} LIMIT 1
      )`,
    })
    .from(conversations)
    .innerJoin(
      conversationMembers,
      and(
        eq(conversationMembers.conversationId, conversations.id),
        eq(conversationMembers.profileId, profileId),
      ),
    )
    .where(eq(conversations.id, conversationId))
    .limit(1);
  return row ?? null;
}


export interface ChatMessage {
  id: number;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: Date;
}

export async function listMessages(
  conversationId: number,
  profileId: string,
  limit = 100,
): Promise<ChatMessage[] | null> {
  // Membership gate — returns null when the caller is not a member.
  const [member] = await db
    .select({ x: conversationMembers.profileId })
    .from(conversationMembers)
    .where(
      and(
        eq(conversationMembers.conversationId, conversationId),
        eq(conversationMembers.profileId, profileId),
      ),
    )
    .limit(1);
  if (!member) return null;

  return db
    .select({
      id: messages.id,
      senderId: messages.senderId,
      senderName: profiles.displayName,
      body: messages.body,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .innerJoin(profiles, eq(profiles.id, messages.senderId))
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt))
    .limit(limit);
}

export async function sendMessage(
  conversationId: number,
  senderId: string,
  body: string,
): Promise<{ id: number } | null> {
  const [member] = await db
    .select({ x: conversationMembers.profileId })
    .from(conversationMembers)
    .where(
      and(
        eq(conversationMembers.conversationId, conversationId),
        eq(conversationMembers.profileId, senderId),
      ),
    )
    .limit(1);
  if (!member) return null;

  const [row] = await db
    .insert(messages)
    .values({ conversationId, senderId, body })
    .returning({ id: messages.id });

  await db
    .update(conversations)
    .set({ lastMessageAt: new Date(), updatedAt: new Date() })
    .where(eq(conversations.id, conversationId));

  return row;
}
