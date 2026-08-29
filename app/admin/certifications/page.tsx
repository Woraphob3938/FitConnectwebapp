import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { reviewCertificationAction } from "@/app/admin/certifications/actions";
import Badge from "@/components/ui/badge";
import Container from "@/components/ui/container";
import Input from "@/components/ui/input";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { classifyCredentialUrl } from "@/lib/certifications";
import {
  getCertificateActor,
  listPendingCertifications,
} from "@/lib/db/queries/certifications";
import { formatDateTh } from "@/lib/format";

export const metadata: Metadata = {
  title: "ตรวจใบรับรองเทรนเนอร์ | FitConnect Admin",
};

type Props = {
  searchParams: Promise<{ updated?: string; error?: string }>;
};

export default async function AdminCertificationsPage({ searchParams }: Props) {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const actor = await getCertificateActor(session.user.id);
  if (!actor || actor.isBanned || actor.role !== "admin") redirect("/profile");

  const [params, pending] = await Promise.all([
    searchParams,
    listPendingCertifications(),
  ]);

  return (
    <Container className="py-8 sm:py-12">
      <header className="max-w-3xl border-b border-line pb-6">
        <Link href="/profile" className="text-sm font-medium text-brand hover:text-brand-bright">
          ← กลับโปรไฟล์
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          ตรวจสอบใบรับรอง
        </h1>
        <p className="mt-2 leading-relaxed text-ink-muted">
          อนุมัติเฉพาะเมื่อชื่อ เลขที่ใบรับรอง หน่วยงานผู้ออก และวันหมดอายุตรงกับแหล่งทางการ
        </p>
      </header>

      {params.updated && (
        <p className="mt-5 rounded-xl bg-brand-tint px-4 py-3 text-sm font-medium text-brand">
          บันทึกผลการตรวจสอบแล้ว
        </p>
      )}
      {params.error && (
        <p className="mt-5 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          ข้อมูลการตัดสินใจไม่ครบ กรุณาระบุเหตุผลเมื่อปฏิเสธ
        </p>
      )}

      <section aria-labelledby="pending-cert-heading" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="pending-cert-heading" className="text-xl font-semibold text-ink">
            รายการรอตรวจ ({pending.length})
          </h2>
          <Badge variant="outline">ตรวจโดยผู้ดูแลเท่านั้น</Badge>
        </div>

        {pending.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-line p-8 text-center text-ink-muted">
            ไม่มีใบรับรองรอตรวจในขณะนี้
          </p>
        ) : (
          <ul className="mt-4 space-y-5">
            {pending.map((cert) => {
              const source = cert.credentialUrl
                ? classifyCredentialUrl(cert.credentialUrl)
                : null;
              const isExpired = Boolean(
                cert.expiresOn && cert.expiresOn < new Date().toISOString().slice(0, 10),
              );
              return (
                <li key={cert.id} className="rounded-2xl border border-line bg-background p-5 sm:p-6">
                  <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,0.55fr)]">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-lg font-bold text-ink">{cert.name}</p>
                          <p className="mt-1 text-sm text-ink-muted">
                            {cert.issuer} · ผู้ยื่น {cert.trainerName}
                          </p>
                        </div>
                        <Badge variant={source?.kind === "trusted" ? "tint" : "outline"}>
                          {source?.kind === "trusted"
                            ? "โดเมนหน่วยงานที่รู้จัก"
                            : "ต้องตรวจด้วยคน"}
                        </Badge>
                      </div>

                      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-ink-muted">เลขที่ใบรับรอง</dt>
                          <dd className="mt-1 font-medium text-ink">
                            {cert.credentialNumber ?? "ไม่ได้ระบุ"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-muted">วันที่ออก / หมดอายุ</dt>
                          <dd className="mt-1 font-medium text-ink">
                            {cert.issuedOn ? formatDateTh(cert.issuedOn) : "ไม่ระบุ"}
                            {cert.expiresOn ? ` – ${formatDateTh(cert.expiresOn)}` : ""}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-muted">ส่งเมื่อ</dt>
                          <dd className="mt-1 font-medium text-ink">{formatDateTh(cert.createdAt)}</dd>
                        </div>
                      </dl>

                      {cert.credentialUrl ? (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-brand px-4 text-sm font-semibold text-brand hover:bg-brand-tint-soft"
                        >
                          เปิดแหล่งตรวจสอบ: {source?.hostname}
                        </a>
                      ) : (
                        <p className="mt-5 rounded-lg bg-surface-muted px-4 py-3 text-sm text-ink-muted">
                          ไม่มีลิงก์สาธารณะ กรุณาตรวจเลขที่ใบรับรองกับหน่วยงานผู้ออกโดยตรง
                        </p>
                      )}
                    </div>

                    <div className="space-y-4 border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      <form action={reviewCertificationAction}>
                        <input type="hidden" name="certificationId" value={cert.id} />
                        <input type="hidden" name="decision" value="approve" />
                        <input type="hidden" name="rejectionReason" value="" />
                        <button
                          type="submit"
                          disabled={isExpired}
                          className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-brand px-4 font-semibold text-white hover:bg-brand-bright disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isExpired ? "ใบรับรองหมดอายุ" : "ยืนยันว่าใบรับรองถูกต้อง"}
                        </button>
                      </form>

                      <form action={reviewCertificationAction} className="space-y-3">
                        <input type="hidden" name="certificationId" value={cert.id} />
                        <input type="hidden" name="decision" value="reject" />
                        <label htmlFor={`reason-${cert.id}`} className="text-sm font-medium text-ink">
                          เหตุผลที่ไม่ผ่าน
                        </label>
                        <Input
                          id={`reason-${cert.id}`}
                          name="rejectionReason"
                          required
                          minLength={3}
                          maxLength={500}
                          placeholder="เช่น ไม่พบเลขที่ใบรับรองในระบบของผู้ออก"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-danger px-4 font-semibold text-danger hover:bg-danger/10"
                        >
                          ปฏิเสธพร้อมแจ้งเหตุผล
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Container>
  );
}
