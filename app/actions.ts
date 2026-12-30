"use server";

import { cookies } from "next/headers";
import { startSession } from "@/lib/auth";

export async function login(_: string, data: FormData) {
  return startSession(String(data.get("pin") ?? ""));
}

export async function logout() {
  (await cookies()).delete("mail_session");
}
