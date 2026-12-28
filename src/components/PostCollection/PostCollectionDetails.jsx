import { use, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AuthContext } from "../../Auth/AuthContext";
import { getPost } from "./PostCollectionApi";
import { ErrorNotice } from "./PostCollectionShared";
import {
  CARD,
  FIELD_CONFIG,
  SECONDARY,
  WRAP,
} from "./PostCollectionConfig";

export function PostCollectionDetails() {
  const { user } = use(AuthContext);
  const { id } = useParams();
  const [loaded, setLoaded] = useState({ key: "", post: null, error: "" });
  const loadKey = `${id}|${user?.uid || ""}`;
  const loading = loaded.key !== loadKey;
  const post = loading ? null : loaded.post;
  const error = loading ? "" : loaded.error;

  useEffect(() => {
    let active = true;
    getPost(id, user || undefined).then((result) => {
      if (active) setLoaded({ key: loadKey, post: result, error: "" });
    }).catch((loadError) => {
      if (active) setLoaded({ key: loadKey, post: null, error: loadError.message });
    });
    return () => { active = false; };
  }, [id, user, loadKey]);

  if (loading) return <div className={`${WRAP} py-20 text-center text-[#5a5d80]`}>Loading post…</div>;
  if (error || !post) {
    return <main className={`${WRAP} py-14`}><ErrorNotice>{error || "Post not found."}</ErrorNotice><Link to="/post-collection" className={`${SECONDARY} mt-5 no-underline`}>Back to posts</Link></main>;
  }

  const title = post.fields?.title || post.fields?.position || post.fields?.university || "Collected post";
  const categoryLabel = post.category === "job"
    ? "Job"
    : "Study Abroad";
  const createdDate = post.createdAt ? new Date(post.createdAt).toLocaleDateString("en-US") : "—";
  const updatedDate = post.updatedAt ? new Date(post.updatedAt).toLocaleDateString("en-US") : "—";

  return (
    <>
      <div className={`${WRAP} pt-6 sm:pt-8`}>
        <Link to="/post-collection" className="inline-flex items-center gap-2 text-sm font-medium text-[#5a5d80] no-underline hover:text-[#6D28D9]">
          <ArrowLeft size={16} /> Back to Post Alert
        </Link>
      </div>
      <header className={`${WRAP} mt-4 min-w-0`}>
        <div className="flex flex-col gap-6 rounded-[26px] bg-[#6D28D9] px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
          <div className="min-w-0">
            <span className="inline-flex rounded-full bg-[#c8ff00] px-3 py-1 text-[11px] font-bold text-[#14163b]">
              {categoryLabel}
            </span>
            <h1 className="mt-3 mb-0 text-lg font-bold leading-tight tracking-[-.02em] [overflow-wrap:anywhere] sm:text-[22px]">
              {title}
            </h1>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-3 sm:flex">
            <div className="min-w-0 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 sm:min-w-[138px]">
              <p className="m-0 text-[11px] font-medium text-white/75">Created</p>
              <p className="mt-1 mb-0 text-sm font-semibold text-white">{createdDate}</p>
            </div>
            <div className="min-w-0 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 sm:min-w-[138px]">
              <p className="m-0 text-[11px] font-medium text-white/75">Updated</p>
              <p className="mt-1 mb-0 text-sm font-semibold text-white">{updatedDate}</p>
            </div>
          </div>
        </div>
      </header>
      <main className={`${WRAP} min-w-0 py-7 sm:py-9`}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)]">
          <section className={`${CARD} min-w-0 lg:row-span-2`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#eeeaf5] pb-3">
              <div>
                <p className="m-0 text-[11px] font-semibold uppercase tracking-[.12em] text-[#8a829d]">Source</p>
                <h2 className="mt-1 mb-0 text-base font-bold text-[#28223b]">Original post content</h2>
              </div>
              <a className="text-xs font-semibold text-[#6D28D9] underline underline-offset-2" href={post.sourceUrl} target="_blank" rel="noreferrer">Open source post <ArrowRight className="inline" size={13} /></a>
            </div>
            <p className="m-0 whitespace-pre-wrap text-sm leading-6 text-[#454052] [overflow-wrap:anywhere]">{post.sourceText}</p>
          </section>
          <section className={`${CARD} min-w-0`}>
            <div className="mb-4 border-b border-[#eeeaf5] pb-3">
              <p className="m-0 text-[11px] font-semibold uppercase tracking-[.12em] text-[#8a829d]">Key details</p>
              <h2 className="mt-1 mb-0 text-base font-bold text-[#28223b]">Structured information</h2>
            </div>
            <dl className="m-0 grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
              {(FIELD_CONFIG[post.category] || []).filter(([key]) => {
                const value = post.fields?.[key];
                return Array.isArray(value) ? value.length : Boolean(value);
              }).map(([key, label]) => (
                <div key={key} className="min-w-0 border-b border-[#eeeaf5] pb-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#8a829d]">{label}</dt>
                  <dd className="m-0 mt-1 whitespace-pre-line text-[13px] leading-5 text-[#28223b] [overflow-wrap:anywhere]">
                    {Array.isArray(post.fields[key]) && key === "otherLinks"
                      ? post.fields[key].map((link) => <a key={link} href={link} target="_blank" rel="noreferrer" className="mr-3 block text-[#6D28D9] underline">{link}</a>)
                      : Array.isArray(post.fields[key]) ? post.fields[key].join(", ")
                        : key === "applicationLink" ? <a href={post.fields[key]} target="_blank" rel="noreferrer" className="text-[#6D28D9] underline">{post.fields[key]}</a>
                          : post.fields[key]}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
    </>
  );
}