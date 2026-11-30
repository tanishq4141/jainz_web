"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { AccessRequestForm } from "@/components/AccessRequestForm";

interface RequestAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RequestAccessModal: React.FC<RequestAccessModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="access-title"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-muted transition-colors hover:bg-raised hover:text-fg"
        >
          <X className="h-5 w-5" />
        </button>

        <h3
          id="access-title"
          className="font-display text-3xl tracking-[-0.01em] text-fg"
        >
          Request studio access
        </h3>
        <p className="mb-7 mt-2 text-[14px] leading-relaxed text-muted">
          We are onboarding a small number of studios. Tell us about your
          project and our team will reply within two business days.
        </p>

        <AccessRequestForm source="modal" onDone={onClose} />
      </div>
    </div>
  );
};
