import { use, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Check, LoaderCircle } from "lucide-react";
import { toast } from "react-toastify";
import { AuthContext } from "../../Auth/AuthContext";
import {
  extractPost,
  getPost,
  savePost,
  updatePost,
} from "./PostCollectionApi";
import {
  ErrorNotice,
  PageHeading,
} from "./PostCollectionShared";
import {
  blankFields,
  CARD,
  fieldValue,
  FIELD_CONFIG,
  INPUT,
  PRIMARY,
  SECONDARY,
  TEXTAREA,
  WRAP,
} from "./PostCollectionConfig";

function PostEditor({ editing = false }) {
  const { user } = use(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    sourceUrl: "",
    sourceText: "",
    category: "",
    fields: {},
    isPublic: true,
    completeContentConfirmed: false,
  });
  const [loading, setLoading] = useState(editing);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showStructuredFields, setShowStructuredFields] = useState(editing);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editing || !user) return;
    let active = true;
    getPost(id, user).then((post) => {
      if (!active) return;
      setForm({
        sourceUrl: post.sourceUrl,
        sourceText: post.sourceText,
        category: post.category,
        fields: post.fields,
        isPublic: post.isPublic,
        completeContentConfirmed: true,
      });
      setShowStructuredFields(true);
    }).catch((loadError) => {
      if (active) setError(loadError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [editing, id, user]);

  const fields = useMemo(() => FIELD_CONFIG[form.category] || [], [form.category]);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const updateField = (key, value) => setForm((current) => ({
    ...current,
    fields: { ...current.fields, [key]: value },
  }));
  const changeCategory = (category) => setForm((current) => ({
    ...current,
    category,
    fields: blankFields(category),
  }));

  const handleExtract = async () => {
    setError("");
    if (!form.sourceText.trim()) {
      setError("Paste the complete original post content before extracting.");
      return;
    }
    setExtracting(true);
    try {
      const result = await extractPost(form.sourceText, user);
      setForm((current) => ({
        ...current,
        category: result.category || current.category,
        fields: {
          ...blankFields(result.category || current.category),
          ...result.fields,
        },
      }));
      setShowStructuredFields(true);
      toast.success(result.category
        ? "Category and details identified from the pasted content. Review and edit them before saving."
        : "The category was unclear. Choose it manually, then review the extracted details.");
    } catch (extractError) {
      setError(extractError.message);
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!form.completeContentConfirmed) {
      setError("Please confirm that the pasted content is the complete original post.");
      return;
    }
    setSaving(true);
    const payload = {
      sourceUrl: form.sourceUrl,
      sourceText: form.sourceText,
      category: form.category,
      fields: Object.fromEntries(fields.map(([key]) => {
        const value = form.fields[key];
        return [key, key === "skills" || key === "otherLinks"
          ? (Array.isArray(value) ? value : String(value || "").split(",").map((item) => item.trim()).filter(Boolean))
          : value || null];
      })),
      isPublic: form.isPublic,
      completeContentConfirmed: true,
    };
    try {
      if (editing) {
        await updatePost(id, payload, user);
      } else {
        await savePost(payload, user);
      }
      toast.success(editing ? "Post updated." : "Post saved.");
      navigate("/dashboard/post-collection", { replace: true });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className={`${WRAP} py-20 text-center text-[#5a5d80]`}>Loading post…</div>;

  return (
    <>
      <PageHeading eyebrow={editing ? "Edit collection" : "New collection"} title={editing ? "Update your post." : "Collect a useful post."} description="Paste the complete post yourself. The link is only saved as a source reference; this feature never fetches content from Facebook or LinkedIn." />
      <main className={`${WRAP} py-10 max-[600px]:py-7`}>
        <form className={`${CARD} grid gap-7 p-6 max-[560px]:p-4`} onSubmit={handleSubmit}>
          <section className="grid content-start gap-6 rounded-2xl border border-[#e9e5f0] bg-[#fbfaff] p-5 max-[560px]:p-4">
            <div>
              <p className="m-0 text-[10px] font-semibold uppercase tracking-[.16em] text-[#8a829d]">01 · Original source</p>
              <h2 className="mt-1 mb-0 text-sm font-bold text-[#28223b]">Post information</h2>
            </div>
            <div className="grid gap-5 md:grid-cols-2 md:gap-6">
              <div className="grid content-start gap-5">
                <div>
                  <label htmlFor="post-link" className="mb-2 block text-xs font-semibold text-[#28223b]">Post link</label>
                  <input id="post-link" className={INPUT} type="url" required value={form.sourceUrl} onChange={(event) => update("sourceUrl", event.target.value)} placeholder="https://www.facebook.com/... or https://www.linkedin.com/..." />
                  <p className="mt-2 mb-0 text-[11px] leading-4 text-[#777187]">Facebook or LinkedIn HTTPS link. The app will not retrieve this link.</p>
                </div>
                <div>
                  <label htmlFor="post-category" className="mb-2 block text-xs font-semibold text-[#28223b]">Post category</label>
                  <select id="post-category" className={INPUT} required value={form.category} onChange={(event) => changeCategory(event.target.value)}>
                    <option value="">Choose a category</option>
                    <option value="job">Job Post</option>
                    <option value="study_abroad">Study Abroad Post</option>
                  </select>
                </div>
                <button type="button" className={`${PRIMARY} min-h-11 w-full sm:w-fit`} onClick={handleExtract} disabled={extracting || !form.sourceText.trim()}>
                  {extracting ? <LoaderCircle className="animate-spin" size={15} /> : <Check size={15} />}
                  {extracting ? "Extracting…" : "Extract details"}
                </button>
                <p className="-mt-3 mb-0 text-[11px] leading-4 text-[#777187]">Review the category after extraction; if it is unclear, choose one manually.</p>
              </div>
              <div>
                <label htmlFor="post-content" className="mb-2 block text-xs font-semibold text-[#28223b]">Complete post content</label>
                <textarea id="post-content" className={`${TEXTAREA} min-h-48 leading-5`} required value={form.sourceText} onChange={(event) => update("sourceText", event.target.value)} placeholder="Paste the entire original post text here…" />
                <p className="mt-2 mb-0 text-[11px] leading-4 text-[#777187]">Include all original details and requirements. Extraction uses only what you paste.</p>
              </div>
            </div>
          </section>

          {showStructuredFields && fields.length > 0 && (
            <section className="min-w-0 rounded-2xl border border-[#e9e5f0] bg-[#fbfaff] p-5 max-[560px]:p-4" aria-labelledby="structured-fields-heading">
              <div className="mb-5 border-b border-[#e9e5f0] pb-4">
                <p className="m-0 text-[10px] font-semibold uppercase tracking-[.16em] text-[#8a829d]">02 · Details</p>
                <h2 id="structured-fields-heading" className="mt-1 mb-0 text-sm font-bold text-[#28223b]">Structured information</h2>
                <p className="mt-1 mb-0 text-[11px] leading-4 text-[#777187]">Review each value. Leave unavailable details blank.</p>
              </div>
              <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-3">
                {fields.map(([key, label]) => (
                  <label key={key} className={`grid content-start gap-1.5 text-[11px] font-semibold leading-4 text-[#28223b] ${key === "title" || key === "eligibility" ? "md:col-span-3" : ""}`}>
                    {label}
                    {["eligibility", "education", "responsibilities", "howToApply", "openPositions", "salaryRanges"].includes(key) ? (
                      <textarea className={`${TEXTAREA} min-h-20 leading-5`} value={fieldValue(form.fields, key)} onChange={(event) => updateField(key, event.target.value)} />
                    ) : (
                      <input className={INPUT} type={key === "email" ? "email" : "text"} value={fieldValue(form.fields, key)} onChange={(event) => updateField(key, key === "skills" || key === "otherLinks" ? event.target.value.split(",").map((item) => item.trim()).filter(Boolean) : event.target.value)} placeholder={key === "skills" || key === "otherLinks" ? "Separate values with commas" : `Enter ${label.toLowerCase()}`} />
                    )}
                  </label>
                ))}
              </div>
            </section>
          )}

          <div className="grid gap-3 border-t border-[#dfe1f5] pt-5">
            <label className="flex items-start gap-3 text-xs leading-5 text-[#28223b]">
              <input className="mt-1 accent-[#6D28D9]" type="checkbox" checked={form.completeContentConfirmed} onChange={(event) => update("completeContentConfirmed", event.target.checked)} />
              I confirm that Post Content contains the complete original post text.
            </label>
            <label className="flex items-start gap-3 text-xs leading-5 text-[#28223b]">
              <input className="mt-1 accent-[#6D28D9]" type="checkbox" checked={form.isPublic} onChange={(event) => update("isPublic", event.target.checked)} />
              <span><strong>Public post</strong><br /><span className="text-[#5a5d80]">When unchecked, only you can view this post.</span></span>
            </label>
          </div>
          <ErrorNotice>{error}</ErrorNotice>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" className={`${PRIMARY} min-h-11 w-full sm:w-auto`} disabled={saving}>
              {saving && <LoaderCircle size={17} className="animate-spin" />}
              {saving ? "Saving…" : editing ? "Save changes" : "Save post"}
            </button>
            <Link to="/dashboard/post-collection" className={`${SECONDARY} min-h-11 w-full no-underline sm:w-auto`}>Cancel</Link>
          </div>
        </form>
      </main>
    </>
  );
}

export function NewPostCollection() {
  return <PostEditor />;
}

export function EditPostCollection() {
  return <PostEditor editing />;
}
