import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/layout/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms for using NETTIE.'s free, in-browser tools.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of use"
      updated="29 November 2026"
      intro={<p>By using NETTIE. you agree to these terms. They&apos;re short because the service is simple.</p>}
    >
      <section>
        <h2>1. The service</h2>
        <p>
          NETTIE. provides free utilities that run in your web browser, for personal and commercial use, without an
          account. We may add, change or remove tools at any time.
        </p>
      </section>
      <section>
        <h2>2. Your content</h2>
        <p>
          You keep all rights to the files and data you process. Because processing happens on your device, we never
          receive your content. You&apos;re responsible for having the right to use any file you process and for
          following our <Link href="/acceptable-use">Acceptable use policy</Link>.
        </p>
      </section>
      <section>
        <h2>3. Check important results</h2>
        <p>
          Calculators (GST, EMI, age, percentage, units) give estimates for convenience and are not financial, tax or
          legal advice. Converted documents may not exactly match the original layout. Always review the output before
          relying on it, and keep your original files.
        </p>
      </section>
      <section>
        <h2>4. No warranty</h2>
        <p>
          The service is provided &quot;as is&quot; and &quot;as available&quot;, without warranties of any kind, to the
          fullest extent permitted by law. We aren&apos;t liable for indirect or consequential losses, or for loss of
          data, arising from use of the tools. Nothing in these terms limits rights you have under consumer-protection
          law that can&apos;t be excluded.
        </p>
      </section>
      <section>
        <h2>5. Privacy</h2>
        <p>
          How we handle data is described in our <Link href="/privacy">Privacy policy</Link>.
        </p>
      </section>
      <section>
        <h2>6. Contact</h2>
        <p>
          Questions about these terms: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        </p>
      </section>
    </LegalPage>
  );
}
