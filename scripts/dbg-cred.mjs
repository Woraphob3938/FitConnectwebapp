import "./load-env.mjs";
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const line = raw.split(/\r?\n/).find((l) => l.startsWith("DATABASE_URL_UNPOOLED=")) ?? "";
console.log("line len:", line.length, "| value quoted:", /="/.test(line));
const v = process.env.DATABASE_URL_UNPOOLED ?? "";
const at = v.indexOf("@");
console.log("value len:", v.length, "| proto:", JSON.stringify(v.slice(0, 13)), "| host part:", JSON.stringify(v.slice(at, at + 40)));
async function test(label, conn) {
  try { const c = neon(conn); await c`SELECT 1`; console.log(label, "=> OK"); }
  catch (e) { console.log(label, "=> FAIL:", String(e.message).slice(0, 55)); }
}
await test("A as-is        ", v);
await test("B +sslmode     ", v.includes("?") ? v : v + "?sslmode=require");
