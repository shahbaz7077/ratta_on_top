"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

export type PreviewFile = { title: string; fileUrl: string; format?: string };

export default function PdfPreview({ file, onClose }: { file: PreviewFile; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="card pop-in flex flex-col w-full max-w-4xl h-[88dvh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2 p-3 border-b border-line">
          <p className="font-bold text-title truncate">{file.title}</p>
          <div className="flex gap-2 shrink-0">
            <a href={file.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost bouncy">
              Naye tab mein
            </a>
            <button onClick={onClose} className="btn btn-primary bouncy">
              Close
            </button>
          </div>
        </div>

        {file.format === "pdf" ? (
          <iframe src={file.fileUrl} title={file.title} className="flex-1 w-full bg-white" />
        ) : (
          <div className="flex-1 min-h-0 flex items-center justify-center p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={file.fileUrl} alt={file.title} className="max-w-full max-h-full object-contain rounded-xl" />
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}