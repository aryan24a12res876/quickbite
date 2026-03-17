import React from 'react';

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  circle?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', width, height, circle }) => {
  const style: React.CSSProperties = {
    width: width,
    height: height,
    borderRadius: circle ? '50%' : undefined,
  };

  return (
    <div 
      className={`skeleton ${className}`} 
      style={style}
    />
  );
};

export const RestaurantSkeleton = () => (
  <div className="bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm p-4 space-y-4">
    <Skeleton height={200} className="rounded-2xl" />
    <div className="space-y-2">
      <Skeleton width="70%" height={24} />
      <Skeleton width="40%" height={16} />
    </div>
    <div className="flex justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
      <Skeleton width="20%" height={16} />
      <Skeleton width="20%" height={16} />
      <Skeleton width="20%" height={16} />
    </div>
  </div>
);
