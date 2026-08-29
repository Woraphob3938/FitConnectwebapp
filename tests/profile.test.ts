import assert from "node:assert/strict";
import test from "node:test";
import { profileInputSchema, publicProfilePath } from "../lib/profile.ts";

test("public profile paths expose only eligible profiles", () => {
  assert.equal(
    publicProfilePath({ id: "client-1", role: "user" }),
    "/profiles/client-1",
  );
  assert.equal(
    publicProfilePath({
      id: "trainer-1",
      role: "trainer",
      trainerSlug: "trainer-one",
      trainerStatus: "active",
    }),
    "/trainers/trainer-one",
  );
  assert.equal(
    publicProfilePath({
      id: "trainer-2",
      role: "trainer",
      trainerSlug: "trainer-two",
      trainerStatus: "draft",
    }),
    null,
  );
  assert.equal(publicProfilePath({ id: "admin-1", role: "admin" }), null);
});

test("profile input trims safe editable fields", () => {
  assert.deepEqual(
    profileInputSchema.parse({
      displayName: "  สมชาย ใจดี  ",
      avatarUrl: " https://example.com/avatar.jpg ",
      phone: " 0812345678 ",
    }),
    {
      displayName: "สมชาย ใจดี",
      avatarUrl: "https://example.com/avatar.jpg",
      phone: "0812345678",
    },
  );
});

test("profile input rejects invalid names and URLs", () => {
  assert.equal(
    profileInputSchema.safeParse({
      displayName: " ",
      avatarUrl: "not-a-url",
      phone: "",
    }).success,
    false,
  );
});

test("profile input accepts uploaded relative paths", () => {
  assert.deepEqual(
    profileInputSchema.parse({
      displayName: "สมชาย ใจดี",
      avatarUrl: "/uploads/avatars/avatar-12345.jpg",
      phone: "0812345678",
    }),
    {
      displayName: "สมชาย ใจดี",
      avatarUrl: "/uploads/avatars/avatar-12345.jpg",
      phone: "0812345678",
    },
  );
});

