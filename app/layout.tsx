import type { Metadata } from "next";
import { Sarabun } from "next/font/google";
import BottomNav from "@/components/layout/bottom-nav";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import "./globals.css";

const sarabun = Sarabun({
  variable: "--font-sarabun",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "FitConnect",
    template: "%s | FitConnect",
  },
  description:
    "ฟิตเคอนเน็ต — แพลตฟอร์มที่เชื่อมต่อคุณกับเทรนเนอร์ส่วนตัวที่น่าเชื่อถือ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // @neondatabase/auth-ui's AuthView mounts a next-themes provider that
  // injects a <script> setting class="light" + color-scheme on <html> to avoid
  // a dark/light flash. That client-side mutation of <html> is an intentional,
  // expected difference from the server render, so suppress the hydration
  // warning on this root element only.
  return (
    <html lang="th" className={`${sarabun.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col pb-16 md:pb-0">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <BottomNav />
      </body>
    </html>
  );
}
