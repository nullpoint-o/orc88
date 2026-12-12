import React from 'react';
import { SlideMeta } from '../data/slidesData';

interface SlideThumbnailProps {
  slide: SlideMeta;
  isActive: boolean;
  onSelect: () => void;
}

export const SlideThumbnail: React.FC<SlideThumbnailProps> = ({ slide, isActive, onSelect }) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isActive ? 'step' : undefined}
      className={`relative w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-start gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C2CB] ${
        isActive
          ? 'bg-[#112B4F] border-[#00C2CB] text-[#F4F7FB]'
          : 'bg-transparent border-transparent hover:bg-[#0E223E] text-[#A9BCD4] hover:text-[#F4F7FB]'
      }`}
    >
      {isActive && (
        <span
          data-flip-id="active-thumb-bar"
          aria-hidden="true"
          className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#00C2CB]"
        />
      )}
      <span
        className={`font-mono-num text-xs font-semibold pt-0.5 shrink-0 ${
          isActive ? 'text-[#00C2CB]' : 'text-[#6A84A8]'
        }`}
      >
        {String(slide.id).padStart(2, '0')}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium leading-snug truncate">{slide.shortTitle}</div>
        <div className="text-[11px] text-[#7D95B5] truncate mt-0.5">{slide.eyebrow}</div>
      </div>
    </button>
  );
};
