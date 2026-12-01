"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface ReelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestAccess: () => void;
}

const REEL_SRC = process.env.NEXT_PUBLIC_REEL_URL || "/videos/video.mp4";

export const ReelModal: React.FC<ReelModalProps> = ({
  isOpen,
  onClose,
  onRequestAccess,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    const video = videoRef.current;
    if (video) {
      video.play().catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="CineAgent reel"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/90 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-5xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute -top-11 right-0 rounded-full p-1.5 text-muted transition-colors hover:text-fg"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="relative aspect-video overflow-hidden rounded-xl bg-black ring-1 ring-line">
          <video
            ref={videoRef}
            src={REEL_SRC}
            controls
            autoPlay
            playsInline
            preload="auto"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] text-muted">
            CineAgent · <span className="text-fg/85">Motion-comic reel</span>
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestAccess();
            }}
            className="self-start rounded-full bg-fg px-5 py-2 text-[14px] font-medium text-ink transition-colors hover:bg-white sm:self-auto"
          >
            Request studio access
          </button>
        </div>
      </div>
    </div>
  );
};
