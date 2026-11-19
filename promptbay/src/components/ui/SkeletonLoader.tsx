import { motion } from 'framer-motion';

interface SkeletonProps {
  type: 'text' | 'title' | 'image' | 'card' | 'form' | 'list' | 'table-row' | 'avatar' | 'badge' | 'button' | 'prompt-preview' | 'generator-card';
  className?: string;
  count?: number; // For repeating skeletons (list, table-row)
}

export default function SkeletonLoader({ type, className = '', count = 1 }: SkeletonProps) {
  const base = 'animate-pulse bg-border rounded';

  const renderSkeleton = () => {
    switch (type) {
      // ==================== Basic Elements ====================
      case 'title':
        return <div className={`h-6 w-3/4 ${base} ${className}`} />;

      case 'text':
        return <div className={`h-4 w-full ${base} ${className}`} />;

      case 'image':
        return <div className={`aspect-video ${base} ${className}`} />;

      case 'avatar':
        return <div className={`w-10 h-10 rounded-full ${base} ${className}`} />;

      case 'badge':
        return <div className={`h-5 w-16 rounded-full ${base} ${className}`} />;

      case 'button':
        return <div className={`h-10 w-32 rounded-lg ${base} ${className}`} />;

      // ==================== Card ====================
      case 'card':
        return (
          <div className={`space-y-3 ${className}`}>
            <div className={`h-48 ${base}`} />
            <div className="space-y-2">
              <div className={`h-5 w-3/4 ${base}`} />
              <div className={`h-4 w-full ${base}`} />
              <div className={`h-4 w-2/3 ${base}`} />
            </div>
          </div>
        );

      // ==================== Generator Card ====================
      case 'generator-card':
        return (
          <div className={`p-6 rounded-2xl border border-border bg-surface/30 space-y-4 ${className}`}>
            <div className={`w-12 h-12 rounded-xl ${base}`} />
            <div className="space-y-2">
              <div className={`h-5 w-2/3 ${base}`} />
              <div className={`h-4 w-full ${base}`} />
              <div className={`h-4 w-5/6 ${base}`} />
            </div>
            <div className={`h-5 w-20 rounded-full ${base}`} />
          </div>
        );

      // ==================== Prompt Preview ====================
      case 'prompt-preview':
        return (
          <div className={`bg-surface border border-border rounded-2xl overflow-hidden ${className}`}>
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-border">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-border animate-pulse" />
                <div className="w-3 h-3 rounded-full bg-border animate-pulse" />
                <div className="w-3 h-3 rounded-full bg-border animate-pulse" />
              </div>
              <div className={`h-3 w-32 ${base}`} />
            </div>
            {/* Content */}
            <div className="p-5 space-y-2">
              <div className={`h-4 w-full ${base}`} />
              <div className={`h-4 w-11/12 ${base}`} />
              <div className={`h-4 w-3/4 ${base}`} />
              <div className={`h-4 w-10/12 ${base}`} />
              <div className={`h-4 w-full ${base}`} />
              <div className={`h-4 w-2/3 ${base}`} />
              <div className={`h-4 w-9/12 ${base}`} />
              <div className={`h-4 w-5/6 ${base}`} />
              <div className={`h-4 w-1/2 ${base}`} />
            </div>
          </div>
        );

      // ==================== Form Section ====================
      case 'form':
        return (
          <div className={`border border-border rounded-xl p-5 space-y-4 ${className}`}>
            {/* Section header */}
            <div className="flex items-center justify-between">
              <div className={`h-6 w-48 ${base}`} />
              <div className={`w-5 h-5 rounded ${base}`} />
            </div>
            {/* Form fields */}
            <div className="space-y-3">
              <div className={`h-4 w-24 ${base}`} />
              <div className={`h-10 w-full rounded-lg ${base}`} />
            </div>
            <div className="space-y-3">
              <div className={`h-4 w-32 ${base}`} />
              <div className={`h-24 w-full rounded-lg ${base}`} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <div className={`h-4 w-16 ${base}`} />
                <div className={`h-10 w-full rounded-lg ${base}`} />
              </div>
              <div className="space-y-2">
                <div className={`h-4 w-20 ${base}`} />
                <div className={`h-10 w-full rounded-lg ${base}`} />
              </div>
            </div>
          </div>
        );

      // ==================== List Item ====================
      case 'list':
        return (
          <div className={`flex items-center gap-4 p-4 border border-border rounded-xl bg-surface/30 ${className}`}>
            <div className={`w-8 h-8 rounded-full ${base} flex-shrink-0`} />
            <div className="flex-1 space-y-1.5">
              <div className={`h-4 w-2/3 ${base}`} />
              <div className={`h-3 w-1/2 ${base}`} />
            </div>
            <div className={`h-4 w-12 ${base}`} />
          </div>
        );

      // ==================== Table Row ====================
      case 'table-row':
        return (
          <div className={`flex items-center gap-4 p-3 ${className}`}>
            <div className={`h-4 w-16 ${base}`} />
            <div className={`h-4 flex-1 ${base}`} />
            <div className={`h-4 w-24 ${base}`} />
            <div className={`h-8 w-8 rounded ${base}`} />
          </div>
        );

      default:
        return <div className={`h-4 w-full ${base} ${className}`} />;
    }
  };

  // For types that support count, render multiple
  if (['list', 'table-row', 'text', 'card', 'generator-card'].includes(type) && count > 1) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-3"
      >
        {Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            {renderSkeleton()}
          </motion.div>
        ))}
      </motion.div>
    );
  }

  return renderSkeleton();
}