"use client";

import { logout } from "@/app/actions";

import { NetflixEmail } from "@/types/netflix-email";
import { Loader2, Mail, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

interface EmailDashboardProps {
  emails: NetflixEmail[];
}

export default function EmailDashboard({ emails }: EmailDashboardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedEmail, setSelectedEmail] = useState<number | null>(null);

  const handleRefresh = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div className="relative min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-bold">Netflix Emails</h1>
            <p className="text-xs text-muted-foreground">
              {emails.length} email terbaru
            </p>
          </div>

          <form action={logout} className="ml-auto mr-3">
            <button className="cursor-pointer text-sm hover:underline">Keluar</button>
          </form>
          <button
            onClick={handleRefresh}
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition hover:bg-muted disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Refresh
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="space-y-3 p-4">
        {isPending ? (
          /* Show Skeleton when Refreshing */
          Array.from({ length: 10 }).map((_, index) => (
            <div
              key={`skeleton-${index}`}
              className="overflow-hidden rounded-2xl border bg-card p-4 shadow-sm"
            >
              <div className="flex gap-3">
                <div className="size-10 shrink-0 animate-pulse rounded-full bg-zinc-200/80 dark:bg-zinc-800/80" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="h-4 w-3/4 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-4 w-1/2 animate-pulse rounded-md bg-zinc-200/80 dark:bg-zinc-800/80" />
                  <div className="h-3 w-1/3 animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60" />
                  <div className="h-3 w-1/4 animate-pulse rounded-md bg-zinc-200/40 dark:bg-zinc-800/40" />
                </div>
              </div>
            </div>
          ))
        ) : emails.length === 0 ? (
          <div className="rounded-2xl border p-6 text-center">
            <Mail className="mx-auto mb-3 size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Tidak ada email ditemukan
            </p>
          </div>
        ) : (
          emails.map((email, index) => {
            return (
              <div
                key={`${email.subject}-${index}`}
                className="overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md"
              >
                <button
                  onClick={() =>
                    setSelectedEmail(selectedEmail === index ? null : index)
                  }
                  className="w-full p-4 text-left cursor-pointer"
                >
                  <div className="flex gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-500/10">
                      <Mail className="size-5 text-red-500" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="line-clamp-2 text-sm font-semibold">
                        {email.subject}
                      </h2>

                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {email.from}
                      </p>

                      {email.date && (
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {new Date(email.date).toLocaleString("id-ID")}
                        </p>
                      )}
                    </div>
                  </div>
                </button>

                {selectedEmail === index && (
                  <div className="border-t bg-muted/30 p-4 overflow-x-auto">
                    {email.html ? (
                      <div
                        className="prose prose-sm max-w-none dark:prose-invert"
                        dangerouslySetInnerHTML={{
                          __html: email.html,
                        }}
                      />
                    ) : (
                      <pre className="whitespace-pre-wrap wrap-break-words text-xs">
                        {email.text}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
