"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  AlertTriangle, BriefcaseBusiness, Clapperboard, ExternalLink, FolderTree, Images, Loader2, LogOut, MessageSquareQuote,
  MonitorPlay, Save, Sparkles, UserRound, Contact as ContactIcon, KeyRound, Cloud, HardDrive, Check, X,
} from "lucide-react"
import type { PortfolioContent } from "@/lib/content/types"
import { cn } from "@/lib/utils"
import {
  AboutEditor, CategoriesEditor, ContactEditor, HeroEditor, MediaLibrary, ProjectsEditor, ServicesEditor, TestimonialsEditor, WorkEditor,
} from "./editors"
import { AccountSettings } from "./account"

const TABS = [
  { id: "projects", label: "Projects & videos", icon: Clapperboard },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "media", label: "Media library", icon: Images },
  { id: "hero", label: "Hero", icon: MonitorPlay },
  { id: "services", label: "Services", icon: Sparkles },
  { id: "about", label: "About", icon: UserRound },
  { id: "work", label: "Career timeline", icon: BriefcaseBusiness },
  { id: "reviews", label: "Reviews", icon: MessageSquareQuote },
  { id: "contact", label: "Contact & socials", icon: ContactIcon },
  { id: "account", label: "Account", icon: KeyRound },
] as const

type TabId = (typeof TABS)[number]["id"]

