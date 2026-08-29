import assert from "node:assert/strict";
import test from "node:test";
import {
  certificateSubmissionSchema,
  classifyCredentialUrl,
  reviewDecisionSchema,
} from "../lib/certifications.ts";

test("recognizes official Thai credential hosts without trusting lookalike domains", () => {
  assert.deepEqual(classifyCredentialUrl("https://tpqi-net.tpqi.go.th/qualifications/1639"), {
    kind: "trusted",
    hostname: "tpqi-net.tpqi.go.th",
    issuerName: "สถาบันคุณวุฒิวิชาชีพ (องค์การมหาชน)",
  });
  assert.equal(
    classifyCredentialUrl("https://fitthai.com.evil.example/certificate/123").kind,
    "manual",
  );
});

test("accepts Thai certificates from other HTTPS issuers for manual review", () => {
  const parsed = certificateSubmissionSchema.parse({
    name: "ผู้ฝึกสอนส่วนบุคคล",
    issuer: "มหาวิทยาลัยตัวอย่าง",
    credentialNumber: "TH-CPT-001",
    credentialUrl: "https://certificate.example.ac.th/TH-CPT-001",
    issuedOn: "2026-01-01",
    expiresOn: "2028-01-01",
  });

  assert.equal(parsed.credentialNumber, "TH-CPT-001");
  assert.equal(classifyCredentialUrl(parsed.credentialUrl!).kind, "manual");
});

test("rejects unsafe credential links and impossible expiry dates", () => {
  assert.equal(
    certificateSubmissionSchema.safeParse({
      name: "ผู้ฝึกสอนส่วนบุคคล",
      issuer: "สถาบันตัวอย่าง",
      credentialNumber: "123",
      credentialUrl: "http://localhost:3000/private",
      issuedOn: "2026-01-01",
      expiresOn: "2025-01-01",
    }).success,
    false,
  );
});

test("requires a credential number or a verification link", () => {
  assert.equal(
    certificateSubmissionSchema.safeParse({
      name: "ผู้ฝึกสอนส่วนบุคคล",
      issuer: "สถาบันตัวอย่าง",
      credentialNumber: "",
      credentialUrl: "",
      issuedOn: "",
      expiresOn: "",
    }).success,
    false,
  );
});

test("requires an explanation when an admin rejects a certificate", () => {
  assert.equal(
    reviewDecisionSchema.safeParse({
      certificationId: "12",
      decision: "reject",
      rejectionReason: "",
    }).success,
    false,
  );
  assert.deepEqual(
    reviewDecisionSchema.parse({
      certificationId: "12",
      decision: "approve",
      rejectionReason: "",
    }),
    { certificationId: 12, decision: "approve", rejectionReason: null },
  );
});
