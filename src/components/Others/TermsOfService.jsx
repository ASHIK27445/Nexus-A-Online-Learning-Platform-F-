import { AlertTriangle, FileText, Shield } from "lucide-react";

const lastUpdated = "December 28, 2026";
const contactEmail = "mdashikulisalm27889@gmail.com";

const Section = ({ title, children }) => (
  <section className="border-l-4 border-amber-500 pl-6">
    <h2 className="mb-3 text-xl font-bold text-white">{title}</h2>
    <div className="space-y-3 leading-7 text-gray-300">{children}</div>
  </section>
);

export default function TermsOfService() {
  return (
    <main className="min-h-screen bg-linear-to-b from-black via-gray-900 to-black px-5 py-16 text-white">
      <article className="mx-auto max-w-4xl">
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-5 py-2 text-amber-300">
            <Shield size={18} />
            <span>Terms of Service</span>
          </div>
          <h1 className="mb-3 text-4xl font-black md:text-5xl">Nexus Terms of Service</h1>
          <p className="text-sm text-gray-400">Last updated: {lastUpdated}</p>
        </header>

        <div className="space-y-8 rounded-3xl border border-amber-500/20 bg-gray-900/70 p-6 shadow-2xl md:p-10">
          <Section title="1. Agreement and eligibility">
            <p>
              These terms apply when you access or use Nexus services, including courses, account features, Post Collection, and Archive MSG Collection. By using the services, you agree to these terms. You must be at least 13 years old and able to agree to them.
            </p>
          </Section>

          <Section title="2. Accounts and security">
            <p>
              Provide accurate account information and protect your sign-in credentials. You are responsible for activity under your account. Keep Messenger linking codes private; a person who sends an active code to EX can connect that Messenger sender to the app account that generated it.
            </p>
          </Section>

          <Section title="3. Archive MSG Collection">
            <p>
              This optional feature links one Messenger sender to your signed-in app account using a one-time code. After linking, new text messages sent to the EX Facebook Page may be received and stored in your archive. It does not import earlier conversations or attachments.
            </p>
            <p>
              You authorize the service to process messages sent to EX for this archive feature. Only send content you have the right to share and are comfortable storing. Do not use the feature to collect another person's messages without their knowledge or authorization.
            </p>
            <p>
              You may unlink Messenger at any time. Unlinking stops future archiving but does not erase messages already stored; contact us at{" "}
              <a className="text-amber-300 underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>{" "}
              to request deletion.
            </p>
          </Section>

          <Section title="4. Acceptable use and third-party services">
            <p>
              Do not use the services unlawfully, interfere with their operation, access another user's account or data, or violate another person's rights. Your use of Facebook/Messenger is also subject to Meta's applicable terms and policies.
            </p>
            <p>
              The services rely on third-party providers, including Firebase, Meta, Vercel, and MongoDB Atlas. Availability may depend on those providers and their terms.
            </p>
          </Section>

          <Section title="5. User content and service availability">
            <p>
              You retain rights to content you submit. You grant us permission to process and store it only as needed to provide the feature you use and as described in the Privacy Policy.
            </p>
            <p>
              We work to keep the services available but do not guarantee uninterrupted or error-free operation. Features may change, be suspended, or be discontinued.
            </p>
          </Section>

          <Section title="6. Suspension and changes">
            <p>
              We may restrict or suspend access when reasonably necessary to protect users, comply with law, or address misuse. We may update these terms; continued use after an update takes effect means you accept the revised terms.
            </p>
          </Section>

          <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-white">
              <AlertTriangle size={18} className="text-amber-300" /> Questions
            </h2>
            <p className="mb-2 text-gray-300">For questions about these terms or to request data deletion, contact:</p>
            <a className="inline-flex items-center gap-2 text-amber-300 underline" href={`mailto:${contactEmail}`}>
              <FileText size={16} /> {contactEmail}
            </a>
          </section>
        </div>
      </article>
    </main>
  );
}
