export default function Loading() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header Skeleton */}
      <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="space-y-2">
            {/* Title Skeleton */}
            <div className="h-6 w-36 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
            {/* Subtitle Skeleton */}
            <div className="h-3 w-28 animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60" />
          </div>

          {/* Button Skeleton */}
          <div className="h-9 w-24 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </header>

      {/* Email List Skeleton */}
      <div className="space-y-3 p-4">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border bg-card p-4 shadow-sm"
          >
            <div className="flex gap-3">
              {/* Circular Avatar Skeleton */}
              <div className="size-10 shrink-0 animate-pulse rounded-full bg-zinc-200/80 dark:bg-zinc-800/80" />

              <div className="min-w-0 flex-1 space-y-2.5">
                {/* Subject Skeletons (Double Line) */}
                <div className="h-4 w-3/4 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-4 w-1/2 animate-pulse rounded-md bg-zinc-200/80 dark:bg-zinc-800/80" />

                {/* From Sender Skeleton */}
                <div className="h-3 w-1/3 animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60" />

                {/* Date Skeleton */}
                <div className="h-3 w-1/4 animate-pulse rounded-md bg-zinc-200/40 dark:bg-zinc-800/40" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