export function AdminApp({
  initialContent,
  writable,
  username: initialUsername,
  storage,
}: {
  initialContent: PortfolioContent
  writable: boolean
  username: string
  storage: "netlify" | "local"
}) {
  const [username, setUsername] = useState(initialUsername)
  const [content, setContent] = useState(initialContent)
  const [saved, setSaved] = useState(() => JSON.stringify(initialContent))
  const [tab, setTab] = useState<TabId>("projects")
  const [status, setStatus] = useState<{ kind: "idle" | "saving" | "ok" | "error"; message?: string }>({ kind: "idle" })

  const dirty = useMemo(() => JSON.stringify(content) !== saved, [content, saved])

  // Deep-link tabs via the URL hash, e.g. /admin#categories
  useEffect(() => {
    const fromHash = window.location.hash.slice(1) as TabId
    if (TABS.some((t) => t.id === fromHash)) setTab(fromHash)
  }, [])
  const selectTab = (id: TabId) => {
    setTab(id)
    history.replaceState(null, "", `#${id}`)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [dirty])

  const save = useCallback(async () => {
    if (!writable) return
    setStatus({ kind: "saving" })
    try {
      const res = await fetch("/admin/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 401) throw new Error("Your session expired. Copy any long text, then sign in again.")
      if (!res.ok) throw new Error(data.error || "Save failed")
      setContent(data.content)
      setSaved(JSON.stringify(data.content))
      setStatus({ kind: "ok", message: storage === "netlify" ? "Saved and published." : "Saved. Refresh the site to see it." })
    } catch (e) {
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "Save failed" })
    }
  }, [content, writable])

  // Ctrl/Cmd + S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        if (dirty) save()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [dirty, save])

  useEffect(() => {
    if (dirty && status.kind === "ok") setStatus({ kind: "idle" })
  }, [dirty, status.kind])

  const logout = async () => {
    if (dirty && !window.confirm("You have unsaved changes. Sign out anyway?")) return
    await fetch("/admin/api/logout", { method: "POST" })
    window.location.href = "/admin/login"
  }

  const editorProps = { content, onChange: setContent }

  // sliding highlight behind the active tab
  const navRef = useRef<HTMLUListElement>(null)
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const measure = () => {
      const ul = navRef.current
      const el = ul?.querySelector<HTMLElement>(`[data-tab="${tab}"]`)
      if (!ul || !el) return
      const u = ul.getBoundingClientRect(), r = el.getBoundingClientRect()
      setPill({ x: r.left - u.left + ul.scrollLeft, y: r.top - u.top + ul.scrollTop, w: r.width, h: r.height })
      if (ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" })
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [tab])

  // the save status shows as a toast that fades itself out after a success
  useEffect(() => {
    if (status.kind !== "ok") return
    const t = window.setTimeout(() => setStatus((s) => (s.kind === "ok" ? { kind: "idle" } : s)), 3200)
    return () => window.clearTimeout(t)
  }, [status.kind])
  const toast =
    status.kind === "saving" ? { tone: "muted", text: "Saving…" }
    : status.kind === "ok" ? { tone: "ok", text: status.message ?? "Saved." }
    : status.kind === "error" ? { tone: "error", text: status.message ?? "Save failed" }
    : null
  const current = TABS.find((t) => t.id === tab)!

  return (
    <div className="admin min-h-screen text-foreground">
      <div className="admin-glow" aria-hidden="true" />
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--a-line)] bg-[color-mix(in_srgb,var(--a-bg)_78%,transparent)] backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-4 md:px-6">
          <a href="/admin" className="flex items-center gap-2.5">
            <span className="rec-dot" aria-hidden="true" />
            <span className="text-[1.05rem] font-semibold tracking-tight">Ranveer<span className="font-serif italic font-normal text-accent">.vfx</span></span>
            <span className="ml-1 hidden rounded-full border border-[var(--a-line-strong)] px-2.5 py-0.5 text-[0.62rem] font-medium uppercase tracking-[0.16em] text-muted-foreground sm:inline">Studio</span>
          </a>
          <span
            className="ml-2 hidden items-center gap-1.5 rounded-full bg-[var(--a-field)] px-3 py-1 text-[0.7rem] text-muted-foreground lg:inline-flex"
            title={storage === "netlify" ? "Saving to Netlify Blobs: changes go live right away" : "Saving to files in your website folder"}
          >
            {storage === "netlify" ? <Cloud className="h-3.5 w-3.5 text-[var(--a-teal)]" aria-hidden="true" /> : <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />}
            {storage === "netlify" ? "Live on Netlify" : "Local files"} · {username}
          </span>
          <div className="ml-auto flex items-center gap-2">
            {dirty && status.kind === "idle" && (
              <span className="admin-fade hidden items-center gap-2 text-xs text-amber-200/90 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" aria-hidden="true" /> Unsaved changes
              </span>
            )}
            <a href="/" target="_blank" rel="noopener noreferrer" className="admin-btn hidden md:inline-flex">
              View site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={save}
              disabled={!writable || !dirty || status.kind === "saving"}
              className="admin-btn admin-btn-solid"
              title="Save (Ctrl+S)"
            >
              {status.kind === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
            </button>
            <button type="button" onClick={logout} className="admin-btn admin-btn-icon" aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {!writable && (
        <div className="mx-4 mt-4 flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-950/30 px-4 py-3 text-sm text-amber-200 md:mx-6">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Read-only. This server can&apos;t save content. On Netlify, check that the site was deployed with the Netlify Blobs
            package; on your computer, check the website folder isn&apos;t read-only.
          </p>
        </div>
      )}

      <div className="relative flex flex-col md:flex-row">
        {/* Sidebar */}
        <nav aria-label="Admin sections" className="border-b border-[var(--a-line)] md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:border-b-0 md:border-r">
          <p className="hidden px-6 pb-2 pt-6 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-muted-foreground/70 md:block">Content</p>
          <ul ref={navRef} className="relative flex gap-1 overflow-x-auto p-2 md:flex-col md:px-3 md:py-1">
            {pill && (
              <span
                className="admin-pill pointer-events-none absolute left-0 top-0 rounded-xl"
                style={{ transform: `translate3d(${pill.x}px, ${pill.y}px, 0)`, width: pill.w, height: pill.h }}
                aria-hidden="true"
              />
            )}
            {TABS.map((t) => (
              <li key={t.id} className="relative">
                <button
                  type="button"
                  data-tab={t.id}
                  onClick={() => selectTab(t.id)}
                  aria-current={tab === t.id ? "page" : undefined}
                  className={cn(
                    "relative flex w-full shrink-0 cursor-pointer items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-sm transition-colors duration-300",
                    tab === t.id ? "text-foreground" : "text-muted-foreground hover:bg-[var(--a-field)] hover:text-foreground",
                  )}
                >
                  <t.icon className={cn("h-4 w-4 transition-colors duration-300", tab === t.id && "text-accent")} aria-hidden="true" />
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0 flex-1 px-4 py-8 md:px-10 md:py-12">
          <div className="mx-auto max-w-4xl">
            <p className="mb-2 flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground/80">
              <current.icon className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> Studio / {current.label}
            </p>
            <div key={tab} className="admin-enter">
              {tab === "projects" && <ProjectsEditor {...editorProps} />}
              {tab === "categories" && <CategoriesEditor {...editorProps} />}
              {tab === "media" && <MediaLibrary content={content} />}
              {tab === "hero" && <HeroEditor {...editorProps} />}
              {tab === "services" && <ServicesEditor {...editorProps} />}
              {tab === "about" && <AboutEditor {...editorProps} />}
              {tab === "work" && <WorkEditor {...editorProps} />}
              {tab === "reviews" && <TestimonialsEditor {...editorProps} />}
              {tab === "contact" && <ContactEditor {...editorProps} />}
              {tab === "account" && <AccountSettings username={username} onUsernameChange={setUsername} />}
            </div>
          </div>
        </main>
      </div>

      {/* save toast */}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2" role="status" aria-live="polite">
        {toast && (
          <div
            key={toast.text}
            className={cn(
              "admin-toast pointer-events-auto flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm shadow-[0_20px_50px_-15px_rgb(0_0_0/0.7)] backdrop-blur-xl",
              toast.tone === "ok" && "border-[var(--a-teal)]/40 bg-[color-mix(in_srgb,var(--a-panel)_90%,transparent)] text-foreground",
              toast.tone === "error" && "border-red-400/40 bg-red-950/80 text-red-200",
              toast.tone === "muted" && "border-[var(--a-line)] bg-[color-mix(in_srgb,var(--a-panel)_90%,transparent)] text-muted-foreground",
            )}
          >
            {toast.tone === "ok" && <Check className="h-4 w-4 text-[var(--a-teal)]" aria-hidden="true" />}
            {toast.tone === "error" && <AlertTriangle className="h-4 w-4" aria-hidden="true" />}
            {toast.tone === "muted" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {toast.text}
            {toast.tone === "error" && (
              <button type="button" onClick={() => setStatus({ kind: "idle" })} className="ml-1 cursor-pointer opacity-70 hover:opacity-100" aria-label="Dismiss">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
