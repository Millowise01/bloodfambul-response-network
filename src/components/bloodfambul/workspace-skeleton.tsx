import { Skeleton } from '@/components/ui/skeleton';

export function WorkspaceSkeleton() {
 return <div role="status" aria-label="Loading your workspace" className="workspace-loading">
  <span className="sr-only">Loading your workspace…</span>
  <Skeleton className="h-20 w-full rounded-none" />
  <div className="main-content">
   <Skeleton className="h-8 w-3/4 mb-3" /><Skeleton className="h-4 w-1/2 mb-7" />
   <div className="stat-grid">{[0,1,2,3].map(n => <Skeleton key={n} className="h-36 w-full" />)}</div>
   {[0,1,2].map(n => <div key={n} className="border-b py-6"><Skeleton className="h-6 w-2/3 mb-3" /><Skeleton className="h-10 w-full" /></div>)}
  </div>
 </div>;
}