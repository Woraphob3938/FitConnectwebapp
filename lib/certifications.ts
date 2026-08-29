import { z } from "zod";

export const THAI_CERTIFICATE_ISSUERS = [
  {
    issuerName: "สถาบันคุณวุฒิวิชาชีพ (องค์การมหาชน)",
    domains: ["tpqi.go.th"],
  },
  {
    issuerName: "การกีฬาแห่งประเทศไทย",
    domains: ["sat.or.th"],
  },
  {
    issuerName: "กรมพลศึกษา",
    domains: ["dpe.go.th"],
  },
  {
    issuerName: "FIT Thailand",
    domains: ["fitthai.com"],
  },
] as const;

const optionalText = (max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(max).optional(),
  );

const optionalDate = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "รูปแบบวันที่ไม่ถูกต้อง").optional(),
);

function isSafeHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "https:" || url.username || url.password) return false;
    if (url.port && url.port !== "443") return false;
    if (host === "localhost" || host.endsWith(".local") || host === "::1") return false;
    if (/^(10\.|127\.|169\.254\.|192\.168\.)/.test(host)) return false;
    const private172 = /^172\.(\d{1,3})\./.exec(host);
    return !private172 || Number(private172[1]) < 16 || Number(private172[1]) > 31;
  } catch {
    return false;
  }
}

const optionalCredentialUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z
    .string()
    .trim()
    .max(2048)
    .refine(isSafeHttpsUrl, "ลิงก์ตรวจสอบต้องเป็น HTTPS ที่เปิดจากอินเทอร์เน็ตได้")
    .optional(),
);

export const certificateSubmissionSchema = z
  .object({
    name: z.string().trim().min(2, "กรุณาระบุชื่อใบรับรอง").max(200),
    issuer: z.string().trim().min(2, "กรุณาระบุหน่วยงานผู้ออก").max(160),
    credentialNumber: optionalText(100),
    credentialUrl: optionalCredentialUrl,
    issuedOn: optionalDate,
    expiresOn: optionalDate,
  })
  .superRefine((value, context) => {
    if (!value.credentialNumber && !value.credentialUrl) {
      context.addIssue({
        code: "custom",
        path: ["credentialNumber"],
        message: "กรุณาระบุเลขที่ใบรับรองหรือลิงก์ตรวจสอบ",
      });
    }
    if (value.issuedOn && value.expiresOn && value.expiresOn <= value.issuedOn) {
      context.addIssue({
        code: "custom",
        path: ["expiresOn"],
        message: "วันหมดอายุต้องอยู่หลังวันที่ออกใบรับรอง",
      });
    }
  });

export const reviewDecisionSchema = z
  .object({
    certificationId: z.coerce.number().int().positive(),
    decision: z.enum(["approve", "reject"]),
    rejectionReason: z.preprocess(
      (value) => (typeof value === "string" && value.trim() === "" ? null : value),
      z.string().trim().min(3).max(500).nullable(),
    ),
  })
  .superRefine((value, context) => {
    if (value.decision === "reject" && !value.rejectionReason) {
      context.addIssue({
        code: "custom",
        path: ["rejectionReason"],
        message: "กรุณาระบุเหตุผลที่ปฏิเสธ",
      });
    }
  });

export function classifyCredentialUrl(value: string):
  | { kind: "trusted"; hostname: string; issuerName: string }
  | { kind: "manual"; hostname: string }
  | { kind: "invalid"; hostname: null } {
  if (!isSafeHttpsUrl(value)) return { kind: "invalid", hostname: null };

  const hostname = new URL(value).hostname.toLowerCase();
  const issuer = THAI_CERTIFICATE_ISSUERS.find(({ domains }) =>
    domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)),
  );

  return issuer
    ? { kind: "trusted", hostname, issuerName: issuer.issuerName }
    : { kind: "manual", hostname };
}
