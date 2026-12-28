import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { CARD, WRAP } from "../PostCollection/PostCollectionConfig";
import { PageHeading } from "../PostCollection/PostCollectionShared";

const Dashboard = () => (
  <>
    <PageHeading
      eyebrow="Dashboard"
      title="Your workspace"
      description="Manage your courses, saved opportunities, and message archive."
    />
    <main className={`${WRAP} py-8`}>
      <h2 className="mb-4 mt-0 text-lg font-semibold text-[#28223b]">Management</h2>
      <Link
        to="/dashboard/post-collection"
        className={`${CARD} flex items-center justify-between gap-4 no-underline transition hover:border-[#c5b7df]`}
      >
        <div>
          <h3 className="m-0 text-sm font-semibold text-[#28223b]">Post Collection Management</h3>
          <p className="mb-0 mt-1 text-xs text-[#777187]">Add, edit, and delete your collected job and study-abroad posts.</p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-[#6D28D9]" />
      </Link>
      <Link
        to="/dashboard/archive-msg-collection"
        className={`${CARD} mt-3 flex items-center justify-between gap-4 no-underline transition hover:border-[#c5b7df]`}
      >
        <div>
          <h3 className="m-0 text-sm font-semibold text-[#28223b]">Archive MSG Collection</h3>
          <p className="mb-0 mt-1 text-xs text-[#777187]">Link your Messenger account and privately archive messages sent to EX.</p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-[#6D28D9]" />
      </Link>
    </main>
  </>
);

export default Dashboard;
