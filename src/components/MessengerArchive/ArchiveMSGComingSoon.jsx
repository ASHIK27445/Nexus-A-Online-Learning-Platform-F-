import { Link } from "react-router";
import { ArrowLeft, Clock3 } from "lucide-react";
import { CARD, WRAP } from "../PostCollection/PostCollectionConfig";
import { PageHeading } from "../PostCollection/PostCollectionShared";

export default function ArchiveMSGComingSoon() {
  return (
    <>
      <PageHeading
        eyebrow="Dashboard / Archive MSG Collection"
        title="Coming Soon"
        description="The message archive experience is being prepared."
      />
      <main className={`${WRAP} py-8 sm:py-10`}>
        <section className={`${CARD} flex flex-col items-center py-12 text-center sm:py-16`}>
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#f2effa] text-[#6D28D9]">
            <Clock3 size={26} aria-hidden="true" />
          </div>
          <h2 className="m-0 text-xl font-bold text-[#28223b]">Archive MSG Collection is coming soon</h2>
          <p className="mb-0 mt-3 max-w-[48ch] text-sm leading-6 text-[#5a5d80]">
            This section is not available yet. Please check back later.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#6D28D9] px-5 py-2.5 text-sm font-semibold text-white no-underline"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to dashboard
          </Link>
        </section>
      </main>
    </>
  );
}
