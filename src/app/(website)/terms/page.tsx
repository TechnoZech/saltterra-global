import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Section } from "@/components/ui/Container";
import { getCompanySettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for using the SaltTerra Global website.",
  alternates: { canonical: "/terms" },
};

const LAST_UPDATED = "1 December 2026";

export default async function TermsPage() {
  const settings = await getCompanySettings();
  const name = settings.companyName;
  return (
    <>
      <PageHero title="Terms & Conditions" description={`Last updated: ${LAST_UPDATED}`} breadcrumbs={[{ label: "Terms & Conditions" }]} />
      <Section>
        <Container>
          <article className="prose-legal mx-auto max-w-3xl">
            <p>
              These terms govern your use of the {name} website. By using this website, you agree to these terms. If you do not
              agree, please do not use the website.
            </p>

            <h2>Website information</h2>
            <p>
              The information on this website is provided for general information about {name} and our products. Product
              descriptions, images and other content are indicative. Representative images may be used where product photographs
              are not yet available. Specifications, availability, packaging and pricing are confirmed only in a written quotation
              or contract.
            </p>

            <h2>Enquiries and quotations</h2>
            <p>
              Submitting a quote request does not create a contract or an obligation to supply. Any supply of products is subject
              to a separate written quotation, proforma invoice or sales contract agreed between you and {name}, which will set
              out the applicable specifications, quantities, prices, shipping terms and payment terms.
            </p>

            <h2>Appointment requests</h2>
            <p>
              An appointment request submitted through this website is a request only. A meeting is scheduled only after our team
              contacts you and confirms the date and time.
            </p>

            <h2>Acceptable use</h2>
            <ul>
              <li>Do not submit false, misleading or unlawful information.</li>
              <li>Do not attempt to gain unauthorised access to the website, its administration area or its systems.</li>
              <li>Do not use automated means to submit forms or to scrape the website.</li>
            </ul>

            <h2>Intellectual property</h2>
            <p>
              The {name} name, logo and website content are owned by or licensed to {name}. Third-party photographs are used
              under their respective licences. You may not reproduce website content for commercial purposes without permission.
            </p>

            <h2>Third-party links</h2>
            <p>
              This website links to third-party services such as WhatsApp and Google Maps. We are not responsible for the content
              or practices of those services.
            </p>

            <h2>Limitation of liability</h2>
            <p>
              We take care to keep the website accurate and available, but we do not guarantee that it will be error-free or
              uninterrupted. To the extent permitted by law, {name} is not liable for any loss arising from use of, or reliance
              on, the information on this website.
            </p>

            <h2>Governing law</h2>
            <p>
              These terms are governed by the laws of India. Any disputes relating to the website are subject to the jurisdiction
              of the courts of Gujarat, India.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about these terms can be sent to <a href={`mailto:${settings.email}`}>{settings.email}</a>.
            </p>
          </article>
        </Container>
      </Section>
    </>
  );
}
