"use client";

import React from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";

interface FooterProps {
  onRequestAccess?: () => void;
}

const productLinks = [
  { label: "Pipeline", href: "/#pipeline" },
  { label: "Technology", href: "/#technology" },
  { label: "Showcase", href: "/#showcase" },
  { label: "Economics", href: "/#economics" },
];

const legalLinks = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

export const Footer: React.FC<FooterProps> = ({ onRequestAccess }) => (
  <footer className="border-t border-line">
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Link href="/" aria-label="CineAgent home">
            <Logo />
          </Link>
          <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-muted">
            Generative cinema engine for long-form motion comics.
          </p>
          <address className="mt-6 text-[13px] not-italic leading-relaxed text-subtle">
            CineAgent Technologies
            <br />
            Sy. No. 47/11, Velankani Drive / Doddathoguru,
            <br />
            Electronic City Phase 1, Bengaluru – 560100.
          </address>
        </div>

        <div className="md:col-span-2">
          <h4 className="text-[13px] text-subtle">Product</h4>
          <ul className="mt-4 space-y-3">
            {productLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-[14px] text-muted transition-colors hover:text-fg"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h4 className="text-[13px] text-subtle">Contact</h4>
          <ul className="mt-4 space-y-3">
            <li>
              <Link
                href="/#contact"
                className="text-[14px] text-muted transition-colors hover:text-fg"
              >
                Contact form
              </Link>
            </li>
            <li>
              {onRequestAccess ? (
                <button
                  type="button"
                  onClick={onRequestAccess}
                  className="text-[14px] text-muted transition-colors hover:text-fg"
                >
                  Request access
                </button>
              ) : (
                <Link
                  href="/?access=1"
                  className="text-[14px] text-muted transition-colors hover:text-fg"
                >
                  Request access
                </Link>
              )}
            </li>
            <li>
              <a
                href="mailto:tanishq@jainz.tech"
                className="text-[14px] text-muted transition-colors hover:text-fg"
              >
                tanishq@jainz.tech
              </a>
            </li>
            <li>
              <a
                href="tel:7841955555"
                className="text-[14px] text-muted transition-colors hover:text-fg"
              >
                7841955555
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="text-[13px] text-subtle">Legal</h4>
          <ul className="mt-4 space-y-3">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-[14px] text-muted transition-colors hover:text-fg"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-16 flex flex-col gap-2 border-t border-line pt-8 text-[13px] text-subtle sm:flex-row sm:justify-between">
        <span>© 2026 CineAgent Technologies. All rights reserved.</span>
        <span>Bengaluru, India</span>
      </div>
    </div>
  </footer>
);
