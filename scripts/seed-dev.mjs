// DEV-BRANCH-ONLY demo seed. Never run against production.
// Usage: DATABASE_URL_UNPOOLED=<dev-url> node scripts/seed-dev.mjs --reset
import "./load-env.mjs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL_UNPOOLED ?? "");
if (!sql) {
  console.error("No DATABASE_URL_UNPOOLED");
  process.exit(1);
}

if (process.argv.includes("--reset")) {
  await sql`
    DELETE FROM reviews WHERE booking_id IN (
      SELECT b.id FROM bookings b JOIN trainer_profiles tp ON tp.id = b.trainer_profile_id
      WHERE tp.slug LIKE 'seed-%'
    )
  `;
  await sql`
    DELETE FROM payments WHERE booking_id IN (
      SELECT b.id FROM bookings b JOIN trainer_profiles tp ON tp.id = b.trainer_profile_id
      WHERE tp.slug LIKE 'seed-%'
    )
  `;
  await sql`
    DELETE FROM bookings WHERE trainer_profile_id IN (
      SELECT id FROM trainer_profiles WHERE slug LIKE 'seed-%'
    )
  `;
  await sql`DELETE FROM trainer_media WHERE trainer_profile_id IN (SELECT id FROM trainer_profiles WHERE slug LIKE 'seed-%')`;
  await sql`DELETE FROM certifications WHERE trainer_profile_id IN (SELECT id FROM trainer_profiles WHERE slug LIKE 'seed-%')`;
  await sql`DELETE FROM trainer_specialties WHERE trainer_profile_id IN (SELECT id FROM trainer_profiles WHERE slug LIKE 'seed-%')`;
  await sql`DELETE FROM availability_rules WHERE trainer_profile_id IN (SELECT id FROM trainer_profiles WHERE slug LIKE 'seed-%')`;
  await sql`DELETE FROM trainer_profiles WHERE slug LIKE 'seed-%'`;
  await sql`DELETE FROM profiles WHERE id LIKE 'seed-%'`;
  await sql`DELETE FROM specialties WHERE name_th IN ('เวทเทรนนิ่ง','คาร์ดิโอ','โยคะ','พิลาทิส','ลดน้ำหนัก','ฟื้นฟูหลังบาดเจ็บ')`;
  console.log("seed reset done");
  process.exit(0);
}

const specialtyNames = [
  "เวทเทรนนิ่ง",
  "คาร์ดิโอ",
  "โยคะ",
  "พิลาทิส",
  "ลดน้ำหนัก",
  "ฟื้นฟูหลังบาดเจ็บ",
];
for (const name of specialtyNames) {
  await sql`INSERT INTO specialties (name_th) VALUES (${name}) ON CONFLICT DO NOTHING`;
}
const specRows = await sql`
  SELECT id, name_th FROM specialties WHERE name_th = ANY(${specialtyNames})
`;
const specId = Object.fromEntries(specRows.map((r) => [r.name_th, r.id]));

