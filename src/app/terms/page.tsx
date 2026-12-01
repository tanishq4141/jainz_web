import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service — CineAgent",
  description: "Terms of Service for CineAgent Technologies, Inc.",
};

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <p className="mt-4 text-sm text-subtle">
          Effective October 2026 · CineAgent Technologies, Inc.
        </p>

        <div className="mt-12 space-y-8 text-[15px] leading-relaxed text-muted">
          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the website, documentation, or studio
              production services provided by CineAgent Technologies
              (&ldquo;CineAgent&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;),
              located at Sy. No. 47/11, Velankani Drive / Doddathoguru,
              Electronic City Phase 1, Bengaluru – 560100, you agree to be
              bound by these Terms of Service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">2. Platform Access</h2>
            <p>
              Studio access to the CineAgent generative cinema pipeline is
              provisioned on an approved partner basis. You are responsible for
              maintaining the confidentiality of any credentials issued to your
              organization and for all activity conducted under your account.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">3. Customer Content &amp; Rights</h2>
            <p>
              You retain all right, title, and interest in scripts, character
              bibles, reference assets, and stories you submit to the platform.
              Subject to compliance with these Terms, CineAgent assigns to you
              all commercial rights to outputs generated exclusively from your
              inputs.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">4. Acceptable Use</h2>
            <p>
              You agree not to use the platform to generate unlawful, infringing,
              or non-consensual likeness content, nor to reverse-engineer,
              benchmark without authorization, or disrupt CineAgent GPU
              infrastructure.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">5. Disclaimers &amp; Liability</h2>
            <p>
              The website and preview materials are provided &ldquo;as is&rdquo;
              without warranties of any kind. Compute and runtime estimates shown
              on this site are benchmarks based on reference workloads and may
              vary by configuration. To the maximum extent permitted by law,
              CineAgent shall not be liable for indirect or consequential damages.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-fg">6. Contact</h2>
            <p>
              Questions regarding these Terms may be submitted via{" "}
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
              , or by phone at{" "}
              <a
                href="tel:7841955555"
                className="text-fg underline underline-offset-4"
              >
                7841955555
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
