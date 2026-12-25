import React, { useState } from 'react';
import { Code2, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onOpenAndroidCode: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  onOpenAndroidCode,
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide button automatically when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const result = await install();
      if (result === 'unavailable') {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Instal aplikasi ke layar utama"
        className="inline-flex items-center gap-1.5 rounded-xl bg-[#D4965E] hover:bg-[#E0A56F] border border-[#E5AC78] px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#141414] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instal</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Instal Aplikasi"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#141619] border border-white/12 p-5 shadow-2xl text-[#F1F2F4]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4965E]/20 text-[#D4965E]">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold leading-tight">
                    Instal Rumah 6×10 3D
                  </h3>
                  <p className="text-xs text-[#9EA4AE] mt-0.5">
                    Bisa berjalan fullscreen &amp; offline
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan instal"
                className="p-1.5 rounded-lg bg-[#1D2025] hover:bg-[#282C33] text-[#C8CDD5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="mt-4 rounded-xl bg-[#26201A] border border-[#D4965E]/40 p-3 text-xs text-[#F2CFA8] leading-relaxed">
                Tombol instal otomatis browser tidak muncul di dalam jendela pratinjau. Buka link aplikasi ini langsung di tab <strong>Chrome / Edge</strong> di HP atau komputer Anda, lalu ketuk tombol <strong>Instal</strong>.
              </div>
            )}

            <div className="mt-4 space-y-3 text-xs sm:text-sm text-[#D8DCE2] leading-relaxed">
              {isIOS ? (
                <div className="rounded-xl bg-[#1B1E23] border border-white/8 p-3.5">
                  <div className="font-semibold text-white mb-1 flex items-center gap-1.5">
                    <Share className="w-4 h-4 text-[#D4965E]" />
                    <span>Cara instal di iPhone / iPad (Safari)</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-[#BFC5CE] text-xs">
                    <li>Ketuk ikon <strong>Bagikan (Share)</strong> di bilah bawah Safari.</li>
                    <li>Pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.</li>
                    <li>Ketuk <strong>Tambah</strong>.</li>
                  </ol>
                </div>
              ) : (
                <div className="rounded-xl bg-[#1B1E23] border border-white/8 p-3.5">
                  <div className="font-semibold text-white mb-1">
                    Android (Chrome) &amp; Desktop (Chrome / Edge)
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-[#BFC5CE] text-xs">
                    <li>Buka URL aplikasi langsung di luar pratinjau.</li>
                    <li>Ketuk tombol <strong>Instal</strong> di pojok atas atau menu titik tiga (⋮).</li>
                    <li>Pilih <strong>Instal aplikasi / Tambahkan ke layar utama</strong>.</li>
                  </ol>
                </div>
              )}

              <div className="rounded-xl bg-[#1B1E23] border border-white/8 p-3.5 flex items-center justify-between gap-3">
                <div className="text-xs text-[#BFC5CE]">
                  <div className="font-semibold text-white mb-0.5">
                    Build APK di Android Studio
                  </div>
                  <div>Source code Kotlin + Jetpack Compose tersedia offline.</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowGuide(false);
                    onOpenAndroidCode();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#282C33] hover:bg-[#323740] border border-white/10 px-3 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5 text-[#D4965E]" />
                  <span>Source APK</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full rounded-xl bg-[#D4965E] hover:bg-[#E0A56F] py-2.5 text-sm font-semibold text-[#141414] transition-colors cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};
