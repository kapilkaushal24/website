"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, ChevronDown, ImageIcon, Loader2, Plus, Trash2, Upload, X } from "lucide-react"
import { cn } from "@/lib/utils"

export const inputClass =
  "w-full rounded-xl border border-[var(--a-line)] bg-[var(--a-field)] px-3.5 py-2.5 text-sm text-foreground transition-[border-color,box-shadow,background-color] duration-300 placeholder:text-muted-foreground/60 hover:border-[var(--a-line-strong)] focus:border-accent focus:bg-[var(--a-field-focus)] focus:shadow-[0_0_0_4px_rgb(255_106_61/0.12)] focus:outline-none focus-visible:outline-none"

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="hud block text-[0.62rem] text-muted-foreground">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground/80">{hint}</p>}
    </div>
  )
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = "text",
}: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  placeholder?: string
  type?: string
}) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <input id={id} type={type} className={inputClass} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  rows?: number
  hint?: string
}) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <textarea id={id} rows={rows} className={cn(inputClass, "resize-y leading-6")} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  hint?: string
}) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="relative">
        <select id={id} className={cn(inputClass, "cursor-pointer appearance-none pr-9")} value={value} onChange={(e) => onChange(e.target.value)}>
          {!options.some((o) => o.value === value) && <option value={value}>{value || "Choose…"}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      </div>
    </Field>
  )
}

