import { Database, Lock, Mail, MessageSquare, Shield, UserCheck } from "lucide-react";

const lastUpdated = "December 28, 2026";
const contactEmail = "mdashikulislam27889@gmail.com";

const Section = ({ title, children }) => (
  <section className="border-l-4 border-blue-500 pl-6">
    <h2 className="mb-3 text-xl font-bold text-white">{title}</h2>
    <div className="space-y-3 leading-7 text-gray-300">{children}</div>
  </section>
);

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-linear-to-b from-black via-gray-900 to-black px-5 py-16 text-white">
      <article className="mx-auto max-w-4xl">
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-5 py-2 text-blue-300">
            <Shield size={18} />
            <span>Privacy Policy</span>
          </div>
          <h1 className="mb-3 text-4xl font-black md:text-5xl">Nexus Privacy Policy</h1>
          <p className="text-sm text-gray-400">Last updated: {lastUpdated}</p>
        </header>

        <div className="space-y-8 rounded-3xl border border-blue-500/20 bg-gray-900/70 p-6 shadow-2xl md:p-10">
          <Section title="1. Information we collect">
            <p className="flex items-start gap-2">
              <UserCheck size={18} className="mt-1 shrink-0 text-blue-300" />
              Account information you provide, such as your name, email address, profile details, and Firebase account identifier.
            </p>
            <p className="flex items-start gap-2">
              <Database size={18} className="mt-1 shrink-0 text-blue-300" />
              Information needed to provide platform features, including course and enrollment records and posts you choose to save.
            </p>
            <p className="flex items-start gap-2">
              <MessageSquare size={18} className="mt-1 shrink-0 text-blue-300" />
              If you opt into Archive MSG Collection, we receive new text messages sent to the EX Facebook Page after you link your Messenger account. We store the message text, its Page-scoped sender identifier, Page/message identifiers, and received time to associate and display it in your app account.
            </p>
          </Section>

          <Section title="2. How Messenger Archive works">
            <p>
              Linking is optional. You generate a short-lived code while signed in and send it privately to EX from the Messenger account you want to connect. The code is stored as a hash and expires after 10 minutes. A successful link associates that Messenger sender with your app account.
            </p>
            <p>
              The feature archives new incoming text messages after linking. It does not import earlier conversation history or archive attachments. The link message itself is used to establish the connection and is not saved as an archived message.
            </p>
            <p>
              Messages are stored under the linked app account and are returned only to that signed-in account. Do not send information to EX that you are not comfortable storing in this service.
            </p>
          </Section>

          <Section title="3. How we use and share information">
            <p>We use information to provide and secure the services you request, authenticate accounts, operate course features, and show each user their own saved records.</p>
            <p>
              To operate the service, information may be processed by Firebase Authentication, Meta, Vercel, and MongoDB Atlas. We do not sell personal information. We disclose information when required by law or when necessary to protect the service and its users.
            </p>
          </Section>

          <Section title="4. Retention and deletion">
            <p>
              Archived messages remain in your collection until they are deleted in accordance with a verified deletion request or applicable legal requirements. Unlinking Messenger stops future archiving but does not delete messages already saved.
            </p>
            <p>
              To request deletion of your account or archived data, email{" "}
              <a className="text-blue-300 underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>{" "}
              from your registered address and specify that you want your Messenger Archive data deleted. We may ask for information needed to verify the request.
            </p>
          </Section>

          <Section title="5. Security">
            <p>
              We use access controls and reasonable technical safeguards to protect information. No online service can guarantee absolute security. Keep one-time linking codes private and never share server credentials or access tokens.
            </p>
          </Section>

          <Section title="6. Your choices and rights">
            <p>
              You may choose not to connect Messenger, unlink it at any time, and request access, correction, or deletion of your personal information by contacting us. Unlinking and deletion are separate actions.
            </p>
          </Section>

          <Section title="7. Children and policy changes">
            <p>
              The services are not intended for children under 13. We may update this policy as the services or legal requirements change. The updated date above indicates when this page was last revised.
            </p>
          </Section>

          <section className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-5">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-white">
              <Lock size={18} className="text-blue-300" /> Privacy contact
            </h2>
            <p className="mb-2 text-gray-300">Questions or data deletion requests:</p>
            <a className="inline-flex items-center gap-2 text-blue-300 underline" href={`mailto:${contactEmail}`}>
              <Mail size={16} /> {contactEmail}
            </a>
          </section>
        </div>
      </article>
    </main>
  );
}
