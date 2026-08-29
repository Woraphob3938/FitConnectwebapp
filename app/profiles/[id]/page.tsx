import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import Container from "@/components/ui/container";
import { getPublicProfile } from "@/lib/db/queries/profiles";
import { formatDateTh } from "@/lib/format";

export const metadata: Metadata = {
  title: "โปรไฟล์สมาชิก | FitConnect",
  description: "โปรไฟล์สมาชิก FitConnect",
};

type Props = { params: Promise<{ id: string }> };

export default async function PublicProfilePage({ params }: Props) {
  const { id } = await params;
  const profile = await getPublicProfile(id);

  if (
    profile?.role === "trainer" &&
    profile.trainerStatus === "active" &&
    profile.trainerSlug
  ) {
    redirect(`/trainers/${profile.trainerSlug}`);
  }

  if (!profile || profile.role !== "user") notFound();

  return (
    <Container className="py-8 sm:py-12">
      <article className="max-w-3xl">
        <header className="flex min-w-0 flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-center">
          <Avatar
            name={profile.displayName}
            src={profile.avatarUrl ?? undefined}
            className="size-20 text-2xl sm:size-24"
          />
          <div className="min-w-0">
            <h1 className="min-w-0 [overflow-wrap:anywhere] text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {profile.displayName}
            </h1>
            <Badge variant="tint" className="mt-3">
              ลูกค้า
            </Badge>
          </div>
        </header>

        <section aria-labelledby="member-details" className="py-7">
          <h2 id="member-details" className="text-xl font-semibold text-ink">
            ข้อมูลสมาชิก
          </h2>
          <dl className="mt-4 max-w-md border-t border-line text-sm">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-line py-4">
              <dt className="text-ink-muted">บทบาท</dt>
              <dd className="font-medium text-ink">ลูกค้า</dd>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-line py-4">
              <dt className="text-ink-muted">เป็นสมาชิกตั้งแต่</dt>
              <dd className="font-medium text-ink">{formatDateTh(profile.createdAt)}</dd>
            </div>
          </dl>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-muted">
            เพื่อความเป็นส่วนตัว หน้านี้ไม่แสดงอีเมล เบอร์โทรศัพท์ หรือรหัสบัญชี
          </p>
        </section>
      </article>
    </Container>
  );
}
