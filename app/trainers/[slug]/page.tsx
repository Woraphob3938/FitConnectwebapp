import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/ui/container";
import Badge from "@/components/ui/badge";
import BookingPanel from "@/components/trainer/booking-panel";
import RatingStars from "@/components/trainer/rating-stars";
import Avatar from "@/components/ui/avatar";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { getTrainerBySlug } from "@/lib/db/queries/trainers";
import { formatDateTh, formatThb, formatTime, weekdayNameTh } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trainer = await getTrainerBySlug(slug);
  if (!trainer) return { title: "ไม่พบเทรนเนอร์" };
  return {
    title: `${trainer.displayName} — เทรนเนอร์${trainer.city}`,
    description: `${trainer.headline} · ${trainer.city}${
      trainer.district ? ` · ${trainer.district}` : ""
    } · เริ่มต้น ${formatThb(trainer.hourlyRate)}/ชั่วโมง`,
  };
}

export default async function TrainerProfilePage({ params }: Props) {
  const { slug } = await params;
  const trainer = await getTrainerBySlug(slug);
  if (!trainer) notFound();

  const session = await getSessionWithProfile();
  const isAuthed = Boolean(session?.user);
  const isOwnTrainer = session?.user?.id === trainer.profileId;

  return (
    <>
      <Container className="py-8 sm:py-10">
        {/* Hero */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <Avatar
            name={trainer.displayName}
            src={trainer.avatarUrl ?? undefined}
            className="size-24 sm:size-28 text-2xl"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {trainer.displayName}
              </h1>
              {trainer.verified && <Badge>ยืนยันแล้ว</Badge>}
            </div>
            <p className="mt-1 text-lg text-ink-muted">{trainer.headline}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <RatingStars value={trainer.ratingAvg === null ? null : Number(trainer.ratingAvg)} count={trainer.reviewCount} />
              <span className="text-ink-muted">
                📍 {trainer.city}
                {trainer.district ? ` · ${trainer.district}` : ""}
              </span>
              {trainer.yearsExperience !== null && (
                <span className="text-ink-muted">
                  ประสบการณ์ {trainer.yearsExperience} ปี
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main column */}
          <div className="space-y-10">
            <section aria-labelledby="bio-heading">
              <h2 id="bio-heading" className="text-xl font-semibold text-ink">
                เกี่ยวกับฉัน
              </h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-muted">
                {trainer.bio}
              </p>
            </section>

            {trainer.specialties.length > 0 && (
              <section aria-labelledby="specialties-heading">
                <h2 id="specialties-heading" className="text-xl font-semibold text-ink">
                  ความเชี่ยวชาญ
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {trainer.specialties.map((s) => (
                    <li
                      key={s.id}
                      className="rounded-full bg-brand-tint px-3 py-1 text-sm font-medium text-brand"
                    >
                      {s.nameTh}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="certs-heading">
              <h2 id="certs-heading" className="text-xl font-semibold text-ink">
                ใบรับรองและคุณวุฒิ
              </h2>
              {trainer.certifications.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">
                  ยังไม่มีใบรับรองที่ได้รับการยืนยัน
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {trainer.certifications.map((cert) => (
                    <li
                      key={cert.id}
                      className="flex items-start gap-3 rounded-xl border border-line p-4"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mt-0.5 size-5 shrink-0 text-brand"
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{cert.name}</p>
                        <p className="text-sm text-ink-muted">{cert.issuer}</p>
                        {cert.credentialNumber && (
                          <p className="mt-0.5 text-xs text-ink-muted">
                            เลขที่ใบรับรอง {cert.credentialNumber}
                          </p>
                        )}
                        {(cert.issuedOn || cert.expiresOn) && (
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {cert.issuedOn && `ออกให้ ${formatDateTh(cert.issuedOn)}`}
                            {cert.issuedOn && cert.expiresOn && " · "}
                            {cert.expiresOn && `หมดอายุ ${formatDateTh(cert.expiresOn)}`}
                          </p>
                        )}
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block text-xs font-medium text-brand underline hover:text-brand-bright"
                          >
                            ดูหลักฐาน
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {trainer.media.length > 0 && (
              <section aria-labelledby="gallery-heading">
                <h2 id="gallery-heading" className="text-xl font-semibold text-ink">
                  แกลเลอรี
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {trainer.media.map((m, index) => (
                    /* eslint-disable-next-line @next/next/no-img-element -- arbitrary remote trainer media */
                    <img
                      key={m.url + index}
                      src={m.url}
                      alt={m.altText ?? `ภาพที่ ${index + 1} ของ ${trainer.displayName}`}
                      loading="lazy"
                      className="aspect-square w-full rounded-lg object-cover shadow-sm transition-transform hover:scale-[1.02]"
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Weekly schedule visible on mobile */}
            <section className="lg:hidden" aria-labelledby="mobile-schedule-heading">
              <h2 id="mobile-schedule-heading" className="text-xl font-semibold text-ink">
                ตารางประจำสัปดาห์
              </h2>
              {trainer.weeklyHours.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">ยังไม่ระบุตาราง</p>
              ) : (
                <ul className="mt-3 divide-y divide-line rounded-xl border border-line p-4 text-sm">
                  {trainer.weeklyHours.map((rule, index) => (
                    <li key={index} className="flex justify-between py-2 first:pt-0 last:pb-0">
                      <span className="font-medium text-ink">
                        {weekdayNameTh(rule.weekday)}
                      </span>
                      <span className="text-ink-muted">
                        {formatTime(rule.startTime)} – {formatTime(rule.endTime)} น.
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="reviews-heading">
              <h2 id="reviews-heading" className="text-xl font-semibold text-ink">
                รีวิวจากลูกค้า
              </h2>
              {trainer.reviews.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">
                  ยังไม่มีรีวิว — เป็นคนแรกที่เทรนกับเทรนเนอร์ท่านนี้ได้เลย!
                </p>
              ) : (
                <ul className="mt-3 space-y-4">
                  {trainer.reviews.map((review) => (
                    <li key={review.id} className="rounded-xl border border-line p-4">
                      <RatingStars value={review.rating} />
                      {review.comment && (
                        <p className="mt-2 leading-relaxed text-ink">{review.comment}</p>
                      )}
                      <p className="mt-2 text-xs text-ink-muted">
                        {review.authorName} · {formatDateTh(review.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Mobile Booking Anchor Section */}
            <section id="booking-section" className="lg:hidden scroll-mt-20 rounded-2xl border-2 border-brand/20 bg-brand-tint-soft p-5">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <span className="text-sm font-medium text-ink-muted">อัตราต่อชั่วโมง</span>
                <span className="text-2xl font-bold text-brand">
                  {formatThb(trainer.hourlyRate)}
                </span>
              </div>
              <div className="mt-4">
                <BookingPanel
                  trainerProfileId={trainer.id}
                  hourlyRate={trainer.hourlyRate}
                  trainerName={trainer.displayName}
                  isAuthed={isAuthed}
                  isOwnTrainer={isOwnTrainer}
                />
              </div>
            </section>
          </div>

          {/* Desktop Sticky Sidebar */}
          <aside className="hidden space-y-6 lg:block">
            <div className="sticky top-24 rounded-xl border border-line bg-background p-5 shadow-sm">
              <div className="text-sm text-ink-muted">อัตราต่อชั่วโมง</div>
              <div className="mt-1 text-2xl font-bold text-brand">
                {formatThb(trainer.hourlyRate)}
              </div>
              <div className="mt-4">
                <BookingPanel
                  trainerProfileId={trainer.id}
                  hourlyRate={trainer.hourlyRate}
                  trainerName={trainer.displayName}
                  isAuthed={isAuthed}
                  isOwnTrainer={isOwnTrainer}
                />
              </div>
            </div>

            <div className="rounded-xl border border-line bg-background p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
                ตารางประจำสัปดาห์
              </h2>
              {trainer.weeklyHours.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">ยังไม่ระบุตาราง</p>
              ) : (
                <ul className="mt-3 space-y-1.5 text-sm">
                  {trainer.weeklyHours.map((rule, index) => (
                    <li key={index} className="flex justify-between gap-2">
                      <span className="font-medium text-ink">
                        {weekdayNameTh(rule.weekday)}
                      </span>
                      <span className="text-ink-muted">
                        {formatTime(rule.startTime)} – {formatTime(rule.endTime)} น.
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>

        {/* Mobile Sticky Bottom Booking Bar */}
        {!isOwnTrainer && (
          <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-line bg-background/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
            <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
              <div>
                <span className="text-xs text-ink-muted">เริ่มต้น</span>
                <div className="text-lg font-bold leading-tight text-brand">
                  {formatThb(trainer.hourlyRate)}
                  <span className="text-xs font-normal text-ink-muted"> /ชม.</span>
                </div>
              </div>
              <a
                href="#booking-section"
                className="inline-flex h-11 items-center justify-center rounded-lg bg-brand px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-bright active:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                จองเซสชันนี้
              </a>
            </div>
          </div>
        )}
      </Container>
    </>
  );
}
