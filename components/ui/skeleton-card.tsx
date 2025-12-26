import { cn } from "@/lib/utils"

interface SkeletonCardProps {
  className?: string
  lines?: number
  showAvatar?: boolean
  showImage?: boolean
}

export function SkeletonCard({ className, lines = 3, showAvatar = false, showImage = false }: SkeletonCardProps) {
  return (
    <div className={cn("card-premium p-6 space-y-4", className)}>
      {showImage && <div className="skeleton h-40 w-full rounded-lg" />}

      <div className="flex items-center gap-4">
        {showAvatar && <div className="skeleton h-12 w-12 rounded-full flex-shrink-0" />}
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      </div>

      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="skeleton h-3" style={{ width: `${100 - i * 15}%` }} />
        ))}
      </div>
    </div>
  )
}

export function SkeletonKPI({ className }: { className?: string }) {
  return (
    <div className={cn("card-premium p-6", className)}>
      <div className="flex items-center justify-between mb-4">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-8 w-8 rounded-lg" />
      </div>
      <div className="skeleton h-8 w-32 mb-2" />
      <div className="skeleton h-3 w-20" />
    </div>
  )
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <div className="skeleton h-10 w-full rounded-lg" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-14 w-full rounded-lg" />
      ))}
    </div>
  )
}
