import { use, useEffect, useState } from "react";
import { Link } from "react-router";
import { Eye, EyeOff, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { AuthContext } from "../../Auth/AuthContext";
import { deletePost, getMyPosts } from "./PostCollectionApi";
import {
  ErrorNotice,
  PageHeading,
} from "./PostCollectionShared";
import {
  ACCENT,
  CARD,
  SECONDARY,
  WRAP,
} from "./PostCollectionConfig";

function postTitle(post) {
  return post.fields?.title || post.fields?.position || post.fields?.university || "Untitled post";
}

export default function PostCollectionManagement() {
  const { user } = use(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMyPosts(user).then((result) => {
      if (active) setPosts(result);
    }).catch((loadError) => {
      if (active) setError(loadError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [user]);

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete "${postTitle(post)}"? This cannot be undone.`)) return;
    setError("");
    setDeletingId(post.id);
    try {
      await deletePost(post.id, user);
      setPosts((current) => current.filter((item) => item.id !== post.id));
      toast.success("Post deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="Dashboard / Post Collection"
        title="Manage your posts"
        description="Add, update, review, or remove the opportunities in your collection."
      >
        <Link to="/dashboard/post-collection/new" className={`${ACCENT} min-h-11 w-full no-underline sm:w-auto`}>
          <Plus size={16} /> Add post
        </Link>
      </PageHeading>
      <main className={`${WRAP} py-8`}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="m-0 text-lg font-semibold text-[#28223b]">Your collection</h2>
            <p className="mt-1 mb-0 text-xs text-[#777187]">{posts.length} {posts.length === 1 ? "post" : "posts"}</p>
          </div>
        </div>
        <ErrorNotice>{error}</ErrorNotice>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs text-[#777187]" role="status">
            <LoaderCircle size={16} className="animate-spin" /> Loading your posts…
          </div>
        ) : posts.length ? (
          <div className="overflow-hidden rounded-xl border border-[#e3e0e8] bg-white">
            {posts.map((post, index) => (
              <article key={post.id} className={`flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${index > 0 ? "border-t border-[#eeebf1]" : ""}`}>
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[#6D28D9]">
                      {post.category === "job" ? "Job" : "Study abroad"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#777187]">
                      {post.isPublic ? <Eye size={12} /> : <EyeOff size={12} />}
                      {post.isPublic ? "Public" : "Private"}
                    </span>
                  </div>
                  <h3 className="m-0 truncate text-sm font-semibold text-[#28223b]">{postTitle(post)}</h3>
                  <p className="mt-1 mb-0 line-clamp-1 text-xs text-[#777187]">{post.sourceText}</p>
                </div>
                <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto">
                  <Link to={`/post-collection/${post.id}`} className={`${SECONDARY} min-h-11 w-full px-3 text-xs no-underline sm:w-auto sm:px-4 sm:text-sm`}>
                    View
                  </Link>
                  <Link to={`/dashboard/post-collection/${post.id}/edit`} className={`${SECONDARY} min-h-11 w-full px-3 text-xs no-underline sm:w-auto sm:px-4 sm:text-sm`}>
                    <Pencil size={14} /> Edit
                  </Link>
                  <button
                    type="button"
                    className="col-span-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-1 sm:w-auto"
                    onClick={() => handleDelete(post)}
                    disabled={deletingId === post.id}
                    aria-label={`Delete ${postTitle(post)}`}
                  >
                    {deletingId === post.id
                      ? <LoaderCircle size={14} className="animate-spin" />
                      : <Trash2 size={14} />}
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={`${CARD} text-center`}>
            <h3 className="m-0 text-base font-semibold text-[#28223b]">No posts yet</h3>
            <p className="mt-2 mb-4 text-xs text-[#777187]">Add a job or study-abroad post to manage it here.</p>
            <Link to="/dashboard/post-collection/new" className={`${ACCENT} no-underline`}>
              <Plus size={15} /> Add your first post
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
