import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const runtime = globalThis as typeof globalThis & {
  mailAuth?: { key: Buffer; failures: number; resetAt: number };
};
const auth = runtime.mailAuth ??= {
  key: randomBytes(32), failures: 0, resetAt: 0,
};

function sign(value: string) {
  return createHmac("sha256", auth.key).update(value).digest();
}

function token(pin: string, expires: number) {
  return expires + "." + sign(`session:${expires}:${pin}`).toString("hex");
}

export async function isAuthenticated() {
  const pin = process.env.APP_PIN;
  const value = (await cookies()).get("mail_session")?.value;
  if (!pin || !value) return false;
  const expires = Number(value.split(".")[0]);
  return expires > Date.now() && value === token(pin, expires);
}

export async function startSession(input: string) {
  const pin = process.env.APP_PIN;
  if (!pin) return "APP_PIN belum diatur di server.";
  const now = Date.now();
  if (now >= auth.resetAt) {
    auth.failures = 0;
    auth.resetAt = now + 60_000;
  }
  if (auth.failures >= 5) return "Terlalu banyak percobaan. Coba lagi dalam satu menit.";
  if (!timingSafeEqual(sign(input), sign(pin))) {
    auth.failures++;
    return "PIN salah.";
  }
  auth.failures = 0;
  const maxAge = 8 * 60 * 60;
  (await cookies()).set("mail_session", token(pin, now + maxAge * 1000), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge,
    secure: process.env.NODE_ENV === "production",
  });
  return "";
}
