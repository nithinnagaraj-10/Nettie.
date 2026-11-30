import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/layout/LegalPage";
import { ReachOutCard } from "@/components/ui/ReachOutCard";

export const metadata: Metadata = {
  title: "Acceptable use policy",
  description: "What NETTIE. may and may not be used for.",
  alternates: { canonical: "/acceptable-use" },
};

export default function AcceptableUsePage() {
  return (
    <LegalPage
      eyebrow="Safety"
      title="Acceptable use policy"
      updated="29 November 2026"
      intro={
        <p>
          NETTIE. is for everyday, lawful work. This policy applies together with our{" "}
          <Link href="/terms" className="underline font-semibold">
            Terms of use
          </Link>
          .
        </p>
      }
    >
      <section>
        <h2>1. You may not use NETTIE. to</h2>
        <ul>
          <li>Create, process or distribute child sexual abuse material (CSAM) or any other illegal content.</li>
          <li>Produce forged, fraudulent or deceptive documents, such as fake IDs, certificates, invoices or receipts.</li>
          <li>Create or spread malware, phishing material or malicious QR codes.</li>
          <li>Infringe copyright, trademarks or other rights, or process personal data you have no right to process.</li>
          <li>Overload, attack, scrape at scale, or otherwise try to disrupt the website or its hosting.</li>
        </ul>
      </section>
      <section>
        <h2>2. How this works with on-device processing</h2>
        <p>
          Because files are processed in your browser, we can&apos;t see or scan them, and we don&apos;t. You remain fully
          responsible for what you do with the tools. We cooperate with lawful requests from authorities but, as
          explained in our <Link href="/privacy">Privacy policy</Link>, we hold no copies of your files.
        </p>
      </section>
      <section>
        <h2>3. Reporting abuse</h2>
        <p>If you see NETTIE. being misused, or have a question about this policy, get in touch:</p>
      </section>
      <ReachOutCard />
    </LegalPage>
  );
}
