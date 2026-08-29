import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/container";

export const metadata: Metadata = {
  title: "ไม่พบหน้านี้",
};

export default function NotFound() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-md text-center">
        <p
          aria-hidden="true"
          className="text-sm font-semibold uppercase tracking-wide text-brand"
        >
          404
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          ไม่พบหน้าที่คุณกำลังหา
        </h1>
        <p className="mt-3 leading-relaxed text-ink-muted">
          หน้านี้อาจถูกย้าย ถูกลบ หรือลิงก์ที่คุณคลิกไม่ถูกต้อง
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center justify-center rounded-lg bg-brand px-6 font-semibold text-white transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          กลับหน้าแรก
        </Link>
      </div>
    </Container>
  );
}