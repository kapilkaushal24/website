"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, Check, Copy, Pencil, Plus, Trash2, Upload, X } from "lucide-react"
import type { PortfolioContent, Project, Service, Stat, Testimonial, WorkItem, Social } from "@/lib/content/types"
import { ICONS, SOCIAL_ICONS, Icon } from "@/lib/content/icons"
import { cn } from "@/lib/utils"
import {
  ItemList,
  MediaField,
  SelectField,
  TagsField,
  TextArea,
  TextField,
  iconButton,
  inputClass,
  newId,
  smallButton,
  uploadFile,
  useMediaLibrary,
} from "./fields"

type Update<T> = (value: T) => void

const iconOptions = Object.keys(ICONS).map((k) => ({ value: k, label: k }))
const socialOptions = Object.keys(SOCIAL_ICONS).map((k) => ({ value: k, label: k }))

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-2xl font-black uppercase tracking-tight text-foreground">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2">{children}</div>
}

function videoSource(url: string) {
  if (!url) return "No video"
  if (url === "coming-soon") return "Coming soon"
  if (url.includes("instagram.com")) return "Instagram"
  if (url.includes("drive.google.com")) return "Google Drive"
  if (/youtu\.?be/.test(url)) return "YouTube"
  if (url.startsWith("/uploads/") || url.startsWith("/media/")) return "Uploaded video"
  return "Video link"
}

/* ---------------- Projects ---------------- */