/** A list of short strings edited as removable chips plus an "add" input (Enter or comma adds). */
export function TagsField({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  const id = useId()
  const [draft, setDraft] = useState("")
  const add = () => {
    const parts = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !value.includes(s))
    if (parts.length) onChange([...value, ...parts])
    setDraft("")
  }
  return (
    <Field label={label} hint={hint ?? "Press Enter or comma to add."} htmlFor={id}>
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--a-line)] bg-[var(--a-field)] p-2 transition-colors focus-within:border-accent">
        {value.map((tag, i) => (
          <span key={`${tag}-${i}`} className="flex items-center gap-1 bg-white/[0.06] py-1 pl-2.5 pr-1 text-xs text-foreground">
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="flex h-6 w-6 cursor-pointer items-center justify-center text-muted-foreground hover:text-accent"
              aria-label={`Remove ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
          value={draft}
          placeholder="Add…"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault()
              add()
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1))
            }
          }}
          onBlur={add}
        />
      </div>
    </Field>
  )
}

export type MediaItem = { url: string; name: string; size: number; kind: "image" | "video"; source: "upload" | "site" }

export async function uploadFile(file: File): Promise<string> {
  const form = new FormData()
  form.append("file", file)
  const res = await fetch("/admin/api/upload", { method: "POST", body: form })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || "Upload failed")
  return data.url as string
}

/** Image or video path: paste a URL, upload a file, or pick from the media library. */
export function MediaField({
  label,
  value,
  onChange,
  hint,
  accept = "image/*",
  kind = "image",
}: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  accept?: string
  kind?: "image" | "video"
}) {
  const id = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [picking, setPicking] = useState(false)

  const onFile = async (file?: File) => {
    if (!file) return
    setBusy(true)
    setError("")
    try {
      onChange(await uploadFile(file))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed")
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  const isVideoFile = /\.(mp4|webm|mov)$/i.test(value)
  const youtubeId = kind === "video" ? value.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)?.[1] : undefined

  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="flex gap-3">
        <div className="flex h-[4.5rem] w-28 shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-black">
          {youtubeId ? (
            <img src={`https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`} alt="" className="h-full w-full object-cover" />
          ) : value && kind === "image" && !isVideoFile ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : value && isVideoFile ? (
            <video src={value} className="h-full w-full object-cover" muted />
          ) : (
            <ImageIcon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input id={id} className={inputClass} value={value} placeholder="/uploads/… or https://…" onChange={(e) => onChange(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={smallButton}>
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload
            </button>
            <button type="button" onClick={() => setPicking(true)} className={smallButton}>
              <ImageIcon className="h-3.5 w-3.5" /> Library
            </button>
            {value && (
              <button type="button" onClick={() => onChange("")} className={smallButton}>
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept={accept} className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
      </div>
      {picking && (
        <MediaPicker
          kind={kind}
          onClose={() => setPicking(false)}
          onPick={(url) => {
            onChange(url)
            setPicking(false)
          }}
        />
      )}
    </Field>
  )
}

export const smallButton =
  "hud inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-[0.6rem] text-foreground transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"

export function useMediaLibrary() {
  const [items, setItems] = useState<MediaItem[] | null>(null)
  const [error, setError] = useState("")
  const reload = async () => {
    try {
      const res = await fetch("/admin/api/media", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Could not load media")
      setItems(data.media)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load media")
      setItems([])
    }
  }
  useEffect(() => {
    reload()
  }, [])
  return { items, error, reload }
}

function MediaPicker({ onPick, onClose, kind }: { onPick: (url: string) => void; onClose: () => void; kind: "image" | "video" }) {
  const { items, error } = useMediaLibrary()
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])
  const shown = items?.filter((m) => m.kind === kind) ?? []

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Media library" className="panel flex max-h-[85vh] w-full max-w-4xl flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <span className="hud text-muted-foreground">Media library · {kind}s</span>
          <button ref={closeRef} type="button" onClick={onClose} className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 hover:border-accent hover:text-accent" aria-label="Close library">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">
          {items === null && <p className="text-sm text-muted-foreground">Loading…</p>}
          {error && <p className="text-sm text-red-400">{error}</p>}
          {items && !shown.length && <p className="text-sm text-muted-foreground">No {kind}s yet. Upload one from the field instead.</p>}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {shown.map((m) => (
              <button key={m.url} type="button" onClick={() => onPick(m.url)} className="group cursor-pointer text-left">
                <div className="aspect-video overflow-hidden border border-white/10 bg-black group-hover:border-accent">
                  {m.kind === "image" ? <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <video src={m.url} muted className="h-full w-full object-cover" />}
                </div>
                <div className="mt-1 truncate text-xs text-muted-foreground group-hover:text-foreground">{m.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Generic editable list: collapsible rows with reorder and delete. */
export function ItemList<T>({
  items,
  onChange,
  getKey,
  renderTitle,
  renderSubtitle,
  renderEditor,
  createItem,
  addLabel,
  emptyText,
}: {
  items: T[]
  onChange: (items: T[]) => void
  getKey: (item: T, index: number) => string
  renderTitle: (item: T) => ReactNode
  renderSubtitle?: (item: T) => ReactNode
  renderEditor: (item: T, update: (patch: Partial<T>) => void) => ReactNode
  createItem: () => T
  addLabel: string
  emptyText?: string
}) {
  const [openKey, setOpenKey] = useState<string | null>(null)

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return
    const next = [...items]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    onChange(next)
  }

  return (
    <div className="space-y-2">
      {!items.length && emptyText && <p className="border border-dashed border-white/10 p-6 text-center text-sm text-muted-foreground">{emptyText}</p>}
      {items.map((item, index) => {
        const key = getKey(item, index)
        const isOpen = openKey === key
        return (
          <div key={key} className={cn("panel", isOpen && "border-accent/40")}>
            <div className="flex items-center gap-2 px-3 py-2">
              <button
                type="button"
                onClick={() => setOpenKey(isOpen ? null : key)}
                aria-expanded={isOpen}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1 text-left"
              >
                <span className="hud w-7 shrink-0 text-[0.6rem] text-accent">{String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-foreground">{renderTitle(item)}</span>
                  {renderSubtitle && <span className="block truncate text-xs text-muted-foreground">{renderSubtitle(item)}</span>}
                </span>
                <ChevronDown className={cn("ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => move(index, index - 1)} disabled={index === 0} className={iconButton} aria-label="Move up">
                <ArrowUp className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => move(index, index + 1)} disabled={index === items.length - 1} className={iconButton} aria-label="Move down">
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Remove this item? You can undo by not saving (reload the page).")) onChange(items.filter((_, i) => i !== index))
                }}
                className={cn(iconButton, "hover:border-red-400 hover:text-red-400")}
                aria-label="Remove"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {isOpen && (
              <div className="space-y-4 border-t border-white/10 p-4">
                {renderEditor(item, (patch) => onChange(items.map((it, i) => (i === index ? { ...it, ...patch } : it))))}
              </div>
            )}
          </div>
        )
      })}
      <button
        type="button"
        onClick={() => {
          const item = createItem()
          onChange([...items, item])
          setOpenKey(getKey(item, items.length))
        }}
        className="hud flex h-12 w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-white/15 text-muted-foreground transition-colors hover:border-accent hover:text-accent"
      >
        <Plus className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  )
}

export const iconButton =
  "flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-white/10 text-muted-foreground transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-30"

export function newId() {
  return Math.random().toString(36).slice(2, 10)
}
