
import React from 'react';

interface AdBannerProps {
  position: 'top' | 'sidebar' | 'inline' | 'bottom';
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ position, className = "" }) => {
  const styles = {
    top: "w-full h-24 bg-slate-800 border-b border-slate-700 flex items-center justify-center text-slate-500 text-xs uppercase tracking-widest",
    sidebar: "w-full h-[600px] bg-slate-800/50 rounded-lg flex items-center justify-center text-slate-500 text-xs uppercase tracking-widest p-4 text-center",
    inline: "w-full h-48 bg-slate-800/30 my-8 flex items-center justify-center text-slate-500 text-xs uppercase tracking-widest",
    bottom: "w-full h-32 bg-slate-800 mt-12 flex items-center justify-center text-slate-500 text-xs uppercase tracking-widest",
  };

  return (
    <div className={`${styles[position]} ${className} border border-dashed border-slate-600`}>
      <div className="flex flex-col items-center">
        <span className="mb-2">Advertisement</span>
        <div className="text-[10px] text-slate-600">Space Reserved for AdSense</div>
      </div>
    </div>
  );
};