export function ProjectsEditor({ content, onChange }: { content: PortfolioContent; onChange: Update<PortfolioContent> }) {
  const [filter, setFilter] = useState("All")
  const { projects, categories } = content
  const setProjects = (next: Project[]) => onChange({ ...content, projects: next })

  // Filtering shows a subset; edits map back onto the full list by id.
  const visible = filter === "All" ? projects : projects.filter((p) => p.category === filter)
  const setVisible = (nextVisible: Project[]) => {
    if (filter === "All") return setProjects(nextVisible)
    // Put the filtered items back into the slots they occupied, so other categories keep their order.
    const queue = [...nextVisible]
    const merged: Project[] = []
    for (const p of projects) {
      if (p.category !== filter) merged.push(p)
      else if (queue.length) merged.push(queue.shift()!)
    }
    setProjects([...merged, ...queue])
  }

  return (
    <Section
      title="Projects & videos"
      description="Each project is one clip in the Work section. Link a YouTube, Google Drive or Instagram URL, or upload a video file, and choose which category it belongs to."
    >
      <div className="flex flex-wrap gap-1 border-b border-white/10">
        {["All", ...categories].map((c) => {
          const count = c === "All" ? projects.length : projects.filter((p) => p.category === c).length
          return (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              aria-pressed={filter === c}
              className={cn("hud -mb-px cursor-pointer border-b-2 px-3 py-2.5 text-[0.62rem]", filter === c ? "border-accent text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
            >
              {c} <span className="text-accent">{count}</span>
            </button>
          )
        })}
      </div>

      <ItemList<Project>
        items={visible}
        onChange={setVisible}
        getKey={(p) => p.id}
        renderTitle={(p) => p.title || "Untitled project"}
        renderSubtitle={(p) => `${p.category || "No category"} · ${videoSource(p.videoUrl)}`}
        addLabel="Add project"
        emptyText="No projects in this category yet."
        createItem={() => ({
          id: newId(),
          title: "New project",
          category: filter !== "All" ? filter : categories[0] ?? "",
          description: "",
          thumbnail: "",
          videoUrl: "coming-soon",
          tags: [],
          client: "",
        })}
        renderEditor={(p, update) => (
          <>
            <Grid>
              <TextField label="Title" value={p.title} onChange={(title) => update({ title })} />
              <SelectField
                label="Category"
                value={p.category}
                onChange={(category) => update({ category })}
                options={categories.map((c) => ({ value: c, label: c }))}
                hint="Add new categories in the Categories tab."
              />
            </Grid>
            <div className="space-y-2">
              <MediaField
                label="Video"
                kind="video"
                accept="video/mp4,video/webm,video/quicktime"
                value={p.videoUrl === "coming-soon" ? "" : p.videoUrl}
                onChange={(videoUrl) => update({ videoUrl: videoUrl || "coming-soon" })}
                hint="Paste a YouTube, Google Drive (…/preview) or Instagram link, or upload an MP4/WebM. Leave empty to show “Coming soon”."
              />
              <p className="hud text-[0.6rem] text-muted-foreground">
                Source: <span className="text-[var(--vfx-cyan)]">{videoSource(p.videoUrl)}</span>
              </p>
            </div>
            <MediaField
              label="Thumbnail"
              value={p.thumbnail}
              onChange={(thumbnail) => update({ thumbnail })}
              hint="Optional for YouTube links: the YouTube thumbnail is used when this is empty."
            />
            <TextArea label="Description" value={p.description} onChange={(description) => update({ description })} />
            <Grid>
              <TagsField label="Tags" value={p.tags} onChange={(tags) => update({ tags })} />
              <TextField label="Client" value={p.client} onChange={(client) => update({ client })} />
            </Grid>
          </>
        )}
      />
    </Section>
  )
}

/* ---------------- Categories ---------------- */

export function CategoriesEditor({ content, onChange }: { content: PortfolioContent; onChange: Update<PortfolioContent> }) {
  const { categories, projects } = content
  const [newName, setNewName] = useState("")
  const [editing, setEditing] = useState<{ index: number; value: string } | null>(null)
  const [error, setError] = useState("")

  const add = () => {
    const name = newName.trim()
    if (!name) return
    if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) return setError("That category already exists.")
    onChange({ ...content, categories: [...categories, name] })
    setNewName("")
    setError("")
  }

  const rename = (index: number, value: string) => {
    const name = value.trim()
    const old = categories[index]
    if (!name || name === old) return setEditing(null)
    if (categories.some((c, i) => i !== index && c.toLowerCase() === name.toLowerCase())) return setError("That category already exists.")
    onChange({
      ...content,
      categories: categories.map((c, i) => (i === index ? name : c)),
      projects: projects.map((p) => (p.category === old ? { ...p, category: name } : p)),
    })
    setEditing(null)
    setError("")
  }

  const remove = (index: number) => {
    const name = categories[index]
    const used = projects.filter((p) => p.category === name).length
    if (used) return setError(`Move the ${used} project(s) out of “${name}” before deleting it.`)
    if (window.confirm(`Delete the “${name}” category?`)) onChange({ ...content, categories: categories.filter((_, i) => i !== index) })
  }

  const move = (from: number, to: number) => {
    if (to < 0 || to >= categories.length) return
    const next = [...categories]
    const [m] = next.splice(from, 1)
    next.splice(to, 0, m)
    onChange({ ...content, categories: next })
  }

  const assign = (id: string, category: string) =>
    onChange({ ...content, projects: projects.map((p) => (p.id === id ? { ...p, category } : p)) })

  const orphaned = projects.filter((p) => !categories.includes(p.category))

  return (
    <Section
      title="Categories"
      description="These are the filter tabs in the Work section, in this order. Renaming a category moves its projects with it. Use the menus to move a video to a different category."
    >
      <div className="flex gap-2">
        <input
          className={inputClass}
          placeholder="New category name, e.g. Wedding Films"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          aria-label="New category name"
        />
        <button type="button" onClick={add} className={cn(smallButton, "h-auto shrink-0 px-4")}>
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
      {error && <p className="text-sm text-red-400" role="alert">{error}</p>}

      <div className="space-y-3">
        {[...categories.map((c, i) => ({ name: c, index: i })), ...(orphaned.length ? [{ name: "", index: -1 }] : [])].map(({ name, index }) => {
          const list = index === -1 ? orphaned : projects.filter((p) => p.category === name)
          return (
            <div key={index === -1 ? "__none" : name} className="panel">
              <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
                {index === -1 ? (
                  <span className="flex-1 font-semibold text-amber-300">Not in any category</span>
                ) : editing?.index === index ? (
                  <>
                    <input
                      autoFocus
                      className={inputClass}
                      value={editing.value}
                      onChange={(e) => setEditing({ index, value: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") rename(index, editing.value)
                        if (e.key === "Escape") setEditing(null)
                      }}
                      aria-label="Category name"
                    />
                    <button type="button" className={iconButton} onClick={() => rename(index, editing.value)} aria-label="Save name">
                      <Check className="h-4 w-4" />
                    </button>
                    <button type="button" className={iconButton} onClick={() => setEditing(null)} aria-label="Cancel rename">
                      <X className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 font-semibold text-foreground">
                      {name} <span className="hud ml-2 text-[0.6rem] text-accent">{list.length} videos</span>
                    </span>
                    <button type="button" className={iconButton} onClick={() => setEditing({ index, value: name })} aria-label={`Rename ${name}`}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" className={iconButton} onClick={() => move(index, index - 1)} disabled={index === 0} aria-label="Move up">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" className={iconButton} onClick={() => move(index, index + 1)} disabled={index === categories.length - 1} aria-label="Move down">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button type="button" className={cn(iconButton, "hover:border-red-400 hover:text-red-400")} onClick={() => remove(index)} aria-label={`Delete ${name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
              {list.length > 0 ? (
                <ul className="divide-y divide-white/5">
                  {list.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 px-3 py-2">
                      <span className="min-w-0 flex-1 truncate text-sm text-foreground">{p.title}</span>
                      <span className="hud text-[0.58rem] text-muted-foreground">{videoSource(p.videoUrl)}</span>
                      <select
                        className={cn(inputClass, "w-auto cursor-pointer py-1.5 text-xs")}
                        value={categories.includes(p.category) ? p.category : ""}
                        onChange={(e) => assign(p.id, e.target.value)}
                        aria-label={`Category for ${p.title}`}
                      >
                        {!categories.includes(p.category) && <option value="">Choose…</option>}
                        {categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-3 text-xs text-muted-foreground">Empty. It stays hidden on the site until a video is added.</p>
              )}
            </div>
          )
        })}
      </div>
    </Section>
  )
}

/* ---------------- Hero ---------------- */

function StatsEditor({ stats, onChange, withIcon }: { stats: Stat[]; onChange: Update<Stat[]>; withIcon?: boolean }) {
  return (
    <ItemList<Stat>
      items={stats}
      onChange={onChange}
      getKey={(_, i) => String(i)}
      renderTitle={(s) => `${s.value} ${s.label}`}
      addLabel="Add stat"
      createItem={() => ({ value: "0", label: "New stat", ...(withIcon ? { icon: "Star" } : {}) })}
      renderEditor={(s, update) => (
        <Grid>
          <TextField label="Number" value={s.value} onChange={(value) => update({ value })} />
          <TextField label="Label" value={s.label} onChange={(label) => update({ label })} />
          {withIcon && <SelectField label="Icon" value={s.icon ?? ""} onChange={(icon) => update({ icon })} options={iconOptions} />}
        </Grid>
      )}
    />
  )
}

export function HeroEditor({ content, onChange }: { content: PortfolioContent; onChange: Update<PortfolioContent> }) {
  const hero = content.hero
  const set = (patch: Partial<typeof hero>) => onChange({ ...content, hero: { ...hero, ...patch } })
  return (
    <Section title="Hero" description="The first screen visitors see: headline, intro, stats and the frames that cycle in the monitor.">
      <TagsField label="Labels above the headline" value={hero.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
      <Grid>
        <TextField label="Headline line 1" value={hero.line1} onChange={(line1) => set({ line1 })} />
        <TextField label="Headline line 2 (outlined)" value={hero.line2} onChange={(line2) => set({ line2 })} />
        <TextField label="Headline line 3" value={hero.line3} onChange={(line3) => set({ line3 })} />
        <TextField label="Glitch word (pink)" value={hero.highlight} onChange={(highlight) => set({ highlight })} />
      </Grid>
      <TextArea label="Intro" value={hero.intro} onChange={(intro) => set({ intro })} rows={3} />
      <div>
        <h3 className="hud mb-2 text-muted-foreground">Stats</h3>
        <StatsEditor stats={hero.stats} onChange={(stats) => set({ stats })} />
      </div>
      <div>
        <h3 className="hud mb-2 text-muted-foreground">Showreel frames</h3>
        <ItemList
          items={hero.reel}
          onChange={(reel) => set({ reel })}
          getKey={(_, i) => String(i)}
          renderTitle={(f) => f.label || f.src || "Frame"}
          renderSubtitle={(f) => f.shot}
          addLabel="Add frame"
          createItem={() => ({ src: "", label: "NEW SHOT", shot: `SC_${String(Math.floor(Math.random() * 90) + 10).padStart(3, "0")}` })}
          renderEditor={(f, update) => (
            <>
              <MediaField label="Image" value={f.src} onChange={(src) => update({ src })} />
              <Grid>
                <TextField label="Caption" value={f.label} onChange={(label) => update({ label })} />
                <TextField label="Shot code" value={f.shot} onChange={(shot) => update({ shot })} />
              </Grid>
            </>
          )}
        />
      </div>
      <TagsField label="Scrolling tools strip" value={content.marquee} onChange={(marquee) => onChange({ ...content, marquee })} />
    </Section>
  )
}

/* ---------------- Services ---------------- */

export function ServicesEditor({ content, onChange }: { content: PortfolioContent; onChange: Update<PortfolioContent> }) {
  return (
    <Section title="Services" description="Rows in the render-queue Services section. Their titles also appear in the footer.">
      <ItemList<Service>
        items={content.services}
        onChange={(services) => onChange({ ...content, services })}
        getKey={(s) => s.id}
        renderTitle={(s) => (
          <span className="flex items-center gap-2">
            <Icon name={s.icon} className="h-4 w-4 text-[var(--vfx-cyan)]" /> {s.title}
          </span>
        )}
        renderSubtitle={(s) => s.price}
        addLabel="Add service"
        createItem={() => ({ id: newId(), icon: "Video", title: "New service", description: "", features: [], price: "From $" })}
        renderEditor={(s, update) => (
          <>
            <Grid>
              <TextField label="Title" value={s.title} onChange={(title) => update({ title })} />
              <TextField label="Price" value={s.price} onChange={(price) => update({ price })} />
              <SelectField label="Icon" value={s.icon} onChange={(icon) => update({ icon })} options={iconOptions} />
            </Grid>
            <TextArea label="Description" value={s.description} onChange={(description) => update({ description })} rows={3} />
            <TagsField label="Includes" value={s.features} onChange={(features) => update({ features })} />
          </>
        )}
      />
    </Section>
  )
}

/* ---------------- About ---------------- */

export function AboutEditor({ content, onChange }: { content: PortfolioContent; onChange: Update<PortfolioContent> }) {
  const about = content.about
  const set = (patch: Partial<typeof about>) => onChange({ ...content, about: { ...about, ...patch } })
  return (
    <Section title="About" description="Your portrait, story, toolkit and stats.">
      <MediaField label="Portrait" value={about.portrait} onChange={(portrait) => set({ portrait })} />
      <Grid>
        <TextField label="Name" value={about.name} onChange={(name) => set({ name })} />
        <TextField label="Subtitle" value={about.subtitle} onChange={(subtitle) => set({ subtitle })} />
        <TextField label="Heading" value={about.title} onChange={(title) => set({ title })} hint="The last word is shown in pink." />
      </Grid>
      <div className="space-y-3">
        <h3 className="hud text-muted-foreground">Story paragraphs</h3>
        {about.paragraphs.map((p, i) => (
          <div key={i} className="flex gap-2">
            <textarea
              className={cn(inputClass, "resize-y leading-6")}
              rows={3}
              value={p}
              aria-label={`Paragraph ${i + 1}`}
              onChange={(e) => set({ paragraphs: about.paragraphs.map((x, j) => (j === i ? e.target.value : x)) })}
            />
            <button type="button" className={cn(iconButton, "hover:border-red-400 hover:text-red-400")} onClick={() => set({ paragraphs: about.paragraphs.filter((_, j) => j !== i) })} aria-label={`Remove paragraph ${i + 1}`}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" className={smallButton} onClick={() => set({ paragraphs: [...about.paragraphs, ""] })}>
          <Plus className="h-3.5 w-3.5" /> Add paragraph
        </button>
      </div>
      <TagsField label="Toolkit & disciplines" value={about.skills} onChange={(skills) => set({ skills })} />
      <TextArea label="Quote" value={about.quote} onChange={(quote) => set({ quote })} rows={3} />
      <div>
        <h3 className="hud mb-2 text-muted-foreground">Stats under the portrait</h3>
        <StatsEditor stats={about.stats} onChange={(stats) => set({ stats })} withIcon />
      </div>
    </Section>
  )
}

/* ---------------- Work history ---------------- */

export function WorkEditor({ content, onChange }: { content: PortfolioContent; onChange: Update<PortfolioContent> }) {
  return (
    <Section title="Career timeline" description="Jobs shown under the Work section, top to bottom.">
      <ItemList<WorkItem>
        items={content.workHistory}
        onChange={(workHistory) => onChange({ ...content, workHistory })}
        getKey={(w) => w.id}
        renderTitle={(w) => w.role}
        renderSubtitle={(w) => `${w.company} · ${w.period}`}
        addLabel="Add job"
        createItem={() => ({ id: newId(), role: "New role", company: "", period: "", location: "", description: "" })}
        renderEditor={(w, update) => (
          <>
            <Grid>
              <TextField label="Role" value={w.role} onChange={(role) => update({ role })} />
              <TextField label="Company" value={w.company} onChange={(company) => update({ company })} />
              <TextField label="Period" value={w.period} onChange={(period) => update({ period })} placeholder="May 2025 – Present" />
              <TextField label="Location" value={w.location} onChange={(location) => update({ location })} />
            </Grid>
            <TextArea label="Description" value={w.description} onChange={(description) => update({ description })} rows={3} />
          </>
        )}
      />
    </Section>
  )
}

/* ---------------- Testimonials ---------------- */

export function TestimonialsEditor({ content, onChange }: { content: PortfolioContent; onChange: Update<PortfolioContent> }) {
  return (
    <Section title="Reviews" description="Client quotes in the Reviews section.">
      <ItemList<Testimonial>
        items={content.testimonials}
        onChange={(testimonials) => onChange({ ...content, testimonials })}
        getKey={(t) => t.id}
        renderTitle={(t) => t.name}
        renderSubtitle={(t) => `${"★".repeat(t.rating)} · ${t.company}`}
        addLabel="Add review"
        createItem={() => ({ id: newId(), name: "Client name", role: "", company: "", content: "", rating: 5, avatar: "" })}
        renderEditor={(t, update) => (
          <>
            <Grid>
              <TextField label="Name" value={t.name} onChange={(name) => update({ name })} />
              <TextField label="Role" value={t.role} onChange={(role) => update({ role })} />
              <TextField label="Company" value={t.company} onChange={(company) => update({ company })} />
              <SelectField
                label="Rating"
                value={String(t.rating)}
                onChange={(v) => update({ rating: Number(v) })}
                options={[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} star${n > 1 ? "s" : ""}` }))}
              />
            </Grid>
            <TextArea label="Quote" value={t.content} onChange={(c) => update({ content: c })} />
            <MediaField label="Photo" value={t.avatar} onChange={(avatar) => update({ avatar })} hint="Optional. Initials are shown when empty." />
          </>
        )}
      />
    </Section>
  )
}

/* ---------------- Contact ---------------- */

export function ContactEditor({ content, onChange }: { content: PortfolioContent; onChange: Update<PortfolioContent> }) {
  const contact = content.contact
  const set = (patch: Partial<typeof contact>) => onChange({ ...content, contact: { ...contact, ...patch } })
  return (
    <Section title="Contact & socials" description="Shown in the Contact section and the footer. The contact form still sends to the email set in your Netlify environment variables.">
      <Grid>
        <TextField label="Email" type="email" value={contact.email} onChange={(email) => set({ email })} />
        <TextField label="Phone" value={contact.phone} onChange={(phone) => set({ phone })} />
        <TextField label="Location" value={contact.location} onChange={(location) => set({ location })} />
        <TextField label="Response time" value={contact.responseTime} onChange={(responseTime) => set({ responseTime })} />
      </Grid>
      <div>
        <h3 className="hud mb-2 text-muted-foreground">Social links</h3>
        <ItemList<Social>
          items={contact.socials}
          onChange={(socials) => set({ socials })}
          getKey={(_, i) => String(i)}
          renderTitle={(s) => (
            <span className="flex items-center gap-2">
              <Icon name={s.platform} set={SOCIAL_ICONS} className="h-4 w-4 text-accent" /> {s.label}
            </span>
          )}
          renderSubtitle={(s) => s.href}
          addLabel="Add social link"
          createItem={() => ({ platform: "Instagram", label: "Instagram", href: "https://", username: "@" })}
          renderEditor={(s, update) => (
            <Grid>
              <SelectField label="Platform" value={s.platform} onChange={(platform) => update({ platform })} options={socialOptions} />
              <TextField label="Label" value={s.label} onChange={(label) => update({ label })} />
              <TextField label="Link" value={s.href} onChange={(href) => update({ href })} />
              <TextField label="Username" value={s.username} onChange={(username) => update({ username })} />
            </Grid>
          )}
        />
      </div>
    </Section>
  )
}

/* ---------------- Media library ---------------- */

export function MediaLibrary({ content }: { content: PortfolioContent }) {
  const { items, error, reload } = useMediaLibrary()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const used = JSON.stringify(content)

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    setMessage("")
    try {
      for (const file of Array.from(files)) await uploadFile(file)
      setMessage(`Uploaded ${files.length} file(s).`)
      await reload()
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Upload failed")
    } finally {
      setBusy(false)
    }
  }

  const remove = async (url: string) => {
    if (used.includes(`"${url}"`)) return setMessage("That file is still used on the site. Remove it from the content first.")
    if (!window.confirm(`Delete ${url}? This can’t be undone.`)) return
    const res = await fetch(`/admin/api/media?url=${encodeURIComponent(url)}`, { method: "DELETE" })
    const data = await res.json().catch(() => ({}))
    setMessage(res.ok ? "Deleted." : data.error || "Delete failed")
    reload()
  }

  return (
    <Section title="Media library" description="Images and videos you can use anywhere in the admin. On the live site, uploads are stored in Netlify Blobs (up to about 5 MB each; put long videos on YouTube or Drive). On your computer they go to public/uploads.">
      <label className={cn(smallButton, "h-12 w-full justify-center border-dashed text-[0.65rem]")}>
        <Upload className="h-4 w-4" /> {busy ? "Uploading…" : "Upload images or videos"}
        <input type="file" multiple accept="image/*,video/mp4,video/webm,video/quicktime" className="sr-only" onChange={(e) => onFiles(e.target.files)} disabled={busy} />
      </label>
      {message && <p className="text-sm text-muted-foreground" role="status">{message}</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}
      {items === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((m) => (
            <div key={m.url} className="panel p-2">
              <div className="aspect-video overflow-hidden bg-black">
                {m.kind === "image" ? <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <video src={m.url} muted controls className="h-full w-full object-cover" />}
              </div>
              <div className="mt-2 truncate text-xs text-foreground" title={m.name}>
                {m.name}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="hud text-[0.55rem] text-muted-foreground">
                  {m.source === "upload" ? "Upload" : "Site"}{m.size ? ` · ${(m.size / 1024 / 1024).toFixed(1)} MB` : ""}
                </span>
                <span className="flex gap-1">
                  <button type="button" className={cn(iconButton, "h-7 w-7")} onClick={() => navigator.clipboard?.writeText(m.url).then(() => setMessage(`Copied ${m.url}`))} aria-label={`Copy path of ${m.name}`}>
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {m.source === "upload" && (
                    <button type="button" className={cn(iconButton, "h-7 w-7 hover:border-red-400 hover:text-red-400")} onClick={() => remove(m.url)} aria-label={`Delete ${m.name}`}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Section>
  )
}
