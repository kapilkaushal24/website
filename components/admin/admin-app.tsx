"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  AlertTriangle, BriefcaseBusiness, Clapperboard, ExternalLink, FolderTree, Images, Loader2, LogOut, MessageSquareQuote,
  MonitorPlay, Save, Sparkles, UserRound, Contact as ContactIcon, KeyRound, Cloud, HardDrive,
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
    window.scrollTo({ top: 0 })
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

  return (
    <div className="min-h-screen bg-[#07070a] text-foreground">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07070a]/90 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-4 md:px-6">
          <span className="flex items-center gap-2 font-extrabold uppercase tracking-tight">
            <span className="rec-dot" aria-hidden="true" />
            <span>Ranveer<span className="text-accent">.vfx</span></span>
            <span className="hud ml-1 border border-white/15 px-2 py-1 text-[0.55rem] text-muted-foreground">Admin</span>
            <span
              className="hud ml-1 hidden items-center gap-1.5 text-[0.55rem] text-muted-foreground lg:inline-flex"
              title={storage === "netlify" ? "Saving to Netlify Blobs: changes go live right away" : "Saving to files in your website folder"}
            >
              {storage === "netlify" ? <Cloud className="h-3.5 w-3.5 text-[var(--vfx-cyan)]" aria-hidden="true" /> : <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />}
              {storage === "netlify" ? "Live · Netlify" : "Local files"} · {username}
            </span>
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="hud hidden text-[0.6rem] sm:inline" role="status" aria-live="polite">
              {status.kind === "saving" && <span className="text-muted-foreground">Saving…</span>}
              {status.kind === "ok" && <span className="text-emerald-400">{status.message}</span>}
              {status.kind === "error" && <span className="text-red-400">{status.message}</span>}
              {status.kind === "idle" && dirty && <span className="text-amber-300">Unsaved changes</span>}
            </span>
            <a href="/" target="_blank" rel="noopener noreferrer" className="hud hidden h-10 items-center gap-2 border border-white/15 px-3 text-[0.6rem] hover:border-accent hover:text-accent md:inline-flex">
              View site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={save}
              disabled={!writable || !dirty || status.kind === "saving"}
              className="hud inline-flex h-10 cursor-pointer items-center gap-2 bg-accent px-4 text-[0.62rem] font-bold text-accent-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {status.kind === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
            </button>
            <button type="button" onClick={logout} className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 hover:border-accent hover:text-accent" aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        {status.kind === "error" && <p className="border-t border-red-400/20 bg-red-950/40 px-4 py-2 text-sm text-red-300 sm:hidden">{status.message}</p>}
      </header>

      {!writable && (
        <div className="flex items-start gap-3 border-b border-amber-400/20 bg-amber-950/30 px-4 py-3 text-sm text-amber-200 md:px-6">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Read-only. This server can&apos;t save content. On Netlify, check that the site was deployed with the Netlify Blobs
            package; on your computer, check the website folder isn&apos;t read-only.
          </p>
        </div>
      )}

      <div className="flex flex-col md:flex-row">
        {/* Sidebar */}
        <nav aria-label="Admin sections" className="border-b border-white/10 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-60 md:shrink-0 md:border-b-0 md:border-r">
          <ul className="flex gap-1 overflow-x-auto p-2 md:flex-col md:p-3">
            {TABS.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => selectTab(t.id)}
                  aria-current={tab === t.id ? "page" : undefined}
                  className={cn(
                    "flex w-full shrink-0 cursor-pointer items-center gap-3 whitespace-nowrap px-3 py-2.5 text-left text-sm transition-colors",
                    tab === t.id ? "bg-accent/10 text-foreground shadow-[inset_2px_0_0_var(--accent)]" : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                  )}
                >
                  <t.icon className={cn("h-4 w-4", tab === t.id && "text-accent")} aria-hidden="true" />
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0 flex-1 px-4 py-8 md:px-10 md:py-10">
          <div className="mx-auto max-w-4xl">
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
        </main>
      </div>
    </div>
  )
}
