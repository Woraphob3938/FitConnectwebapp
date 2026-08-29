import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Container from "@/components/ui/container";
import ChatThread from "@/components/chat/chat-thread";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { getThreadForProfile, listMessages } from "@/lib/db/queries/chat";

export const metadata: Metadata = {
  title: "แชท — FitConnect",
};

type Props = { params: Promise<{ id: string }> };

export default async function ChatThreadPage({ params }: Props) {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const { id } = await params;
  const conversationId = Number(id);
  if (!Number.isInteger(conversationId) || conversationId <= 0) notFound();

  const thread = await getThreadForProfile(conversationId, session.user.id);
  if (!thread) notFound();

  const messages = await listMessages(conversationId, session.user.id);

  return (
    <Container className="flex h-[calc(100svh-8rem)] flex-col py-4 sm:py-6">
      <header className="flex items-center gap-3 border-b border-line pb-3">
        <Link
          href="/chat"
          className="text-sm font-medium text-brand hover:text-brand-bright"
          aria-label="กลับไปหน้าข้อความ"
        >
          ←
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-ink">{thread.otherName}</h1>
          {thread.bookingId !== null && (
            <p className="text-xs text-ink-muted">ห้องแชทจากการจองเซสชัน</p>
          )}
        </div>
      </header>

      <ChatThread
        conversationId={conversationId}
        currentUserId={session.user.id}
        initialMessages={messages ?? []}
      />
    </Container>
  );
}
