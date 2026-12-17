import { useState } from "react";
import axios from "axios";

interface AddContentProps {
    onContentAdded: () => void;
}

function AddContent({ onContentAdded }: AddContentProps) {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [tags, setTags] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
        const token = localStorage.getItem("token");

        const response = await axios.post(
        "http://localhost:3000/api/v1/content",
        {
            title: title,
            link: link,
            tags: tags.split(",").map(tag => tag.trim()).filter(tag => tag.length > 0)
        },
        {
            headers: {
            Authorization: `Bearer ${token}`
            }
        }
        );

        console.log("Content added:", response.data);
        onContentAdded();

        setTitle("");
        setLink("");
        setTags("");

    } catch (error) {
        console.log("Error adding content:", error);
    }
    }

  const inputClassName = "dashboard-control mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#090e1b] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10";
  const labelClassName = "block min-w-0 text-xs font-medium text-slate-400";

  return (
    <section aria-labelledby="add-content-heading">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Grow your library</p>
        <h2 id="add-content-heading" className="mt-2 text-lg font-semibold text-slate-100">Add new content</h2>
        <p className="mt-1 text-sm text-slate-500">Save a useful link and organize it with tags.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1.3fr_1fr_auto] xl:items-end">
        <label className={labelClassName}>
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. A useful article"
            className={inputClassName}
          />
        </label>

        <label className={labelClassName}>
          Link
          <input
            type="text"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://example.com"
            className={inputClassName}
          />
        </label>

        <label className={labelClassName}>
          Tags
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="design, learning"
            className={inputClassName}
          />
        </label>

        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-950/25 transition hover:from-violet-500 hover:to-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 md:col-span-2 xl:col-span-1"
        >
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Content
        </button>
      </form>
    </section>
  );
}

export default AddContent;
