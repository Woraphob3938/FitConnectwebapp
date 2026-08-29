import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { listMessages, sendMessage } from "@/lib/db/queries/chat";

const sendSchema = z.object({ body: z.string().trim().min(1).max(4000) });

type RouteContext = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * GET /api/chat/[id]/messages — thread messages. listMessages scopes by
 * conversation membership, so non-members receive 403.
 */
export async function GET(_request: Request, context: RouteContext) {
  const session = await getSessionWithProfile();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const { id } = await context.params;
  const conversationId = parseId(id);
  if (conversationId === null) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }

  const messages = await listMessages(conversationId, session.user.id);
  if (messages === null) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  return NextResponse.json({ messages });
}

/** POST /api/chat/[id]/messages — send a message to a thread you belong to. */
export async function POST(request: Request, context: RouteContext) {
  const session = await getSessionWithProfile();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const { id } = await context.params;
  const conversationId = parseId(id);
  if (conversationId === null) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_failed" }, { status: 400 });
  }

  const row = await sendMessage(conversationId, session.user.id, parsed.data.body);
  if (row === null) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  return NextResponse.json({ id: row.id }, { status: 201 });
}
