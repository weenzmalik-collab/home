import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderTree, X } from 'lucide-react';
import { ANDROID_PROJECT_FILES } from '../data/androidProjectFiles';

interface AndroidProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export const AndroidProjectModal: React.FC<AndroidProjectModalProps> = ({
  open,
  onClose,
}) => {
  const [selectedPath, setSelectedPath] = useState(ANDROID_PROJECT_FILES[4].path); // MainActivity or HouseViewerScreen
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  if (!open) return null;

  const activeFile =
    ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) ??
    ANDROID_PROJECT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadCurrent = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.path.split('/').pop() || 'source.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Android Studio Kotlin and Jetpack Compose Source Code"
    >
      <div className="flex flex-col w-full max-w-6xl h-[88vh] rounded-2xl bg-[#141619] border border-white/12 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F4F5F7]">
              Android Studio Project · Kotlin + Jetpack Compose + Offline WebView
            </h2>
            <p className="text-xs text-[#9EA4AE] mt-0.5">
              Ready-to-compile Gradle &amp; Compose Material 3 project (API 26–35) with offline WebViewAssetLoader Three.js bridge
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Android Project Viewer"
            className="p-2 rounded-lg bg-[#1D2025] hover:bg-[#282C33] text-[#C8CDD5] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Split Body: Project Tree + Source Code */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          {/* Left File Tree */}
          <aside className="w-full md:w-72 shrink-0 border-b md:border-b-0 md:border-r border-white/10 bg-[#101215] overflow-y-auto arch-scroll p-3">
            <div className="flex items-center gap-2 px-2 pb-2 text-xs font-medium text-[#9EA4AE]">
              <FolderTree className="w-3.5 h-3.5 text-[#D4965E]" />
              <span>RumahMinimalis6x10/</span>
            </div>
            <div className="space-y-1">
              {ANDROID_PROJECT_FILES.map((file) => {
                const isSelected = file.path === activeFile.path;
                const shortName = file.path.split('/').pop() || file.path;
                const parentDir = file.path.includes('/')
                  ? file.path.slice(0, file.path.lastIndexOf('/'))
                  : 'root';
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedPath(file.path)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors cursor-pointer flex items-start gap-2 ${
                      isSelected
                        ? 'bg-[#252930] text-[#F4F5F7]'
                        : 'text-[#A6ACB6] hover:bg-[#1A1D22] hover:text-[#E2E5EA]'
                    }`}
                  >
                    <FileCode2
                      className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                        isSelected ? 'text-[#D4965E]' : 'text-[#6E7480]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate">{shortName}</div>
                      <div className="text-[10px] text-[#747B87] truncate">
                        {parentDir}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Code Pane */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#0C0E11]">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/8 bg-[#121418]">
              <div className="min-w-0">
                <div className="font-mono-tech text-xs font-medium text-[#F1F2F4] truncate">
                  {activeFile.path}
                </div>
                <div className="text-[11px] text-[#8E95A0] truncate">
                  {activeFile.description}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D2025] hover:bg-[#272B32] border border-white/10 text-xs font-medium text-[#E2E5EA] transition-colors cursor-pointer"
                >
                  {copiedPath === activeFile.path ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#7DD3A8]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCurrent}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4965E] hover:bg-[#DFA570] text-xs font-medium text-[#141414] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save File</span>
                </button>
              </div>
            </div>

            <pre className="flex-1 overflow-auto arch-scroll p-4 font-mono-tech text-xs leading-relaxed text-[#D8DDE6] select-text">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
