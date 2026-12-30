import React, { useEffect, useState } from 'react';
import { BookOpen, X } from 'lucide-react';

interface TextbookRefDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialPage?: 'circuit' | 'phasor';
}

export const TextbookRefDrawer: React.FC<TextbookRefDrawerProps> = ({
  isOpen,
  onClose,
  initialPage = 'circuit',
}) => {
  const [page, setPage] = useState<'circuit' | 'phasor'>(initialPage);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isOpen) {
      setPage(initialPage);
    }
  }, [isOpen, initialPage]);

  if (!isOpen) return null;

  const src =
    page === 'circuit'
      ? `${import.meta.env.BASE_URL}assets/aistudio/S__24395781_0_8a10513b.jpg`
      : `${import.meta.env.BASE_URL}assets/aistudio/S__24395780_0_230b33e7.jpg`;

  const caption =
    page === 'circuit'
      ? '課本 P.283：圖 13-15 實際變壓器的等效電路圖與隨堂練習'
      : '課本 P.284：圖 13-16 實際變壓器的相量圖與等效電路整合簡化';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="textbook-ref-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-700" />
            <h2 id="textbook-ref-title" className="text-base font-bold text-slate-900">
              課本原圖對照
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setPage('circuit')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  page === 'circuit'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                圖 13-15 等效電路
              </button>
              <button
                type="button"
                onClick={() => setPage('phasor')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  page === 'phasor'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                圖 13-16 相量圖
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉課本原圖對照"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-50 flex flex-col items-center">
          {imgError[src] ? (
            <div className="w-full py-16 text-center bg-white border border-slate-200 rounded-lg">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <div className="text-sm font-medium text-slate-700">{caption}</div>
              <p className="text-xs text-slate-500 mt-1">無法載入課本影像檔</p>
            </div>
          ) : (
            <img
              src={src}
              alt={caption}
              referrerPolicy="no-referrer"
              onError={() => setImgError((prev) => ({ ...prev, [src]: true }))}
              className="max-h-[68vh] w-auto rounded-lg border border-slate-200 shadow-sm object-contain bg-white"
            />
          )}
          <p className="mt-3 text-xs text-slate-600 text-center">{caption}</p>
        </div>
      </div>
    </div>
  );
};
