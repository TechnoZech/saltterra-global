import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Section } from "@/components/ui/Container";
import { formatAddress } from "@/data/company";
import { getCompanySettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How SaltTerra Global collects, uses and protects personal information submitted through this website.",
  alternates: { canonical: "/privacy-policy" },
};

const LAST_UPDATED = "1 December 2026";

export default async function PrivacyPolicyPage() {
  const settings = await getCompanySettings();
  return (
    <>
      <PageHero title="Privacy Policy" description={`Last updated: ${LAST_UPDATED}`} breadcrumbs={[{ label: "Privacy Policy" }]} />
      <Section>
        <Container>
          <article className="prose-legal mx-auto max-w-3xl">
            <p>
              This Privacy Policy explains how {settings.companyName} (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;)
              collects, uses and protects information you provide when you use this website, request a quotation or request an
              appointment.
            </p>

            <h2>Information we collect</h2>
            <p>When you submit a quote request, appointment request or contact form, we collect the details you provide, such as:</p>
            <ul>
              <li>Your name, company name, email address, phone or WhatsApp number and country.</li>
              <li>Details of your requirement, such as product, quantity, packaging, destination port and message.</li>
              <li>For appointment requests, your preferred date, time, time zone and meeting type.</li>
            </ul>
            <p>
              To protect the website from abuse, we also record limited technical information with each submission, such as a
              one-way hashed form of your IP address and your browser&apos;s user-agent string.
            </p>

            <h2>How we use your information</h2>
            <ul>
              <li>To respond to your enquiry, prepare quotations and coordinate meetings.</li>
              <li>To communicate with you by email, phone or WhatsApp about your requirement.</li>
              <li>To maintain business records of enquiries and orders.</li>
              <li>To prevent spam, fraud and misuse of the website.</li>
            </ul>
            <p>We do not sell your personal information, and we do not use it for unrelated marketing without your consent.</p>

            <h2>WhatsApp</h2>
            <p>
              If you choose to continue a conversation on WhatsApp, your messages are handled by WhatsApp under its own terms and
              privacy policy. Opening WhatsApp is always optional and happens only when you select it.
            </p>

            <h2>Sharing of information</h2>
            <p>
              We share information only where needed to fulfil your request — for example with logistics, inspection or
              documentation partners involved in your shipment — or where required by law. Service providers that host our
              website, database and files process data on our behalf.
            </p>

            <h2>Cookies</h2>
            <p>
              The public website does not use advertising or analytics cookies. A strictly necessary, secure cookie is used only
              to keep authorised staff signed in to the administration area.
            </p>

            <h2>Data retention and security</h2>
            <p>
              We keep enquiry and appointment records for as long as needed for business and legal purposes. We use reasonable
              technical and organisational measures to protect your information, including encrypted connections and restricted
              administrative access.
            </p>

            <h2>Your choices</h2>
            <p>
              You may ask us to access, correct or delete the personal information you have submitted, subject to any legal
              obligations to retain records. To make a request, contact us using the details below.
            </p>

            <h2>Contact</h2>
            <p>
              {settings.companyName}
              <br />
              {formatAddress(settings.address)}
              <br />
              Email: <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>

            <h2>Changes to this policy</h2>
            <p>We may update this policy from time to time. The &ldquo;Last updated&rdquo; date above shows when it was last revised.</p>
          </article>
        </Container>
      </Section>
    </>
  );
}
