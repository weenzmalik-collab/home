import React, { useState } from 'react';
import { X } from 'lucide-react';

interface BlueprintsModalProps {
  open: boolean;
  onClose: () => void;
}

const REFERENCE_SHEETS = [
  {
    id: 'ars-02',
    title: 'ARS-02 · Front Elevation, Right Side & Longitudinal Section',
    meta: 'Scale 1:100 · Parapet +3.60 m to +3.20 m · 3° Roof Slope',
    src: '/assets/aistudio/Gemini_Generated_Image_6da22dd6730fe7a7_b4d287f1.jpeg',
  },
  {
    id: 'ars-03',
    title: 'ARS-03 · Top View & Spandek Roof Drainage Plan',
    meta: '6.00 × 10.00 m · 0.50 m Front Overhang · Rear Concrete Gutter & 3" PPAH',
    src: '/assets/aistudio/Gemini_Generated_Image_fc7c9ae86c841e7f_1d83aeef.jpeg',
  },
  {
    id: 'render-34',
    title: '3/4 Exterior Architectural Reference',
    meta: 'Charcoal Concrete #3A3D40 · Light Grey #7A7E82 · Timber Slats #4E2E1E',
    src: '/assets/aistudio/Gemini_Generated_Image_fa2696dd7ea004fa_350a5c72.jpeg',
  },
];

export const BlueprintsModal: React.FC<BlueprintsModalProps> = ({ open, onClose }) => {
  const [selectedId, setSelectedId] = useState(REFERENCE_SHEETS[0].id);

  if (!open) return null;
  const active = REFERENCE_SHEETS.find((s) => s.id === selectedId) ?? REFERENCE_SHEETS[0];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Architectural Reference Drawings"
    >
      <div className="flex flex-col w-full max-w-5xl max-h-[90vh] rounded-2xl bg-[#141619] border border-white/12 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F4F5F7]">
              Architectural Reference Drawings
            </h2>
            <p className="text-xs text-[#9EA4AE] mt-0.5">{active.meta}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Drawings"
            className="p-2 rounded-lg bg-[#1D2025] hover:bg-[#282C33] text-[#C8CDD5] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sheet Selector */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-white/8 overflow-x-auto arch-scroll">
          {REFERENCE_SHEETS.map((sheet) => {
            const isSelected = sheet.id === active.id;
            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setSelectedId(sheet.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSelected
                    ? 'bg-[#D4965E] text-[#141414] border-[#E5AC78]'
                    : 'bg-[#1D2025] text-[#D4D8DF] border-white/8 hover:bg-[#262A31]'
                }`}
              >
                {sheet.title}
              </button>
            );
          })}
        </div>

        {/* Image Preview */}
        <div className="flex-1 overflow-auto bg-[#0D0F12] p-4 flex items-center justify-center">
          <img
            src={active.src}
            alt={active.title}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[68vh] object-contain rounded-lg border border-white/10 bg-white"
          />
        </div>
      </div>
    </div>
  );
};
