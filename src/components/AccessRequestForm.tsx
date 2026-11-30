"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface AccessRequestFormProps {
  source: "modal" | "page";
  onDone?: () => void;
  doneLabel?: string;
}

const INITIAL_FORM = {
  name: "",
  studio: "",
  email: "",
  role: "Producer / Studio head",
  format: "Feature (90–180 min)",
  logline: "",
};

const inputClass =
  "w-full rounded-lg border border-line bg-ink px-3.5 py-2.5 text-[14px] text-fg placeholder:text-subtle focus:border-muted focus:outline-none";

export const AccessRequestForm: React.FC<AccessRequestFormProps> = ({
  source,
  onDone,
  doneLabel = "Done",
}) => {
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const update =
    (field: keyof typeof formData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      if (error) setError(null);
      setFormData({ ...formData, [field]: e.target.value });
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/request-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, source }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        id?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit your request. Please try again.");
        return;
      }

      setSubmittedId(data.id || "CONFIRMED");
    } catch {
      setError("Network error while saving your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    const summary = [
      `Reference: ${submittedId}`,
      `Name: ${formData.name}`,
      `Studio: ${formData.studio}`,
      `Email: ${formData.email}`,
      `Role: ${formData.role}`,
      `Format: ${formData.format}`,
      ...(formData.logline ? [`Project: ${formData.logline}`] : []),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setSubmittedId(null);
    setError(null);
    setCopied(false);
  };

  if (submittedId) {
    return (
      <div className="py-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-ink px-3 py-1 font-mono text-[12px] text-accent">
          <Check className="h-3.5 w-3.5" />
          {submittedId}
        </div>
        <h4 className="mt-4 font-display text-3xl tracking-[-0.01em] text-fg">
          Request saved.
        </h4>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          Thank you, {formData.name}. Your submission for{" "}
          <span className="text-fg">{formData.studio}</span> has been recorded
          and queued for review. We will follow up at{" "}
          <span className="text-fg">{formData.email}</span> within two business
          days.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="h-10 rounded-full bg-fg px-5 text-[14px] font-medium text-ink transition-colors hover:bg-white"
            >
              {doneLabel}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[13px] text-fg transition-colors hover:bg-raised"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-accent" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy summary"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={
              onDone
                ? "ml-auto text-[13px] text-subtle transition-colors hover:text-fg"
                : "h-10 rounded-full bg-fg px-5 text-[14px] font-medium text-ink transition-colors hover:bg-white"
            }
          >
            Submit another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-200"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[13px] text-muted">Name</span>
          <input
            required
            value={formData.name}
            onChange={update("name")}
            placeholder="Alex Rivera"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13px] text-muted">
            Studio or company
          </span>
          <input
            required
            value={formData.studio}
            onChange={update("studio")}
            placeholder="Northlight Pictures"
            className={inputClass}
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-[13px] text-muted">Work email</span>
        <input
          type="email"
          required
          value={formData.email}
          onChange={update("email")}
          placeholder="you@studio.com"
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[13px] text-muted">Role</span>
          <select
            value={formData.role}
            onChange={update("role")}
            className={inputClass}
          >
            <option>Producer / Studio head</option>
            <option>Showrunner / Director</option>
            <option>Pipeline / VFX lead</option>
            <option>Investor</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13px] text-muted">Format</span>
          <select
            value={formData.format}
            onChange={update("format")}
            className={inputClass}
          >
            <option>Feature (90–180 min)</option>
            <option>Episodic series</option>
            <option>Graphic novel adaptation</option>
            <option>Short / proof of concept</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-[13px] text-muted">
          Project logline or inquiry{" "}
          <span className="text-subtle">(optional)</span>
        </span>
        <textarea
          rows={3}
          value={formData.logline}
          onChange={update("logline")}
          placeholder="A short premise, target runtime, or question for the team..."
          className={inputClass}
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 h-11 w-full rounded-full bg-fg text-[15px] font-medium text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Send request"}
      </button>
    </form>
  );
};
