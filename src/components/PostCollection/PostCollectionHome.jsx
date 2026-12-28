import { use, useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, CalendarDays, FileText, LoaderCircle, Plus, Search } from "lucide-react";
import { AuthContext } from "../../Auth/AuthContext";
import { getMyPosts, getPublicPosts } from "./PostCollectionApi";
import { ErrorNotice } from "./PostCollectionShared";
import { ACCENT, CARD, WRAP } from "./PostCollectionConfig";

const HERO_GRID = "bg-[#6D28D9] bg-[linear-gradient(rgba(255,255,255,.13)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.13)_1px,transparent_1px)] bg-[length:108px_108px]";
const LIST_WRAP = "mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString("en-US") : "";
}

function PostCard({ post }) {
  const isJob = post.category === "job";
  const title = post.fields?.title || post.fields?.position || post.fields?.university || "Untitled post";
  const deadline = post.fields?.deadline;
  const metadata = isJob
    ? [
      ["Company", post.fields?.company],
      ["Role", post.fields?.position],
    ]
    : [
      ["University", post.fields?.university],
      ["Country", post.fields?.country],
    ];

  return (
    <article className="group flex h-full flex-col rounded-xl border border-[#e4e3e9] bg-white p-4 transition-colors hover:border-[#b9a7e8] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className={`inline-flex items-center gap-1.5 ${isJob ? "rounded-full bg-[#c8ff00] px-3 py-1 text-[11px] font-bold text-[#14163b]" : "rounded-md bg-[#f2effa] px-2.5 py-1.5 text-xs font-semibold text-[#5b3b99]"}`}>
          <span className="font-bold">#</span>
          {isJob ? "Job" : "Study Abroad"}
        </span>
        {post.createdAt && (
          <time dateTime={post.createdAt} className="inline-flex items-center gap-1.5 text-[11px] text-[#777583]">
            <CalendarDays size={13} /> {formatDate(post.createdAt)}
          </time>
        )}
      </div>

      <h2 className="mt-4 mb-0 line-clamp-2 min-h-12 text-[17px] font-semibold leading-6 tracking-[-.01em] text-[#20202a]">
        {title}
      </h2>

      {metadata.some(([, value]) => value) && (
        <dl className="mt-4 mb-0 grid min-h-[76px] content-center gap-2 border-y border-[#eeedf1] py-3">
          {metadata.filter(([, value]) => value).map(([label, value]) => (
            <div key={label} className="flex min-w-0 items-baseline justify-between gap-3">
              <dt className="shrink-0 text-[11px] text-[#777583]">{label}</dt>
              <dd className="m-0 truncate text-right text-xs font-medium text-[#353440]">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className="mt-4 mb-0 line-clamp-3 min-h-[54px] text-xs leading-[1.65] text-[#666572]">
        {post.sourceText}
      </p>

      <div className="mt-auto flex flex-col gap-3 border-t border-[#eeedf1] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          {deadline && (
            <p className="m-0 inline-flex max-w-full items-center gap-1.5 text-[11px] text-[#666572]" title={`Deadline: ${deadline}`}>
              <CalendarDays className="shrink-0 text-[#777583]" size={13} />
              <span className="truncate">Deadline: <span className="font-semibold text-red-600">{deadline}</span></span>
            </p>
          )}
        </div>
        <Link
          to={`/post-collection/${post.id}`}
          className="inline-flex shrink-0 items-center gap-1 self-end text-xs font-semibold text-[#5b3b99] no-underline sm:self-auto"
        >
          View details <ArrowRight className="transition-transform group-hover:translate-x-1" size={14} />
        </Link>
      </div>
    </article>
  );
}

export function PostCollectionHome() {
  const { user } = use(AuthContext);
  const [tab, setTab] = useState("public");
  const [category, setCategory] = useState("");
  const [loaded, setLoaded] = useState({ key: "", posts: [], error: "" });
  const activeTab = user ? tab : "public";
  const loadKey = `${activeTab}|${category}|${user?.uid || ""}`;

  useEffect(() => {
    let active = true;
    const request = activeTab === "private" && user
      ? getMyPosts(user)
      : getPublicPosts(category || undefined);
    request.then((result) => {
      if (active) setLoaded({ key: loadKey, posts: result, error: "" });
    }).catch((loadError) => {
      if (active) setLoaded({ key: loadKey, posts: [], error: loadError.message });
    });
    return () => { active = false; };
  }, [activeTab, category, user, loadKey]);

  const loading = loaded.key !== loadKey;
  const posts = loading
    ? []
    : loaded.posts.filter((post) => activeTab !== "private" || !category || post.category === category);
  const error = loading ? "" : loaded.error;

  return (
    <>
      <header className={`${HERO_GRID} text-center text-white`}>
        <div className={`${WRAP} flex flex-col items-center py-16 sm:py-20`}>
          <p className="m-0 text-xs font-bold uppercase tracking-[.22em] text-[#c8ff00] sm:text-sm">
            Save opportunities in one place
          </p>
          <h1 className="mt-4 mb-0 text-[clamp(38px,5.2vw,68px)] font-bold leading-[1.05] tracking-[-.035em]">
            Post Alert
          </h1>
          <p className="mt-5 mb-0 text-sm leading-6 text-white/90 sm:text-lg">
            Browse job and study abroad posts shared by the community.
          </p>
          <Link
            to={user ? "/dashboard/post-collection" : "/login"}
            className={`${ACCENT} mt-7 px-7 py-3 text-base no-underline`}
          >
            <Plus size={18} /> {user ? "Manage my posts" : "Sign in to manage posts"}
          </Link>
        </div>
      </header>

      <main className={`${LIST_WRAP} py-8 sm:py-10`}>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className={user ? "grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:gap-3" : "flex w-full sm:w-auto"}>
            <button
              type="button"
              className={`w-full rounded-full px-3 py-3 text-xs font-semibold transition sm:w-auto sm:px-6 sm:text-sm ${activeTab === "public" ? "bg-[#c8ff00] text-[#14163b]" : "bg-[#f1f2f4] text-[#5a5d80] hover:bg-[#e8e9ed]"}`}
              aria-pressed={activeTab === "public"}
              onClick={() => setTab("public")}
            >
              Public posts
            </button>
            {user && (
              <button
                type="button"
                className={`w-full rounded-full px-3 py-3 text-xs font-semibold transition sm:w-auto sm:px-6 sm:text-sm ${activeTab === "private" ? "bg-[#c8ff00] text-[#14163b]" : "bg-[#f1f2f4] text-[#5a5d80] hover:bg-[#e8e9ed]"}`}
                aria-pressed={activeTab === "private"}
                onClick={() => setTab("private")}
              >
                My private posts
              </button>
            )}
          </div>
          <label className="relative block w-full sm:w-auto" aria-label="Filter posts by category">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8a8ea8]" size={16} />
            <select
              className="min-h-12 w-full min-w-0 appearance-none rounded-full border border-[#dfe1f5] bg-white py-3 pl-11 pr-10 text-sm text-[#28223b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6D28D9] sm:min-w-56"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              <option value="job">Job</option>
              <option value="study_abroad">Study Abroad</option>
            </select>
          </label>
        </div>

        <ErrorNotice>{error}</ErrorNotice>
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-sm text-[#5a5d80]" role="status">
            <LoaderCircle className="animate-spin" size={18} /> Loading posts…
          </div>
        ) : posts.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {posts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
        ) : (
          <div className={`${CARD} py-14 text-center`}>
            <FileText className="mx-auto text-[#6D28D9]" size={28} />
            <h2 className="mt-4 mb-2 text-lg font-semibold text-[#14163b]">
              {activeTab === "private" ? "No private posts yet" : "No public posts found"}
            </h2>
            <p className="m-0 text-sm text-[#5a5d80]">
              {activeTab === "private" ? "Your private posts will appear here." : "Try changing the category filter or check back later."}
            </p>
          </div>
        )}
      </main>
    </>
  );
}
