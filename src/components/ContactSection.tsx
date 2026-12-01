"use client";

import React from "react";
import { SectionHeader } from "@/components/SectionHeader";
import { AccessRequestForm } from "@/components/AccessRequestForm";

const highlights = [
  {
    label: "Studio onboarding",
    detail:
      "Dedicated ComfyUI & FLUX.1 GPU worker allocation for feature-length and episodic motion comics.",
  },
  {
    label: "Full technical walkthrough",
    detail:
      "Includes the reference reel, character-bible sample schemas, and pipeline benchmarks.",
  },
  {
    label: "Response window",
    detail:
      "Every submission is stored in our cloud database and reviewed within two business days.",
  },
];

export const ContactSection: React.FC = () => (
  <section id="contact" className="border-t border-line py-24 md:py-32">
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <SectionHeader
        index="05"
        eyebrow="Contact"
        title="Request platform access."
        description="Submit your studio details or project premise below, or reach us directly via email or phone."
      />

      <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-5">
          {highlights.map((item) => (
            <div
              key={item.label}
              className="border-t border-line pt-5 first:border-t-0 first:pt-0"
            >
              <h3 className="text-[15px] font-medium text-fg">{item.label}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                {item.detail}
              </p>
            </div>
          ))}

          <div className="border-t border-line pt-5">
            <h3 className="text-[15px] font-medium text-fg">Direct contact</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">
              Sy. No. 47/11, Velankani Drive / Doddathoguru, Electronic City
              Phase 1, Bengaluru – 560100.
            </p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
              <a
                href="mailto:tanishq@jainz.tech"
                className="text-fg underline underline-offset-4 transition-colors hover:text-accent"
              >
                tanishq@jainz.tech
              </a>
              <a
                href="tel:7841955555"
                className="text-fg underline underline-offset-4 transition-colors hover:text-accent"
              >
                7841955555
              </a>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-6 sm:p-8 lg:col-span-7">
          <AccessRequestForm source="page" />
        </div>
      </div>
    </div>
  </section>
);
