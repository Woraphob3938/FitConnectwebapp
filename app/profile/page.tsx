import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/auth/sign-out-button";
import ProfileForm from "@/components/profile/profile-form";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import Container from "@/components/ui/container";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { getOwnProfile } from "@/lib/db/queries/profiles";
import { formatDateTh } from "@/lib/format";
import { publicProfilePath } from "@/lib/profile";

export const metadata: Metadata = {
  title: "โปรไฟล์ของฉัน | FitConnect",
  description: "จัดการข้อมูลบัญชีและตรวจสอบสิ่งที่ผู้อื่นเห็นบน FitConnect",
};

const roleLabel = {
  user: "ลูกค้า",
  trainer: "เทรนเนอร์",
  admin: "ผู้ดูแลระบบ",
} as const;

const trainerStatusLabel = {
  draft: "ฉบับร่าง",
  pending_review: "รอตรวจสอบ",
  active: "เผยแพร่แล้ว",
  suspended: "ระงับการเผยแพร่",
} as const;

export default async function ProfilePage() {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const profile = await getOwnProfile(session.user.id);
  if (!profile) throw new Error("ไม่พบโปรไฟล์สำหรับบัญชีนี้");

  const publicPath = publicProfilePath({
    id: profile.id,
    role: profile.role,
    trainerSlug: profile.trainerSlug,
    trainerStatus: profile.trainerStatus,
  });

  return (
    <Container className="py-8 sm:py-12">
      <header className="max-w-2xl border-b border-line pb-6">
        <h1 className="min-w-0 [overflow-wrap:anywhere] text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          โปรไฟล์ของฉัน
        </h1>
        <p className="mt-2 leading-relaxed text-ink-muted">
          แก้ไขข้อมูลบัญชีและดูให้ชัดว่าข้อมูลส่วนไหนแสดงต่อผู้อื่น
        </p>
      </header>

      <div className="mt-8 grid min-w-0 gap-8 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-12">
        <aside className="self-start rounded-xl border border-line bg-brand-tint-soft p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <Avatar
              name={profile.displayName}
              src={profile.avatarUrl ?? undefined}
              className="size-16 text-xl"
            />
            <div className="min-w-0">
              <h2 className="[overflow-wrap:anywhere] text-xl font-semibold text-ink">
                {profile.displayName}
              </h2>
              <Badge variant="tint" className="mt-2">
                {roleLabel[profile.role]}
              </Badge>
            </div>
          </div>

          <dl className="mt-6 space-y-4 border-t border-line pt-5 text-sm">
            <div>
              <dt className="text-ink-muted">เป็นสมาชิกตั้งแต่</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatDateTh(profile.createdAt)}
              </dd>
            </div>
            {profile.role === "trainer" && profile.trainerStatus && (
              <div>
                <dt className="text-ink-muted">สถานะหน้าเทรนเนอร์</dt>
                <dd className="mt-1 font-medium text-ink">
                  {trainerStatusLabel[profile.trainerStatus]}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 border-t border-line pt-5">
            {publicPath ? (
              <Link
                href={publicPath}
                className="inline-flex min-h-11 items-center whitespace-nowrap font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:text-brand-bright active:text-brand focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                ดูหน้าที่ผู้อื่นเห็น
              </Link>
            ) : (
              <p className="text-sm leading-relaxed text-ink-muted">
                {profile.role === "trainer"
                  ? "หน้าเทรนเนอร์จะเปิดให้ผู้อื่นเห็นหลังผ่านการตรวจสอบ"
                  : "บัญชีผู้ดูแลระบบไม่มีหน้าโปรไฟล์สาธารณะ"}
              </p>
            )}
          </div>
        </aside>

        <main className="min-w-0 max-w-2xl">
          <section aria-labelledby="profile-details-heading">
            <h2 id="profile-details-heading" className="text-2xl font-semibold text-ink">
              ข้อมูลโปรไฟล์
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              ชื่อและรูปโปรไฟล์จะแสดงต่อผู้อื่น ส่วนเบอร์โทรศัพท์เก็บเป็นข้อมูลส่วนตัว
            </p>
            <div className="mt-6">
              <ProfileForm
                displayName={profile.displayName}
                avatarUrl={profile.avatarUrl}
                phone={profile.phone}
              />
            </div>
          </section>

          <section aria-labelledby="security-heading" className="mt-10 border-t border-line pt-7">
            <h2 id="security-heading" className="text-xl font-semibold text-ink">
              การเข้าสู่ระบบและความปลอดภัย
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              จัดการอีเมล รหัสผ่าน และเซสชันของบัญชีได้ในหน้าความปลอดภัย
            </p>
            <Link
              href="/auth/account"
              className="mt-4 inline-flex min-h-11 items-center whitespace-nowrap rounded-lg border border-line px-4 font-medium text-ink hover:bg-surface-muted active:bg-brand-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              จัดการความปลอดภัย
            </Link>
          </section>

          {profile.role === "trainer" && (
            <section aria-labelledby="certification-heading" className="mt-10 border-t border-line pt-7">
              <h2 id="certification-heading" className="text-xl font-semibold text-ink">
                ใบรับรองเทรนเนอร์
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                ยื่นเลขที่ใบรับรองและแหล่งตรวจสอบเพื่อรับเครื่องหมายยืนยันบนโปรไฟล์
              </p>
              <Link
                href="/trainer/certifications"
                className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-brand px-4 font-medium text-brand hover:bg-brand-tint-soft"
              >
                จัดการใบรับรอง
              </Link>
            </section>
          )}

          {profile.role === "admin" && (
            <section aria-labelledby="admin-certification-heading" className="mt-10 border-t border-line pt-7">
              <h2 id="admin-certification-heading" className="text-xl font-semibold text-ink">
                งานตรวจสอบของผู้ดูแล
              </h2>
              <Link
                href="/admin/certifications"
                className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-brand px-4 font-medium text-white hover:bg-brand-bright"
              >
                เปิดคิวตรวจใบรับรอง
              </Link>
            </section>
          )}

          {/* Sign Out */}
          <section
            aria-labelledby="signout-heading"
            className="mt-10 border-t border-line pt-7"
          >
            <h2
              id="signout-heading"
              className="text-xl font-semibold text-ink"
            >
              ออกจากระบบ
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              ออกจากระบบบัญชีนี้บนอุปกรณ์เครื่องนี้ คุณจะต้องเข้าสู่ระบบใหม่ในครั้งถัดไป
            </p>
            <div className="mt-4 max-w-xs">
              <SignOutButton />
            </div>
          </section>
        </main>
      </div>
    </Container>
  );
}
