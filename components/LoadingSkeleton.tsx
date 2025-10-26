'use client';

interface LoadingSkeletonProps {
  type?: 'card' | 'text' | 'code' | 'list' | 'preview';
  count?: number;
  className?: string;
}

export default function LoadingSkeleton({ 
  type = 'card', 
  count = 1,
  className = '' 
}: LoadingSkeletonProps) {
  const skeletons = Array.from({ length: count });

  const baseClass = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]';

  if (type === 'card') {
    return (
      <div className={`space-y-4 ${className}`}>
        {skeletons.map((_, i) => (
          <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
            <div className={`h-4 ${baseClass} rounded w-3/4`}></div>
            <div className={`h-3 ${baseClass} rounded w-full`}></div>
            <div className={`h-3 ${baseClass} rounded w-5/6`}></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'text') {
    return (
      <div className={`space-y-2 ${className}`}>
        {skeletons.map((_, i) => (
          <div key={i} className={`h-4 ${baseClass} rounded w-full`}></div>
        ))}
      </div>
    );
  }

  if (type === 'code') {
    return (
      <div className={`border border-gray-200 rounded-lg p-4 space-y-2 bg-gray-50 ${className}`}>
        {skeletons.map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className={`h-4 w-8 ${baseClass} rounded`}></div>
            <div className={`h-4 ${baseClass} rounded flex-1`} style={{ width: `${60 + Math.random() * 40}%` }}></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className={`space-y-2 ${className}`}>
        {skeletons.map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`h-10 w-10 ${baseClass} rounded`}></div>
            <div className="flex-1 space-y-2">
              <div className={`h-4 ${baseClass} rounded w-1/2`}></div>
              <div className={`h-3 ${baseClass} rounded w-3/4`}></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'preview') {
    return (
      <div className={`border border-gray-200 rounded-lg overflow-hidden ${className}`}>
        <div className={`h-8 ${baseClass} w-full`}></div>
        <div className={`h-64 ${baseClass} w-full`}></div>
      </div>
    );
  }

  return null;
}

// Specific skeleton components for common use cases
export function SearchResultsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="h-48 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse"></div>
          <div className="p-4 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
            <div className="h-3 bg-gray-200 rounded w-full animate-pulse"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6 animate-pulse"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChatMessageSkeleton() {
  return (
    <div className="flex gap-3 p-4">
      <div className="h-8 w-8 bg-gray-200 rounded-full animate-pulse"></div>
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse"></div>
        <div className="h-3 bg-gray-200 rounded w-full animate-pulse"></div>
        <div className="h-3 bg-gray-200 rounded w-5/6 animate-pulse"></div>
      </div>
    </div>
  );
}
