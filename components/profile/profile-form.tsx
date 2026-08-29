"use client";

import { useActionState, useState } from "react";
import { updateProfileAction, type ProfileFormState } from "@/app/profile/actions";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Label from "@/components/ui/label";

const initialState: ProfileFormState = { status: "idle", message: "" };

type Props = {
  displayName: string;
  avatarUrl: string | null;
  phone: string | null;
};

const PRESET_AVATARS = [
  { emoji: "🏋️", label: "นักเพาะกาย", url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=200&h=200&fit=crop&crop=faces" },
  { emoji: "🏃", label: "นักวิ่ง", url: "https://images.unsplash.com/photo-1483721074577-0a4b3d881958?w=200&h=200&fit=crop&crop=faces" },
  { emoji: "🧘", label: "โยคะ", url: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=200&h=200&fit=crop&crop=faces" },
  { emoji: "🥊", label: "มวยไทย", url: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=200&h=200&fit=crop&crop=faces" },
  { emoji: "🚴", label: "ปั่นจักรยาน", url: "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=200&h=200&fit=crop&crop=faces" },
  { emoji: "⚡", label: "ฟิตเนส", url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200&h=200&fit=crop&crop=faces" },
];

export default function ProfileForm({ displayName, avatarUrl, phone }: Props) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialState,
  );
  const [selectedAvatar, setSelectedAvatar] = useState<string>(avatarUrl ?? "");

  return (
    <form action={formAction} className="space-y-6">
      {/* Avatar Preview & Presets */}
      <div className="rounded-2xl border border-line bg-surface-muted p-5">
        <div className="flex items-center gap-4">
          <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand bg-brand-tint text-xl font-bold text-brand shadow-sm">
            {selectedAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedAvatar}
                alt="Avatar preview"
                className="size-full object-cover"
                onError={() => setSelectedAvatar("")}
              />
            ) : (
              <span>{displayName.slice(0, 1).toUpperCase()}</span>
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">รูปโปรไฟล์ของคุณ</h3>
            <p className="text-xs text-ink-muted">
              เลือกจากรูปตัวอย่างด้านล่าง หรือใส่ลิงก์รูปภาพของคุณเอง
            </p>
          </div>
        </div>

        {/* Presets */}
        <div className="mt-4">
          <span className="text-xs font-semibold text-ink-muted">เลือกรูปสำเร็จรูป:</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESET_AVATARS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setSelectedAvatar(preset.url)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                  selectedAvatar === preset.url
                    ? "border-brand bg-brand text-white shadow-xs scale-105"
                    : "border-line bg-background text-ink hover:border-brand/40 hover:bg-brand-tint-soft"
                }`}
              >
                <span>{preset.emoji}</span>
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="displayName">ชื่อที่แสดง</Label>
        <Input
          id="displayName"
          name="displayName"
          defaultValue={displayName}
          required
          maxLength={100}
          autoComplete="name"
          aria-invalid={Boolean(state.errors?.displayName)}
          aria-describedby="displayName-help"
          className="mt-2"
        />
        <p
          id="displayName-help"
          className={state.errors?.displayName ? "mt-1 min-h-5 text-sm text-danger" : "mt-1 min-h-5 text-sm text-ink-muted"}
        >
          {state.errors?.displayName?.[0] ?? "ชื่อนี้จะแสดงบนโปรไฟล์ของคุณ"}
        </p>
      </div>

      <div>
        <Label htmlFor="avatarUrl">ลิงก์รูปโปรไฟล์ (URL)</Label>
        <Input
          id="avatarUrl"
          name="avatarUrl"
          type="url"
          inputMode="url"
          value={selectedAvatar}
          onChange={(e) => setSelectedAvatar(e.target.value)}
          placeholder="https://example.com/photo.jpg"
          maxLength={2048}
          aria-invalid={Boolean(state.errors?.avatarUrl)}
          aria-describedby="avatarUrl-help"
          className="mt-2"
        />
        <p
          id="avatarUrl-help"
          className={state.errors?.avatarUrl ? "mt-1 min-h-5 text-sm text-danger" : "mt-1 min-h-5 text-sm text-ink-muted"}
        >
          {state.errors?.avatarUrl?.[0] ?? "สามารถคลิกเลือกจากรูปสำเร็จรูปด้านบน หรือวางลิงก์รูปภาพ"}
        </p>
      </div>

      <div>
        <Label htmlFor="phone">เบอร์โทรศัพท์</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          defaultValue={phone ?? ""}
          placeholder="0812345678"
          maxLength={30}
          autoComplete="tel"
          aria-invalid={Boolean(state.errors?.phone)}
          aria-describedby="phone-help"
          className="mt-2"
        />
        <p
          id="phone-help"
          className={state.errors?.phone ? "mt-1 min-h-5 text-sm text-danger" : "mt-1 min-h-5 text-sm text-ink-muted"}
        >
          {state.errors?.phone?.[0] ?? "เก็บไว้ในบัญชีเท่านั้น ผู้อื่นจะไม่เห็นเบอร์นี้"}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" disabled={pending} className="whitespace-nowrap">
          {pending ? "กำลังบันทึก" : "บันทึกโปรไฟล์"}
        </Button>
        <p
          aria-live="polite"
          className={state.status === "error" ? "text-sm text-danger" : "text-sm text-brand"}
        >
          {state.message}
        </p>
      </div>
    </form>
  );
}
