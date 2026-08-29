import "./load-env.mjs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "");
if (!sql) {
  console.error("No DATABASE_URL");
  process.exit(1);
}

const trainerUpdates = [
  {
    slug: "seed-somchai",
    avatarUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&auto=format&fit=crop&q=80",
    media: [
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slug: "seed-malee",
    avatarUrl: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500&auto=format&fit=crop&q=80",
    media: [
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slug: "seed-ekachai",
    avatarUrl: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=500&auto=format&fit=crop&q=80",
    media: [
      "https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slug: "seed-ploy",
    avatarUrl: "https://images.unsplash.com/photo-1594381898411-846e7d193883?w=500&auto=format&fit=crop&q=80",
    media: [
      "https://images.unsplash.com/photo-1594381898411-846e7d193883?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slug: "seed-nat",
    avatarUrl: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=500&auto=format&fit=crop&q=80",
    media: [
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1534367507873-d2d7e24c797f?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slug: "seed-aom",
    avatarUrl: "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=500&auto=format&fit=crop&q=80",
    media: [
      "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slug: "seed-big",
    avatarUrl: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=500&auto=format&fit=crop&q=80",
    media: [
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80",
    ],
  },
  {
    slug: "seed-kai",
    avatarUrl: "https://images.unsplash.com/photo-1483721074577-0a4b3d881958?w=500&auto=format&fit=crop&q=80",
    media: [
      "https://images.unsplash.com/photo-1483721074577-0a4b3d881958?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&auto=format&fit=crop&q=80",
    ],
  },
];

console.log("Updating trainer profile avatars and media in database...");

for (const t of trainerUpdates) {
  const [profile] = await sql`
    SELECT tp.id, tp.profile_id FROM trainer_profiles tp WHERE tp.slug = ${t.slug}
  `;
  if (!profile) {
    console.log(`Trainer profile not found for slug: ${t.slug}`);
    continue;
  }

  // Update profile avatar
  await sql`
    UPDATE profiles SET avatar_url = ${t.avatarUrl} WHERE id = ${profile.profile_id}
  `;

  // Clear existing media and insert updated trainer media
  await sql`
    DELETE FROM trainer_media WHERE trainer_profile_id = ${profile.id}
  `;

  for (let i = 0; i < t.media.length; i++) {
    await sql`
      INSERT INTO trainer_media (trainer_profile_id, url, alt_text, sort_order)
      VALUES (${profile.id}, ${t.media[i]}, ${`ภาพแนะนำ ${i + 1}`}, ${i})
    `;
  }

  console.log(`Updated images for trainer ${t.slug}`);
}

console.log("All trainer images updated successfully.");
