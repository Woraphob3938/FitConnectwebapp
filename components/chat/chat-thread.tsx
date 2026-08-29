"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Button from "@/components/ui/button";
import type { ChatMessage } from "@/lib/db/queries/chat";

type Props = {
  conversationId: number;
  currentUserId: string;
  initialMessages: ChatMessage[];
};

/**
 * Chat thread with lightweight polling (4s). No socket server in this phase —
 * polling keeps the deployment serverless-friendly and the UX responsive
 * enough for a booking-coordination thread.
 */
export default function ChatThread({
  conversationId,
  currentUserId,
  initialMessages,
}: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat/${conversationId}/messages`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { messages: ChatMessage[] };
      setMessages(data.messages);
    } catch {
      // Polling is best-effort; the next tick retries.
    }
  }, [conversationId]);

  useEffect(() => {
    const timer = window.setInterval(refresh, 4000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  async function handleSend(event: React.FormEvent) {
    event.preventDefault();
    const body = input.trim();
    if (body.length === 0 || sending) return;

    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/chat/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      if (!res.ok) {
        setError(res.status === 403 ? "คุณไม่มีสิทธิ์ส่งข้อความในห้องนี้" : "ส่งข้อความไม่สำเร็จ ลองอีกครั้ง");
      } else {
        setInput("");
        await refresh();
      }
    } catch {
      setError("ส่งข้อความไม่สำเร็จ ลองอีกครั้ง");
    } finally {
      setSending(false);
    }
  }

  const QUICK_STARTERS = [
    "👋 สวัสดีครับ สนใจนัดเทรนครับ",
    "🕒 สะดวกช่วงเวลาไหนบ้างครับ",
    "📍 สถานที่สะดวกนัดพบคือที่ไหนครับ",
    "🎯 อยากปรึกษาเรื่องตารางและเป้าหมายการฝึกครับ",
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Message List */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-1 py-4 [-ms-overflow-style:none] [scrollbar-width:thin]" aria-live="polite">
        {messages.length === 0 && (
          <div className="mx-auto my-auto max-w-sm py-8 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-tint text-xl">
              💬
            </div>
            <p className="mt-3 font-semibold text-ink">เริ่มการสนทนา</p>
            <p className="mt-1 text-xs text-ink-muted">
              ส่งข้อความทักทายหรือเลือกคำถามเริ่มต้นด้านล่างเพื่อปรึกษาเทรนเนอร์
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {QUICK_STARTERS.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => setInput(text)}
                  className="rounded-full border border-line bg-background px-3 py-1.5 text-xs font-medium text-ink shadow-2xs transition-all hover:border-brand hover:bg-brand-tint-soft hover:text-brand active:scale-95"
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => {
          const isMine = message.senderId === currentUserId;
          return (
            <div
              key={message.id}
              className={`flex ${isMine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-2xs sm:max-w-[70%] ${
                  isMine
                    ? "rounded-br-xs bg-brand text-white"
                    : "rounded-bl-xs border border-line bg-surface-muted text-ink"
                }`}
              >
                <p className="whitespace-pre-line break-words">{message.body}</p>
                <p
                  className={`mt-1 text-[10px] text-right font-medium ${
                    isMine ? "text-white/75" : "text-ink-muted"
                  }`}
                >
                  {formatMessageTime(message.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p role="alert" className="pb-2 text-xs font-medium text-danger">
          ⚠️ {error}
        </p>
      )}

      {/* Input bar */}
      <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-line bg-background pt-3 pb-1">
        <label htmlFor="chat-input" className="sr-only">
          ข้อความ
        </label>
        <input
          id="chat-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={4000}
          placeholder="พิมพ์ข้อความที่นี่…"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-full border border-line bg-surface-muted px-4 text-sm text-ink placeholder:text-ink-muted focus-visible:border-brand focus-visible:bg-background focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand sm:text-base"
        />
        <Button
          type="submit"
          disabled={sending || input.trim().length === 0}
          className="h-11 shrink-0 rounded-full px-5 font-semibold shadow-xs"
        >
          {sending ? "ส่ง…" : "ส่ง 📤"}
        </Button>
      </form>
    </div>
  );
}

function formatMessageTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
