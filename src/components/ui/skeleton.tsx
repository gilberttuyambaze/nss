import { cn } from '@/lib/utils'

type SkeletonProps = React.HTMLAttributes<HTMLDivElement>

/** A neutral structural placeholder for content that is still loading. */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-slate-200/80', className)} {...props} />
}

/** Shared full-page shell for lazy routes and authentication gates. */
export function PageSkeleton({ label = 'Loading page' }: { label?: string }) {
  return (
    <div className="min-h-[48vh] bg-slate-50 px-4 py-10 sm:px-6" role="status" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div className="mx-auto max-w-6xl space-y-7">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-4 h-9 w-full max-w-xl" />
          <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
          <Skeleton className="mt-2 h-4 w-4/5 max-w-xl" />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="mt-5 h-5 w-3/4" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-5/6" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
