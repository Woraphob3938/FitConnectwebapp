"use client";

import { useEffect, useState } from "react";
import TrainerFilters from "@/components/trainer/trainer-filters";
import type { TrainerSearch } from "@/lib/validations/trainer-search";

interface Props {
  specialties: { id: number; nameTh: string }[];
  params: TrainerSearch;
}

export default function MobileFilterDrawer({ specialties, params }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  // Count active filter conditions
  const activeCount = [
    params.q,
    params.city,
    params.specialty,
    params.minPrice,
    params.maxPrice,
    params.minRating,
    params.verified,
  ].filter(Boolean).length;

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex w-full items-center justify-between rounded-xl border border-line bg-background px-4 py-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:border-brand hover:bg-brand-tint-soft active:bg-brand-tint"
      >
        <span className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4 text-brand"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          <span>ตัวกรองค้นหา</span>
          {activeCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </span>
        <span className="text-xs text-brand font-medium">ปรับแต่งเงื่อนไข ›</span>
      </button>

      {/* Drawer Overlay & Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex max-h-[85svh] flex-col rounded-t-2xl border-t border-line bg-background pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl animate-in slide-in-from-bottom duration-200">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-ink">ตัวกรองการค้นหา</h2>
                {activeCount > 0 && (
                  <span className="rounded-full bg-brand-tint px-2 py-0.5 text-xs font-semibold text-brand">
                    เลือกอยู่ {activeCount} เงื่อนไข
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex size-8 items-center justify-center rounded-full bg-surface-muted text-ink-muted hover:text-ink"
                aria-label="ปิดตัวกรอง"
              >
                ✕
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <TrainerFilters
                specialties={specialties}
                params={params}
                onApplied={() => setIsOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
