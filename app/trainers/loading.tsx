import Container from "@/components/ui/container";
import Skeleton from "@/components/ui/skeleton";

/** Loading state for the trainer discovery grid (§25 loading states). */
export default function TrainersLoading() {
  return (
    <Container className="py-8 sm:py-10">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-2 h-4 w-32" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <Skeleton className="sticky top-6 h-96 rounded-xl" />
        </div>
        <div
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
          aria-hidden="true"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-line bg-background"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}
