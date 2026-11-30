import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/layout/LegalPage";
import { ReachOutCard } from "@/components/ui/ReachOutCard";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "A plain-language privacy policy. Every NETTIE. tool runs in your browser: files are never uploaded, and there are no accounts, cookies or analytics.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacy policy"
      updated="29 November 2026"
      intro={
        <p>
          Short version: <strong>{TOOLS_REGISTRY.filter((t) => t.processingMode !== "server").length} of our{" "}
          {TOOLS_REGISTRY.length} tools run entirely in your browser — your files never leave your device.</strong> The
          two AI tools (Translate and Understand) send only what they need to an AI service, store nothing, and are
          clearly labelled. We have no accounts, set no cookies, and run no analytics or advertising scripts.
        </p>
      }
    >
      <section id="how-tools-work">
        <h2>1. How the tools handle your data</h2>
        <p>
          When you choose a file or type into a tool, it is processed by JavaScript running in your browser tab, using
          open-source libraries such as pdf-lib, PDF.js and mammoth together with the browser&apos;s Canvas API. The
          data stays in your device&apos;s memory only while the tab is open, and we never receive it. The only
          exceptions are the AI tools described in section 2.
        </p>
        <p>
          You can check this yourself: open your browser&apos;s developer tools, switch to the Network tab, and use any
          tool. You won&apos;t see your file being uploaded.
        </p>
      </section>

      <section id="ai-tools">
        <h2>2. The AI tools (Translate and Understand)</h2>
        <p>These tools need a large AI model, which can&apos;t run in a browser. Here is exactly what happens:</p>
        <ul>
          <li>
            <strong>Translate:</strong> your document is opened and its text extracted <em>in your browser</em>. Only
            that text — plus an image of any page without a text layer (scans, photos) so it can be read — is sent over
            HTTPS to our server and on to the AI model. The translated PDF, Word and text files are built back in your
            browser. The original file itself is never uploaded.
          </li>
          <li>
            <strong>Understand:</strong> our server fetches the public link you paste (or uses the text you paste),
            extracts the readable content, and sends it to the AI model. Explanations of <em>public links</em> are cached
            for 24 hours so the next person asking about the same link gets an instant answer; pasted text is never
            cached.
          </li>
          <li>
            <strong>Not stored by us.</strong> We don&apos;t keep your documents, extracted text or translations.
            Requests go through Vercel AI Gateway to the AI model provider (currently Google&apos;s Gemini models), which
            processes them under Vercel&apos;s agreements with that provider.
          </li>
          <li>
            <strong>Fair-use limits.</strong> To keep the AI tools free, we count daily usage per visitor using a one-way
            hash of your IP address (never the address itself), automatically deleted after about a day. Invisible bot
            protection (Vercel BotID) runs on these two tools only.
          </li>
          <li>Don&apos;t use the AI tools for documents you aren&apos;t allowed to share with a third-party service.</li>
        </ul>
      </section>

      <section id="what-we-collect">
        <h2>3. What we collect</h2>
        <ul>
          <li>
            <strong>Nothing you put into the everyday tools</strong> — no file contents, text, numbers, QR data or camera
            images. (For the AI tools, see section 2.)
          </li>
          <li>
            <strong>No accounts, cookies, analytics or ad trackers.</strong> We don&apos;t use Google Analytics, Meta
            pixels, session recording or similar services. Fonts are self-hosted, so your browser doesn&apos;t contact
            Google either.
          </li>
          <li>
            <strong>Standard web-server logs.</strong> Like every website, our hosting provider (section 5)
            automatically records basic request data — IP address, browser type, page requested and time — to deliver
            the site and protect it from abuse. We don&apos;t combine it with anything or use it to profile you.
          </li>
          <li>
            <strong>Emails you choose to send us.</strong> If you contact us, we receive your message and email address
            and use them only to reply.
          </li>
        </ul>
      </section>

      <section id="on-device-storage">
        <h2>4. What&apos;s stored on your device</h2>
        <p>We use your browser&apos;s localStorage (not cookies) for two optional conveniences:</p>
        <ul>
          <li>
            <strong>Theme preference</strong> — light, dark or system.
          </li>
          <li>
            <strong>Recent activity</strong> — the tool name and output file name of things you download, shown on the{" "}
            <Link href="/history">History</Link> page. You can pause or clear it there at any time. It&apos;s never sent
            to us.
          </li>
        </ul>
        <p>
          The QR scanner uses your camera only while the scanner is on screen, and stops it as soon as a code is found,
          you press Stop, or you leave the page. Video is never recorded or transmitted.
        </p>
      </section>

      <section id="who-processes-data">
        <h2>5. Third parties</h2>
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Purpose</th>
              <th>What it can see</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Vercel Inc. (hosting, CDN, AI Gateway, BotID)</td>
              <td>Delivers the website; routes AI requests; blocks bots on the AI tools</td>
              <td>Standard request logs; for AI tools, the text being processed, in transit</td>
            </tr>
            <tr>
              <td>Google (Gemini AI models, via Vercel AI Gateway)</td>
              <td>Translation, text recognition and explanations — AI tools only</td>
              <td>The text or page images of that request only</td>
            </tr>
          </tbody>
        </table>
        <p>That&apos;s the complete list. There are no advertising networks, data brokers or analytics vendors.</p>
      </section>

      <section id="your-rights">
        <h2>6. Your rights</h2>
        <p>
          Because we don&apos;t hold personal data about how you use the tools, there&apos;s normally nothing for us to
          access, correct or delete. You can clear your on-device history from the History page. To have email
          correspondence deleted, or for any privacy question under laws such as the GDPR or India&apos;s Digital
          Personal Data Protection Act, write to <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        </p>
      </section>

      <section id="changes">
        <h2>7. Changes to this policy</h2>
        <p>
          If we ever add a feature that changes how data is handled — for example a tool that genuinely needs a server
          — we&apos;ll update this page before it launches and clearly label that tool. See also our{" "}
          <Link href="/terms">Terms of use</Link> and <Link href="/acceptable-use">Acceptable use policy</Link>.
        </p>
      </section>

      <ReachOutCard />
    </LegalPage>
  );
}
