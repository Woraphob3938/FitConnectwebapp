import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import CertificationForm from "@/components/trainer/certification-form";
import Badge from "@/components/ui/badge";
import Container from "@/components/ui/container";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { classifyCredentialUrl, THAI_CERTIFICATE_ISSUERS } from "@/lib/certifications";
import {
  getCertificateActor,
  listTrainerCertifications,
} from "@/lib/db/queries/certifications";
import { formatDateTh } from "@/lib/format";

export const metadata: Metadata = {
  title: "ตรวจสอบใบรับรองเทรนเนอร์ | FitConnect",
};

const statusLabel = {
  pending: "รอตรวจสอบ",
  approved: "ยืนยันแล้ว",
  rejected: "ไม่ผ่านการตรวจสอบ",
} as const;

export default async function TrainerCertificationsPage() {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const actor = await getCertificateActor(session.user.id);
  if (!actor || actor.isBanned || actor.role !== "trainer" || !actor.trainerProfileId) {
    redirect("/profile");
  }

  const certificates = await listTrainerCertifications(actor.trainerProfileId);

  return (
    <Container className="py-8 sm:py-12">
      <header className="max-w-3xl border-b border-line pb-6">
        <Link href="/trainer" className="text-sm font-medium text-brand hover:text-brand-bright">
          ← กลับแดชบอร์ดเทรนเนอร์
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          ใบรับรองของฉัน
        </h1>
        <p className="mt-2 leading-relaxed text-ink-muted">
          ใบรับรองจะแสดงต่อผู้ใช้หลังผู้ดูแลตรวจสอบกับแหล่งที่มาเรียบร้อยแล้ว
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
        <section aria-labelledby="submit-cert-heading" className="rounded-2xl border border-line p-5 sm:p-7">
          <h2 id="submit-cert-heading" className="text-xl font-semibold text-ink">
            ยื่นใบรับรองใหม่
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            รองรับใบรับรองไทยจากหน่วยงานรัฐ สถาบันการศึกษา สมาคมกีฬา และสถาบันฝึกอบรม
          </p>
          <div className="mt-6">
            <CertificationForm />
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl bg-brand-tint-soft p-5">
            <h2 className="font-semibold text-ink">แหล่งที่ระบบรู้จัก</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              {THAI_CERTIFICATE_ISSUERS.map((issuer) => (
                <li key={issuer.issuerName}>✓ {issuer.issuerName}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              สถาบันอื่นยังยื่นได้ แต่ต้องตรวจด้วยคนก่อนเสมอ
            </p>
          </section>

          <section aria-labelledby="cert-history-heading">
            <h2 id="cert-history-heading" className="text-xl font-semibold text-ink">
              ประวัติการยื่น ({certificates.length})
            </h2>
            {certificates.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-line p-5 text-sm text-ink-muted">
                ยังไม่มีใบรับรองที่ส่งเข้าระบบ
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {certificates.map((cert) => {
                  const source = cert.credentialUrl
                    ? classifyCredentialUrl(cert.credentialUrl)
                    : null;
                  return (
                    <li key={cert.id} className="rounded-xl border border-line p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-ink">{cert.name}</p>
                          <p className="text-sm text-ink-muted">{cert.issuer}</p>
                        </div>
                        <Badge variant={cert.status === "approved" ? "brand" : "outline"}>
                          {statusLabel[cert.status]}
                        </Badge>
                      </div>
                      {cert.credentialNumber && (
                        <p className="mt-2 text-xs text-ink-muted">
                          เลขที่ {cert.credentialNumber}
                        </p>
                      )}
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex text-xs font-medium text-brand underline"
                        >
                          เปิดแหล่งตรวจสอบ ({source?.hostname})
                        </a>
                      )}
                      <p className="mt-2 text-xs text-ink-muted">
                        ส่งเมื่อ {formatDateTh(cert.createdAt)}
                      </p>
                      {cert.rejectionReason && (
                        <p className="mt-2 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
                          เหตุผล: {cert.rejectionReason}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </Container>
  );
}
