import { cn } from '../../utils';

export function Card({ children, className, ...props }) {
  return (
    <div className={cn('bg-white rounded-2xl border border-gray-100 shadow-sm', className)} {...props}>
      {children}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="shimmer h-48 w-full" />
      <div className="p-4 space-y-3">
        <div className="shimmer h-4 w-2/3 rounded-lg" />
        <div className="shimmer h-3 w-full rounded-lg" />
        <div className="shimmer h-3 w-1/2 rounded-lg" />
        <div className="flex justify-between items-center pt-2">
          <div className="shimmer h-5 w-16 rounded-lg" />
          <div className="shimmer h-9 w-24 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn('shimmer rounded-lg', className)} />;
}
