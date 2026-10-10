import { Skeleton } from "@/components/ui/States";

/** Route-level loading state (rarely visible — every page is statically generated). */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="min-h-[100svh] bg-offwhite">
      <div className="h-[420px] bg-ink" />
      <div className="container-x -mt-16 grid gap-5 lg:grid-cols-3">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
