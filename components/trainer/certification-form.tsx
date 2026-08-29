"use client";

import { useActionState } from "react";
import {
  submitCertificationAction,
  type CertificateFormState,
} from "@/app/trainer/certifications/actions";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Label from "@/components/ui/label";

const initialState: CertificateFormState = { status: "idle", message: "" };

export default function CertificationForm() {
  const [state, action, pending] = useActionState(
    submitCertificationAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-5">
      <div>
        <Label htmlFor="name">ชื่อใบรับรอง</Label>
        <Input
          id="name"
          name="name"
          required
          maxLength={200}
          placeholder="เช่น ผู้ฝึกสอนกีฬา ชั้น 4 หรือ Certified Personal Trainer"
          aria-invalid={Boolean(state.errors?.name)}
          className="mt-2"
        />
        {state.errors?.name?.[0] && (
          <p className="mt-1 text-sm text-danger">{state.errors.name[0]}</p>
        )}
      </div>

      <div>
        <Label htmlFor="issuer">หน่วยงานผู้ออก</Label>
        <Input
          id="issuer"
          name="issuer"
          required
          maxLength={160}
          placeholder="เช่น สถาบันคุณวุฒิวิชาชีพ, การกีฬาแห่งประเทศไทย หรือ FIT Thailand"
          aria-invalid={Boolean(state.errors?.issuer)}
          className="mt-2"
        />
        {state.errors?.issuer?.[0] && (
          <p className="mt-1 text-sm text-danger">{state.errors.issuer[0]}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="credentialNumber">เลขที่ใบรับรอง</Label>
          <Input
            id="credentialNumber"
            name="credentialNumber"
            maxLength={100}
            placeholder="เช่น TH-CPT-001"
            aria-invalid={Boolean(state.errors?.credentialNumber)}
            className="mt-2"
          />
          {state.errors?.credentialNumber?.[0] && (
            <p className="mt-1 text-sm text-danger">
              {state.errors.credentialNumber[0]}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="credentialUrl">ลิงก์ตรวจสอบจากผู้ออก</Label>
          <Input
            id="credentialUrl"
            name="credentialUrl"
            type="url"
            inputMode="url"
            maxLength={2048}
            placeholder="https://..."
            aria-invalid={Boolean(state.errors?.credentialUrl)}
            className="mt-2"
          />
          {state.errors?.credentialUrl?.[0] && (
            <p className="mt-1 text-sm text-danger">{state.errors.credentialUrl[0]}</p>
          )}
        </div>
      </div>

      <p className="rounded-lg bg-brand-tint-soft px-4 py-3 text-sm leading-relaxed text-ink-muted">
        ต้องมีเลขที่ใบรับรองหรือลิงก์ตรวจสอบอย่างน้อยหนึ่งรายการ
        หากเป็นใบกระดาษ ทีมงานจะใช้เลขที่ใบรับรองติดต่อหน่วยงานผู้ออกเพื่อตรวจสอบ
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="issuedOn">วันที่ออกใบรับรอง</Label>
          <Input
            id="issuedOn"
            name="issuedOn"
            type="date"
            aria-invalid={Boolean(state.errors?.issuedOn)}
            className="mt-2"
          />
          {state.errors?.issuedOn?.[0] && (
            <p className="mt-1 text-sm text-danger">{state.errors.issuedOn[0]}</p>
          )}
        </div>
        <div>
          <Label htmlFor="expiresOn">วันหมดอายุ (ถ้ามี)</Label>
          <Input
            id="expiresOn"
            name="expiresOn"
            type="date"
            aria-invalid={Boolean(state.errors?.expiresOn)}
            className="mt-2"
          />
          {state.errors?.expiresOn?.[0] && (
            <p className="mt-1 text-sm text-danger">{state.errors.expiresOn[0]}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "กำลังส่ง" : "ส่งให้ทีมงานตรวจสอบ"}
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
