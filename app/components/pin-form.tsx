"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export default function PinForm() {
  const [error, action, pending] = useActionState(login, "");
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form action={action} className="w-full max-w-sm space-y-4 rounded-2xl border p-6 shadow-sm">
        <h1 className="text-xl font-bold">Netflix Emails</h1>
        <label className="block text-sm">
          Masukkan PIN
          <input name="pin" type="password" inputMode="numeric" required
            autoComplete="current-password"
            className="mt-2 w-full rounded-lg border p-3 text-center text-xl tracking-widest" />
        </label>
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        <button disabled={pending} className="w-full cursor-pointer rounded-lg bg-red-600 py-3 font-semibold text-white disabled:opacity-60">
          {pending ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </main>
  );
}
