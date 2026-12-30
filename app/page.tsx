import { isAuthenticated } from "@/lib/auth";
import PinForm from "@/app/components/pin-form";
import { logout } from "@/app/actions";
import { getEmails } from "@/lib/netflix";
import EmailDashboard from "@/app/components/email-dashboard";
import { NetflixEmail } from "@/types/netflix-email";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!(await isAuthenticated())) return <PinForm />;

  let emails: NetflixEmail[] = [];
  let errorMessage = "";

  try {
    const result = await getEmails(1, 10);
    emails = result.emails;
  } catch (error) {
    console.error("Failed to load netflix emails:", error);
    errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
  }

  if (errorMessage) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl border bg-card p-6 shadow-sm text-center">
          <h1 className="text-lg font-bold text-red-500 mb-2">Error Loading Emails</h1>
          <p className="text-sm text-muted-foreground mb-4">
            {errorMessage}
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted transition"
          >
            Try Again
          </Link>
          <form action={logout}>
            <button className="mt-4 cursor-pointer text-sm underline">Keluar</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <EmailDashboard emails={emails} />
  );
}
