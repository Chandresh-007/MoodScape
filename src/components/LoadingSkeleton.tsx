import { motion } from 'framer-motion';

export default function LoadingSkeleton() {
  return (
    <div className="space-y-10 max-w-3xl animate-pulse">
      {/* Date & Chips Skeleton */}
      <div className="space-y-4">
        <div className="h-3.5 w-44 rounded-full skeleton-shimmer" />
        <div className="flex flex-wrap gap-2.5">
          <div className="h-7 w-28 rounded-full skeleton-shimmer" />
          <div className="h-7 w-36 rounded-full skeleton-shimmer" />
          <div className="h-7 w-32 rounded-full skeleton-shimmer" />
        </div>
      </div>

      {/* Title Skeleton */}
      <div className="space-y-3.5">
        <div className="h-12 sm:h-16 w-11/12 rounded-xl skeleton-shimmer" />
        <div className="h-12 sm:h-16 w-3/4 rounded-xl skeleton-shimmer" />
      </div>

      {/* Story Paragraph Skeleton */}
      <div className="space-y-3 max-w-2xl">
        <div className="h-4 w-full rounded skeleton-shimmer" />
        <div className="h-4 w-full rounded skeleton-shimmer" />
        <div className="h-4 w-11/12 rounded skeleton-shimmer" />
        <div className="h-4 w-4/5 rounded skeleton-shimmer" />
      </div>

      {/* Quote Pullout Skeleton */}
      <div className="p-6 rounded-2xl border border-white/[0.04] space-y-3 max-w-2xl">
        <div className="h-6 w-4/5 rounded skeleton-shimmer" />
        <div className="h-6 w-2/3 rounded skeleton-shimmer" />
      </div>

      {/* Autonomy Badge Skeleton */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="pt-6 border-t border-white/[0.04] space-y-3"
      >
        <div className="h-8 w-52 rounded-full skeleton-shimmer" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
          <div className="h-12 rounded-xl skeleton-shimmer" />
          <div className="h-12 rounded-xl skeleton-shimmer" />
        </div>
      </motion.div>
    </div>
  );
}
