import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy — CineAgent",
  description: "Privacy Policy for CineAgent Technologies, Inc.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-ink text-fg">
      <header className="border-b border-line bg-ink">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="CineAgent home">
            <Logo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8 md:py-24">
        <p className="font-mono text-[13px] text-accent">Legal</p>
        <h1 className="mt-4 font-display text-4xl tracking-[-0.015em] text-fg sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-subtle">
          Effective October 2026 · CineAgent Technologies, Inc.
        </p>

        <div className="mt-12 space-y-8 text-[15px] leading-relaxed text-muted">
          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">1. Information We Collect</h2>
            <p>
              When you submit a studio access or contact form, we collect the
              details you provide—such as your name, studio or company name,
              work email address, role, target format, and optional project
              logline.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">2. How We Use Information</h2>
            <p>
              We use submitted information solely to evaluate onboarding requests,
              respond to studio and partnership inquiries, and operate the
              CineAgent website. We do not sell personal data or use private
              studio submissions to train public foundation models.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">3. Data Retention &amp; Security</h2>
            <p>
              Access request records are retained only as long as necessary to
              coordinate studio onboarding or comply with applicable legal
              obligations. Access is restricted to authorized CineAgent personnel.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">4. Your Rights</h2>
            <p>
              You may request access to, correction of, or deletion of your
              submitted contact information at any time via{" "}
              <Link
                href="/#contact"
                className="text-fg underline underline-offset-4"
              >
                our contact form
              </Link>
              , by email at{" "}
              <a
                href="mailto:tanishq@jainz.tech"
                className="text-fg underline underline-offset-4"
              >
                tanishq@jainz.tech
              </a>
              , or at{" "}
              <a
                href="tel:7841955555"
                className="text-fg underline underline-offset-4"
              >
                7841955555
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">5. Corporate Entity</h2>
            <p>
              CineAgent Technologies · Sy. No. 47/11, Velankani Drive /
              Doddathoguru, Electronic City Phase 1, Bengaluru – 560100.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
