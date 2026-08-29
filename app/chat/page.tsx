import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Container from "@/components/ui/container";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { listInbox } from "@/lib/db/queries/chat";

export const metadata: Metadata = {
  title: "ข้อความ — FitConnect",
};

export default async function ChatInboxPage() {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const inbox = await listInbox(session.user.id);

  return (
    <Container className="py-6 sm:py-10">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">ข้อความทั้งหมด</h1>
          <p className="mt-1 text-xs text-ink-muted sm:text-sm">
            ห้องสนทนากับเทรนเนอร์และลูกค้าของคุณ
          </p>
        </div>
        <span className="rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
          {inbox.length} บทสนทนา
        </span>
      </div>

      {inbox.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface-muted p-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-tint text-xl text-brand">
            💬
          </div>
          <p className="mt-3 text-base font-semibold text-ink">ยังไม่มีประวัติการสนทนา</p>
          <p className="mt-1 text-sm text-ink-muted">
            ห้องแชทจะถูกสร้างขึ้นอัตโนมัติเมื่อคุณส่งคำขอจองเซสชันกับเทรนเนอร์
          </p>
          <Link
            href="/trainers"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-brand px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            ค้นหาเทรนเนอร์
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {inbox.map((item) => (
            <li key={item.conversationId}>
              <Link
                href={`/chat/${item.conversationId}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-background p-4 shadow-2xs transition-all hover:border-brand hover:bg-brand-tint-soft hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white shadow-xs">
                    {item.otherName.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-ink">{item.otherName}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {item.lastMessageAt
                        ? `ข้อความล่าสุดเมื่อ ${formatChatDate(item.lastMessageAt)}`
                        : "เริ่มบทสนทนา"}
                    </p>
                  </div>
                </div>
                <span aria-hidden="true" className="shrink-0 text-lg font-bold text-ink-muted">
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}

function formatChatDate(date: Date): string {
  return new Date(date).toLocaleString("th-TH", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
