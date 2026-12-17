import { useEffect, useState } from "react";
import axios from "axios";
import { Link, NavLink, useNavigate } from "react-router-dom";
import AddContent from "../components/Addcontent";


interface Tag {
  _id: string;
  title: string;
}

interface Content {
  _id: string;
  title: string;
  link: string;
  tags: Tag[];
}

function DashboardIcon({ name }: { name: "dashboard" | "brain" | "ai" | "settings" | "logout" }) {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "dashboard" && (
        <>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </>
      )}
      {name === "brain" && (
        <>
          <path d="M9 4.5a3 3 0 0 0-5.5 1.7 3.2 3.2 0 0 0-.2 5.5 3.4 3.4 0 0 0 2.8 5.4A3 3 0 0 0 9 20Z" />
          <path d="M15 4.5a3 3 0 0 1 5.5 1.7 3.2 3.2 0 0 1 .2 5.5 3.4 3.4 0 0 1-2.8 5.4A3 3 0 0 1 15 20Z" />
          <path d="M9 4.5v15M15 4.5v15M5 9h4m6 0h4M6 15h3m6 0h3" />
        </>
      )}
      {name === "ai" && (
        <>
          <path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" />
          <path d="m19 3 .7 2.3L22 6l-2.3.7L19 9l-.7-2.3L16 6l2.3-.7L19 3Z" />
        </>
      )}
      {name === "settings" && (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" />
        </>
      )}
      {name === "logout" && (
        <>
          <path d="M10 17l5-5-5-5" />
          <path d="M15 12H3" />
          <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
        </>
      )}
    </svg>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    localStorage.getItem("brainly-theme") === "light" ? "light" : "dark"
  );
  const [content, setContent] = useState<Content[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [editId, setEditId] = useState("");

  const [editTitle, setEditTitle] = useState("");

  const [editLink, setEditLink] = useState("");
  const [editTags, setEditTags] = useState("");
  const [shareLink, setShareLink] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTagId, setSelectedTagId] = useState("all");
  const [sortOrder, setSortOrder] = useState<"default" | "title-asc" | "title-desc">("default");
  const [expandedTagCards, setExpandedTagCards] = useState<Set<string>>(new Set());

  function toggleTagCard(contentId: string) {
    setExpandedTagCards(current => {
      if (current.has(contentId)) {
        return new Set();
      }
      return new Set([contentId]);
    });
  }

  useEffect(() => {
    function closeExpandedTags(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-tag-popover]")) {
        return;
      }
      setExpandedTagCards(new Set());
    }

    function closeWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setExpandedTagCards(new Set());
      }
    }

    document.addEventListener("pointerdown", closeExpandedTags);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeExpandedTags);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/signin", { replace: true });
  }

  function handleThemeToggle() {
    setTheme(currentTheme => {
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      localStorage.setItem("brainly-theme", nextTheme);
      return nextTheme;
    });
  }

  useEffect(() => {
  async function fetchContent() {
      const token = localStorage.getItem("token");

      console.log("Fetching content...");

      const response = await axios.get(
        "http://localhost:3000/api/v1/content",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("API Response:", response.data);
      console.log(
        response.data.content.map((item: Content) => ({
          title: item.title,
          tags: item.tags
        }))
      );
      console.log("Content array:", response.data.content);

      setContent(response.data.content);
      setLastSyncedAt(new Date());
    }

    fetchContent();
  }, [refresh]);

  async function handleDelete(contentId: string) {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.delete(
        "http://localhost:3000/api/v1/content",
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          data: {
            contentId: contentId
          }
        }
      );

      console.log("Content deleted:", response.data);
      setRefresh(prev => prev +1);

    } catch (error) {
      console.log("Error deleting content:", error);
    }
  }

  function handleEdit(item: Content) {
    setEditId(item._id);
    setEditTitle(item.title);
    setEditLink(item.link);
    setEditTags(item.tags.map(tag => tag.title).join(", "));
  }

  function handleCancelEdit() {
    setEditId("");
    setEditTitle("");
    setEditLink("");
    setEditTags("");
  }

  async function handleUpdate() {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        "http://localhost:3000/api/v1/brain/update",
        {
          contentId: editId,
          title: editTitle,
          link: editLink,
          tags: editTags.split(",").map(tag => tag.trim())
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("Content updated:", response.data);

      setRefresh(prev => prev + 1);
      handleCancelEdit();

    } catch (error) {
      console.log("Error updating content:", error);
    }
  }

  async function handleShare() {
    const token = localStorage.getItem("token");
    const response = await axios.post(
      "http://localhost:3000/api/v1/brain/share",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    const link = response.data.shareLink;
    setShareLink(`${window.location.origin}/brain/${link}`);

  }
  async function handleUnshare() {
    const token = localStorage.getItem("token");
    await axios.post(
      "http://localhost:3000/api/v1/brain/unshare",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    setShareLink("");

  }

  const navItemClass = "dashboard-nav-item flex min-w-max items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors";
  const uniqueTagCount = new Set(content.flatMap(item => item.tags.map(tag => tag._id))).size;
  const lastSyncedLabel = lastSyncedAt
    ? `Synced at ${lastSyncedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
    : "Syncing your library...";
  const availableTags = Array.from(
    new Map(content.flatMap(item => item.tags).map(tag => [tag._id, tag])).values()
  ).sort((left, right) => left.title.localeCompare(right.title));
  const activeTagId = availableTags.some(tag => tag._id === selectedTagId) ? selectedTagId : "all";
  const normalizedSearch = searchQuery.trim().toLocaleLowerCase();
  const filteredContent = content
    .filter(item => activeTagId === "all" || item.tags.some(tag => tag._id === activeTagId))
    .filter(item => {
      if (!normalizedSearch) {
        return true;
      }

      return [item.title, item.link, ...item.tags.map(tag => tag.title)]
        .some(value => value.toLocaleLowerCase().includes(normalizedSearch));
    })
    .slice();

  if (sortOrder === "title-asc") {
    filteredContent.sort((left, right) => left.title.localeCompare(right.title));
  } else if (sortOrder === "title-desc") {
    filteredContent.sort((left, right) => right.title.localeCompare(left.title));
  }

  return (
    <div data-theme={theme} className="dashboard-shell min-h-screen bg-[#080b16] text-slate-100 md:flex">
      <aside className="dashboard-sidebar border-b border-white/10 bg-[#0b1020] px-4 py-4 md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-b-0 md:border-r md:px-5 md:py-7">
        <div className="flex items-center justify-between gap-3">
          <Link to="/dashboard" className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-lg font-bold text-white shadow-lg shadow-violet-950/40">
              B
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-semibold tracking-wide text-white">Brainly</span>
              <span className="block text-xs text-slate-500">Knowledge workspace</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white md:hidden"
          >
            <DashboardIcon name="logout" />
            <span>Logout</span>
          </button>
        </div>

        <nav aria-label="Main navigation" className="mt-5 flex gap-2 overflow-x-auto pb-1 md:mt-10 md:flex-col md:overflow-visible">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) => `${navItemClass} ${isActive ? "dashboard-nav-active bg-violet-500/15 text-violet-200 ring-1 ring-inset ring-violet-400/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
          >
            <DashboardIcon name="dashboard" />
            Dashboard
          </NavLink>
          <a
            href="#saved-content"
            className={`${navItemClass} text-slate-400 hover:bg-white/5 hover:text-white`}
          >
            <DashboardIcon name="brain" />
            My Brain
          </a>
          <NavLink
            to="/ai-chat"
            className={({ isActive }) => `${navItemClass} ${isActive ? "dashboard-nav-active bg-violet-500/15 text-violet-200 ring-1 ring-inset ring-violet-400/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
          >
            <DashboardIcon name="ai" />
            Brainly AI
          </NavLink>
          <button
            type="button"
            disabled
            title="Settings are not available yet"
            className={`${navItemClass} cursor-not-allowed text-slate-600`}
          >
            <DashboardIcon name="settings" />
            <span>Settings</span>
            <span className="ml-auto rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-500">Soon</span>
          </button>
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-auto hidden items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white md:flex"
        >
          <DashboardIcon name="logout" />
          Logout
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="dashboard-topbar flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-white/5 px-4 py-3 sm:px-7 sm:py-0 lg:px-10">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Personal workspace</p>
            <p className="mt-1 text-sm font-medium text-slate-200">Dashboard</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleThemeToggle}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              aria-pressed={theme === "light"}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
            >
              <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {theme === "dark" ? (
                  <>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                  </>
                ) : (
                  <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" />
                )}
              </svg>
              <span className="hidden sm:inline">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            <div className="dashboard-profile flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-2 sm:pr-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/80 to-blue-500/80 text-xs font-semibold text-white">B</span>
              <span className="hidden text-sm text-slate-300 sm:inline">My account</span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-7 lg:px-10">
          <section className="dashboard-hero relative mb-7 overflow-hidden rounded-3xl border border-violet-300/10 bg-gradient-to-br from-[#171b36] via-[#11172c] to-[#0d1222] p-5 shadow-[0_20px_70px_rgba(47,30,95,0.2)] sm:p-7 lg:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Your personal library</p>
                <h1 className="m-0 text-3xl font-semibold tracking-tight text-white sm:text-4xl">My Knowledge Base</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
                  Organize everything you learn in one place.
                </p>
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/40 transition hover:-translate-y-0.5 hover:from-violet-500 hover:to-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
              >
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7M7 7h10v10" />
                </svg>
                Share Brain
              </button>
            </div>

            <div className="relative mt-7 grid gap-3 sm:grid-cols-3">
              <div className="dashboard-stat-card rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm text-slate-400">Saved content</p>
                <p className="mt-2 text-2xl font-semibold text-white">{content.length}</p>
              </div>
              <div className="dashboard-stat-card rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm text-slate-400">Unique tags</p>
                <p className="mt-2 text-2xl font-semibold text-white">{uniqueTagCount}</p>
              </div>
              <div className="dashboard-stat-card rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm text-slate-400">Last synced</p>
                <p className="mt-2 text-sm font-medium text-slate-200">{lastSyncedLabel}</p>
              </div>
            </div>

            {shareLink && (
              <div className="dashboard-share-panel relative mt-5 flex flex-col gap-3 rounded-2xl border border-violet-300/15 bg-violet-400/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-violet-100">Your brain is shared</p>
                  <a
                    className="mt-1 block truncate text-sm text-violet-300 underline decoration-violet-300/30 underline-offset-4"
                    href={shareLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {shareLink}
                  </a>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(shareLink)}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                  >
                    Copy link
                  </button>
                  <button
                    type="button"
                    onClick={handleUnshare}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-rose-300/20 hover:bg-rose-400/10 hover:text-rose-200"
                  >
                    Disable
                  </button>
                </div>
              </div>
            )}
          </section>

          <div className="dashboard-panel rounded-2xl border border-white/10 bg-[#0d1222] p-4 shadow-xl shadow-black/10 sm:p-6">
            <AddContent onContentAdded={() => setRefresh(prev => prev + 1)} />
          </div>
        {editId && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#03050b]/80 p-4 backdrop-blur-sm sm:items-center">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-content-title"
              className="dashboard-dialog my-auto w-full max-w-xl rounded-3xl border border-white/10 bg-[#111729] p-5 shadow-2xl shadow-black/50 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Update your library</p>
                  <h2 id="edit-content-title" className="mt-2 text-xl font-semibold text-white">Edit content</h2>
                  <p className="mt-1 text-sm text-slate-400">Changes will update this saved item.</p>
                </div>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  aria-label="Close edit dialog"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="m18 6-12 12M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <label className="block text-xs font-medium text-slate-400">
                  Title
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Enter title"
                    className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#090e1b] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                  />
                </label>

                <label className="block text-xs font-medium text-slate-400">
                  Link
                  <input
                    type="text"
                    value={editLink}
                    onChange={(e) => setEditLink(e.target.value)}
                    placeholder="Enter link"
                    className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#090e1b] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                  />
                </label>

                <label className="block text-xs font-medium text-slate-400">
                  Tags
                  <input
                    type="text"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    placeholder="Separate tags with commas"
                    className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#090e1b] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                  />
                </label>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdate}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-blue-500"
                >
                  Save changes
                </button>
              </div>
            </div>
          </div>
        )}

          <section id="saved-content" className="mt-8 scroll-mt-6">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-100">Saved Content</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Showing {filteredContent.length} of {content.length} items
                </p>
              </div>
            </div>

            <div className="dashboard-panel mb-5 grid gap-3 rounded-2xl border border-white/10 bg-[#0d1222] p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-[minmax(0,1fr)_220px_190px]">
              <label className="min-w-0">
                <span className="sr-only">Search saved content</span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={event => setSearchQuery(event.target.value)}
                  placeholder="Search titles, links, and tags..."
                  className="dashboard-control h-11 w-full rounded-xl border border-white/10 bg-[#090e1b] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                />
              </label>

              <label>
                <span className="sr-only">Filter saved content by tag</span>
                <select
                  value={activeTagId}
                  onChange={event => setSelectedTagId(event.target.value)}
                  className="dashboard-control h-11 w-full rounded-xl border border-white/10 bg-[#090e1b] px-3.5 text-sm text-slate-300 outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                >
                  <option value="all">All content</option>
                  {availableTags.map(tag => (
                    <option key={tag._id} value={tag._id}>{tag.title}</option>
                  ))}
                </select>
              </label>

              <label>
                <span className="sr-only">Sort saved content</span>
                <select
                  value={sortOrder}
                  onChange={event => {
                    const value = event.target.value;
                    if (value === "default" || value === "title-asc" || value === "title-desc") {
                      setSortOrder(value);
                    }
                  }}
                  className="dashboard-control h-11 w-full rounded-xl border border-white/10 bg-[#090e1b] px-3.5 text-sm text-slate-300 outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                >
                  <option value="default">Default order</option>
                  <option value="title-asc">Title: A to Z</option>
                  <option value="title-desc">Title: Z to A</option>
                </select>
              </label>
            </div>

            {filteredContent.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center text-sm text-slate-500">
                {content.length === 0
                  ? "Your library is empty. Add content above to get started."
                  : "No saved content matches your search and filters."}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredContent.map((item) => (
                  <article
                    key={item._id}
                    className="dashboard-content-card group flex h-[360px] min-w-0 flex-col rounded-2xl border border-white/10 bg-[#0d1222] p-5 transition duration-200 hover:-translate-y-1 hover:border-violet-300/25 hover:shadow-xl hover:shadow-violet-950/10"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full border border-blue-300/10 bg-blue-400/[0.06] px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-blue-200">
                        <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7" />
                          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7" />
                        </svg>
                        Saved link
                      </span>
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        aria-label={`Edit ${item.title}`}
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-violet-300/20 hover:bg-violet-400/10 hover:text-violet-100"
                      >
                        Edit
                      </button>
                    </div>

                    <h3 className="mt-5 line-clamp-2 text-lg font-semibold leading-snug text-white">
                      {item.title}
                    </h3>

                    {item.link ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 block truncate text-sm text-slate-400 underline decoration-white/10 underline-offset-4 transition hover:text-violet-200"
                        title={item.link}
                      >
                        {item.link}
                      </a>
                    ) : (
                      <p className="mt-3 text-sm text-slate-600">No link attached</p>
                    )}

                    <div className="relative mt-5" data-tag-popover>
                      {item.tags.length > 0 ? (
                        <>
                          <div className="flex h-[60px] flex-wrap content-start gap-2 overflow-hidden pr-1">
                            {item.tags.map((tag) => (
                              <span
                                key={tag._id}
                                className="inline-flex max-w-full rounded-full border border-violet-300/10 bg-violet-400/[0.07] px-2.5 py-1 text-xs text-violet-200"
                              >
                                <span className="truncate">#{tag.title}</span>
                              </span>
                            ))}
                          </div>

                          {item.tags.length > 5 && (
                            <button
                              type="button"
                              onClick={() => toggleTagCard(item._id)}
                              aria-expanded={expandedTagCards.has(item._id)}
                              aria-label={`${expandedTagCards.has(item._id) ? "Collapse" : "Expand"} tags for ${item.title}`}
                              className="mt-1 flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-medium text-violet-300 transition hover:bg-violet-400/10"
                            >
                              {expandedTagCards.has(item._id) ? "Show fewer" : `+${item.tags.length - 5} more`}
                              <svg
                                aria-hidden="true"
                                className={`h-3.5 w-3.5 transition-transform ${expandedTagCards.has(item._id) ? "rotate-180" : ""}`}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="m6 15 6-6 6 6" />
                              </svg>
                            </button>
                          )}

                          {expandedTagCards.has(item._id) && (
                            <div className="dashboard-tag-dropdown absolute left-0 right-0 top-[68px] z-20 max-h-32 overflow-y-auto rounded-xl border border-violet-300/20 bg-[#111729] p-3 shadow-2xl shadow-black/40">
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                                  {item.tags.length} tags
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setExpandedTagCards(new Set())}
                                  aria-label={`Close all tags for ${item.title}`}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
                                >
                                  <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                    <path d="m18 6-12 12M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                              <div className="max-h-20 overflow-y-auto pr-1">
                                <div className="flex flex-wrap gap-2">
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag._id}
                                    className="inline-flex max-w-full rounded-full border border-violet-300/10 bg-violet-400/[0.09] px-2.5 py-1 text-xs text-violet-100"
                                  >
                                    <span className="truncate">#{tag.title}</span>
                                  </span>
                                ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex h-[60px] items-start">
                          <span className="text-xs text-slate-600">No tags</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-auto flex justify-end border-t border-white/5 pt-4">
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        aria-label={`Delete ${item.title}`}
                        className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-rose-400/10 hover:text-rose-200"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;