const trainers = [
  {
    slugSuffix: "somchai",
    name: "สมชาย ใจดี",
    headline: "โค้ชเวทเทรนนิ่ง 10 ปี จากสยามสแควร์",
    bio: "เน้นท่ายืนพื้นฐานที่ถูกต้อง ปลอดภัย และเห็นผลจริงภายใน 12 สัปดาห์ พร้อมแผนอาหารที่ทำตามได้จริง",
    city: "กรุงเทพมหานคร",
    district: "ปทุมวัน",
    rate: 50000,
    years: 10,
    specs: ["เวทเทรนนิ่ง", "ลดน้ำหนัก"],
    verified: true,
    rating: "4.90",
    count: 47,
    avatarUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&auto=format&fit=crop&q=80",
    mediaUrls: [
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slugSuffix: "malee",
    name: "มะลิ รักการ์ด",
    headline: "โยคะและพิลาทิสสำหรับมือใหม่ถึงขั้นสูง",
    bio: "เทรนเนอร์โยคะที่ได้รับการรับรอง เน้นการหายใจและการยืดเหยียดที่ถูกวิธี ลดอาการปวดหลังจากการนั่งทำงาน",
    city: "กรุงเทพมหานคร",
    district: "สุขุมวิท",
    rate: 42000,
    years: 6,
    specs: ["โยคะ", "พิลาทิส"],
    verified: true,
    rating: "4.70",
    count: 31,
    avatarUrl: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500&auto=format&fit=crop&q=80",
    mediaUrls: [
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slugSuffix: "ekachai",
    name: "เอกชัย แกร่งจริง",
    headline: "ฟื้นฟูหลังบาดเจ็บและเวทเทรนนิ่งเชิงป้องกัน",
    bio: "ทำงานร่วมกับนักกายภาพ เน้นโปรแกรมฟื้นฟูที่ปลอดภัยสำหรับผู้ที่มีอาการปวดเรื้อรัง",
    city: "เชียงใหม่",
    district: null,
    rate: 38000,
    years: 8,
    specs: ["ฟื้นฟูหลังบาดเจ็บ", "เวทเทรนนิ่ง"],
    verified: true,
    rating: "4.80",
    count: 22,
    avatarUrl: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=500&auto=format&fit=crop&q=80",
    mediaUrls: [
      "https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slugSuffix: "ploy",
    name: "พลอย มีพลัง",
    headline: "คาร์ดิโอ HIIT เผาผลาญสุดๆ",
    bio: "คลาส HIIT กลุ่มเล็กและเทรนส่วนตัว เหมาะกับคนที่เวลาน้อยแต่อยากเห็นผลเร็ว",
    city: "กรุงเทพมหานคร",
    district: "อโศก",
    rate: 35000,
    years: 4,
    specs: ["คาร์ดิโอ", "ลดน้ำหนัก"],
    verified: false,
    rating: "4.50",
    count: 12,
    avatarUrl: "https://images.unsplash.com/photo-1594381898411-846e7d193883?w=500&auto=format&fit=crop&q=80",
    mediaUrls: [
      "https://images.unsplash.com/photo-1594381898411-846e7d193883?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slugSuffix: "nat",
    name: "ณัฐ เน้นเป้าหมาย",
    headline: "ลดน้ำหนักแบบยั่งยืน ไม่ง้อยา",
    bio: "โปรแกรมลดน้ำหนักที่ออกแบบเฉพาะบุคคล ติดตามผลรายสัปดาห์ ไม่จำกัดการถาม-ตอบ",
    city: "ภูเก็ต",
    district: null,
    rate: 30000,
    years: 3,
    specs: ["ลดน้ำหนัก", "คาร์ดิโอ"],
    verified: false,
    rating: "4.30",
    count: 8,
    avatarUrl: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=500&auto=format&fit=crop&q=80",
    mediaUrls: [
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1534367507873-d2d7e24c797f?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slugSuffix: "aom",
    name: "อ้อม ยืดหยุ่น",
    headline: "พิลาทิสบนเรื่อง (Reformer) และแผ่นดิน",
    bio: "สอนพิลาทิสด้วยอุปกรณ์ครบครัน เน้น core strength และท่าทางที่ดี",
    city: "เชียงใหม่",
    district: "นิมมาน",
    rate: 40000,
    years: 5,
    specs: ["พิลาทิส", "โยคะ"],
    verified: false,
    rating: "4.60",
    count: 15,
    avatarUrl: "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=500&auto=format&fit=crop&q=80",
    mediaUrls: [
      "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slugSuffix: "big",
    name: "บิ๊ก เพิ่มพลัง",
    headline: "เพิ่มมวลกล้ามเนื้อสำหรับคนผอม",
    bio: "โปรแกรม bulk อย่างมีวิธี พร้อมคำแนะนำโภชนาการเพิ่มน้ำหนักอย่างถูกส่วน",
    city: "กรุงเทพมหานคร",
    district: "บางนา",
    rate: 45000,
    years: 7,
    specs: ["เวทเทรนนิ่ง"],
    verified: false,
    rating: null,
    count: 0,
    avatarUrl: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=500&auto=format&fit=crop&q=80",
    mediaUrls: [
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slugSuffix: "kai",
    name: "ไก่ ตื่นเช้า",
    headline: "เทรนเนอร์วิ่งและคาร์ดิโอเช้าตรี",
    bio: "พาวิ่งย่านเมืองเก่า ตื่นเช้าฟิตร่างกายก่อนเริ่มวัน",
    city: "ภูเก็ต",
    district: "เมืองเก่า",
    rate: 28000,
    years: 2,
    specs: ["คาร์ดิโอ"],
    verified: false,
    rating: "4.00",
    count: 3,
    avatarUrl: "https://images.unsplash.com/photo-1483721074577-0a4b3d881958?w=500&auto=format&fit=crop&q=80",
    mediaUrls: [
      "https://images.unsplash.com/photo-1483721074577-0a4b3d881958?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&auto=format&fit=crop&q=80",
    ],
  },
];

let inserted = 0;
for (const [index, t] of trainers.entries()) {
  const slug = `seed-${t.slugSuffix}`;
  const profileId = `seed-trainer-${t.slugSuffix}`;

  const existing = await sql`SELECT 1 FROM trainer_profiles WHERE slug = ${slug}`;
  if (existing.length > 0) {
    console.log(`skip ${slug} (exists)`);
    continue;
  }

  await sql`
    INSERT INTO profiles (id, role, display_name, avatar_url)
    VALUES (${profileId}, 'trainer', ${t.name}, ${t.avatarUrl})
  `;
  const [tp] = await sql`
    INSERT INTO trainer_profiles
      (profile_id, slug, headline, bio, city, district, hourly_rate,
       years_experience, status, verified, rating_avg, review_count)
    VALUES (${profileId}, ${slug}, ${t.headline}, ${t.bio}, ${t.city},
            ${t.district}, ${t.rate}, ${t.years}, 'active', ${t.verified},
            ${t.rating}, ${t.count})
    RETURNING id
  `;

  for (let i = 0; i < t.mediaUrls.length; i++) {
    await sql`
      INSERT INTO trainer_media (trainer_profile_id, url, alt_text, sort_order)
      VALUES (${tp.id}, ${t.mediaUrls[i]},
              ${`ภาพแนะนำ ${i + 1}`}, ${i})
    `;
  }

  for (const name of t.specs) {
    const id = specId[name];
    if (id !== undefined) {
      await sql`
        INSERT INTO trainer_specialties (trainer_profile_id, specialty_id)
        VALUES (${tp.id}, ${id}) ON CONFLICT DO NOTHING
      `;
    }
  }

  // Mon–Fri evenings for everyone; Sat morning for the first three.
  for (let weekday = 1; weekday <= 5; weekday++) {
    await sql`
      INSERT INTO availability_rules
        (trainer_profile_id, weekday, start_time, end_time)
      VALUES (${tp.id}, ${weekday}, '17:00', '21:00')
    `;
  }
  if (index < 3) {
    await sql`
      INSERT INTO availability_rules
        (trainer_profile_id, weekday, start_time, end_time)
      VALUES (${tp.id}, 6, '08:00', '11:00')
    `;
  }

  if (t.verified) {
    await sql`
      INSERT INTO certifications
        (trainer_profile_id, name, issuer, status, reviewed_by)
      VALUES
        (${tp.id}, 'Certified Personal Trainer (Level 2)', 'Sports Authority', 'approved', NULL),
        (${tp.id}, 'CPR / AED Certified', 'Thai Red Cross', 'pending', NULL)
    `;
  }
  inserted += 1;
}

// Demo clients + completed bookings + payments + reviews for the first three trainers.
const demoReviews = [
  { trainer: "seed-somchai", client: "seed-client-1", name: "ปกรณ์ ว.", rating: 5, comment: "โค้ชใจเย็น สอนละเอียด ท่าถูกต้องตั้งแต่วันแรก ผลลัพธ์ชัดหลัง 2 เดือน" },
  { trainer: "seed-somchai", client: "seed-client-2", name: "กันต์ ศ.", rating: 5, comment: "แผนอาหารทำได้จริง ไม่หิว ไม่เครียด" },
  { trainer: "seed-malee", client: "seed-client-3", name: "ฟ้า ใส", rating: 5, comment: "อาการปวดหลังจากนั่งทำงานดีขึ้นมากค่ะ" },
  { trainer: "seed-malee", client: "seed-client-4", name: "มินท์", rating: 4, comment: "ช้าๆ แต่ชัวร์ ครูใจดีมาก" },
  { trainer: "seed-ekachai", client: "seed-client-5", name: "ต้น กล้วยไม้", rating: 5, comment: "หลังผ่าตัดเข่า ตอนนี้เดินปกติแล้ว ขอบคุณครับ" },
];

for (const r of demoReviews) {
  const exists = await sql`SELECT 1 FROM profiles WHERE id = ${r.client}`;
  if (exists.length === 0) {
    await sql`
      INSERT INTO profiles (id, display_name) VALUES (${r.client}, ${r.name})
    `;
  }
  const [tp] = await sql`SELECT id, hourly_rate FROM trainer_profiles WHERE slug = ${r.trainer}`;
  if (!tp) continue;
  const [booking] = await sql`
    INSERT INTO bookings
      (client_id, trainer_profile_id, scheduled_start, scheduled_end,
       status, price_amount, currency)
    VALUES (${r.client}, ${tp.id}, '2026-07-15T10:00:00Z',
            '2026-07-15T11:00:00Z', 'completed', ${tp.hourly_rate}, 'THB')
    RETURNING id
  `;
  await sql`
    INSERT INTO payments (booking_id, provider, amount, currency, status, paid_at)
    VALUES (${booking.id}, 'demo', ${tp.hourly_rate}, 'THB', 'succeeded',
            '2026-07-14T09:00:00Z')
  `;
  await sql`
    INSERT INTO reviews (booking_id, author_id, trainer_profile_id, rating, comment)
    VALUES (${booking.id}, ${r.client}, ${tp.id}, ${r.rating}, ${r.comment})
  `;
}

console.log(`seeded trainers: ${inserted}, demo reviews: ${demoReviews.length}`);

