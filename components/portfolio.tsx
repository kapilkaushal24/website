"use client"

import { useEffect, useRef, useState } from "react"
import { Play, ExternalLink, X, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Project, WorkItem } from "@/lib/content/types"

function getYouTubeVideoId(url: string) {
  if (!url) return ""

  try {
    const parsedUrl = new URL(url)
    const hostname = parsedUrl.hostname.replace(/^www\./, "")

    if (hostname === "youtu.be") {
      return parsedUrl.pathname.split("/").filter(Boolean)[0] || ""
    }

    if (hostname === "youtube.com" || hostname === "m.youtube.com") {
      const videoId = parsedUrl.searchParams.get("v")
      if (videoId) return videoId

      const pathSegments = parsedUrl.pathname.split("/").filter(Boolean)
      if (pathSegments[0] === "shorts" || pathSegments[0] === "embed") {
        return pathSegments[1] || ""
      }
    }
  } catch {
    // Fall back to regex parsing for non-standard URLs.
  }

  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)
  return match?.[1] || ""
}

export function getSource(url: string) {
  if (url === "coming-soon") return "In post"
  if (url.includes("instagram.com")) return "Instagram"
  if (url.includes("drive.google.com")) return "Drive"
  if (getYouTubeVideoId(url)) return "YouTube"
  return "Video"
}

export function getThumbnail(project: Project) {
  if (project.thumbnail) return project.thumbnail
  const videoId = getYouTubeVideoId(project.videoUrl)
  return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : "/placeholder.svg"
}

export function ProjectPlayer({ project }: { project: Project }) {
  let videoUrl = project.videoUrl

  if (videoUrl === "coming-soon") {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-3">
        <img src={getThumbnail(project)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 blur-sm" />
        <span className="hud relative flex items-center gap-2 text-accent"><span className="rec-dot" aria-hidden="true" /> Rendering</span>
        <p className="relative text-4xl font-black uppercase tracking-tight text-white">Coming soon</p>
      </div>
    )
  }

  if (videoUrl.includes("instagram.com")) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-5">
        <img src={getThumbnail(project)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <p className="relative text-2xl font-black uppercase text-white">Watch it on Instagram</p>
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative inline-flex items-center gap-2 bg-accent px-6 py-3 text-sm font-bold uppercase tracking-wider text-accent-foreground"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open reel
        </a>
      </div>
    )
  }

  if (videoUrl.includes("drive.google.com/file")) {
    return (
      <div className="relative h-full w-full">
        <iframe src={videoUrl} title={project.title} allow="autoplay; encrypted-media" allowFullScreen className="h-full w-full" style={{ border: "none" }} />
        <div className="absolute right-0 top-0 z-50 h-20 w-20 bg-black" aria-hidden="true" />
      </div>
    )
  }

  const youtubeVideoId = getYouTubeVideoId(videoUrl)
  if (youtubeVideoId) videoUrl = `https://www.youtube.com/embed/${youtubeVideoId}`

  if (videoUrl.includes("youtube.com/embed") || videoUrl.includes("vimeo.com")) {
    return (
      <iframe
        src={videoUrl}
        title={project.title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="h-full w-full"
      />
    )
  }

  return (
    <video src={videoUrl} controls controlsList="nodownload" className="h-full w-full bg-black" style={{ objectFit: "contain" }}>
      Your browser does not support the video tag.
    </video>
  )
}

export function Portfolio({
  projects,
  categories: categoryList,
  workHistory,
}: {
  projects: Project[]
  categories: string[]
  workHistory: WorkItem[]
}) {
  const categories = ["All", ...categoryList.filter((c) => projects.some((p) => p.category === c))]
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)

  const filteredProjects =
    selectedCategory === "All" ? projects : projects.filter((project) => project.category === selectedCategory)

  const openProject = (project: Project, trigger: HTMLElement) => {
    lastTrigger.current = trigger
    setSelectedProject(project)
  }

  const closeProject = () => {
    setSelectedProject(null)
    lastTrigger.current?.focus()
  }

  useEffect(() => {
    if (!selectedProject) return
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeProject()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [selectedProject])

  return (
    <section id="portfolio" className="relative py-24 md:py-32">
      <div className="site-container">
        {/* Section Header */}
        <div className="mb-12 flex flex-col justify-between gap-8 md:mb-16 lg:flex-row lg:items-end">
          <div>
            <div className="section-kicker mb-5">Bin 01 / Selected work</div>
            <h2 className="section-title text-foreground">
              Frames that <span className="text-accent">hit</span>
              <br />
              <span className="text-outline">different.</span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-muted-foreground">
            YouTube edits, brand films, music videos and VFX breakdowns. Pick a clip to play it in the viewer.
          </p>
        </div>

        {/* Category Filter */}
        <div role="group" aria-label="Filter projects by category" className="mb-10 flex gap-1 overflow-x-auto border-b border-white/10 pb-px">
          {categories.map((category) => {
            const count = category === "All" ? projects.length : projects.filter((p) => p.category === category).length
            const isActive = selectedCategory === category
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isActive}
                className={cn(
                  "hud -mb-px flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-4 py-3 transition-colors duration-200",
                  isActive ? "border-accent text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {category}
                <span className={cn("text-[0.6rem]", isActive ? "text-accent" : "text-muted-foreground/60")}>{String(count).padStart(2, "0")}</span>
              </button>
            )
          })}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => {
            const thumbnailSrc = getThumbnail(project)
            const isComingSoon = project.videoUrl === "coming-soon"
            return (
              <button
                key={project.id}
                type="button"
                onClick={(e) => openProject(project, e.currentTarget)}
                className="clip-card group animate-fade-in-up cursor-pointer text-left focus-visible:outline-offset-8"
                style={{ animationDelay: `${index * 70}ms` }}
                aria-label={`Play ${project.title}`}
              >
                <div className="clip-thumb viewfinder relative aspect-video overflow-hidden border border-white/10 bg-black transition-colors duration-300 group-hover:border-accent/70">
                  <img src={thumbnailSrc} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <img src={thumbnailSrc} alt="" aria-hidden="true" loading="lazy" className="rgb-split absolute inset-0 h-full w-full translate-x-[4px] object-cover mix-blend-screen [filter:sepia(1)_saturate(6)_hue-rotate(300deg)]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />
                  <span className="vf-corner tl" /><span className="vf-corner br" />

                  <div className="hud absolute left-4 top-4 z-[3] flex items-center gap-2 text-[0.6rem] text-white">
                    CLIP {String(projects.indexOf(project) + 1).padStart(2, "0")}
                  </div>
                  <div className={cn("hud absolute right-4 top-4 z-[3] px-2 py-1 text-[0.58rem]", isComingSoon ? "bg-white/10 text-white/80 backdrop-blur" : "bg-accent text-accent-foreground")}>
                    {getSource(project.videoUrl)}
                  </div>

                  <div className="absolute inset-0 z-[3] flex items-center justify-center">
                    <span className="flex h-14 w-14 scale-75 items-center justify-center rounded-full bg-accent text-accent-foreground opacity-0 shadow-[0_0_40px_rgb(255_46_99/60%)] transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
                      <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Scrub bar */}
                  <div className="absolute inset-x-0 bottom-0 z-[3] h-[3px] bg-white/10">
                    <div className="scrub h-full bg-accent" />
                  </div>
                </div>

                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="hud mb-2 text-[0.6rem] text-accent">{project.category}</div>
                    <h3 className="text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-accent">{project.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{project.description}</p>
                  </div>
                  <ArrowUpRight className="mt-6 h-5 w-5 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                </div>
              </button>
            )
          })}
        </div>

        {/* Work History as an edit timeline */}
        <div className="mt-28 md:mt-36">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="section-kicker mb-5">Bin 02 / Career timeline</div>
              <h3 className="section-title text-foreground">
                The <span className="text-outline">edit</span> so far
              </h3>
            </div>
            <p className="hud text-muted-foreground">{workHistory.length} sequences</p>
          </div>

          <ol className="relative border-l border-white/10 md:ml-[11rem]">
            {workHistory.map((item, i) => (
              <li key={item.id} className="group relative pb-12 pl-8 last:pb-0 md:pl-12">
                <span className="absolute -left-[7px] top-1.5 h-3.5 w-3.5 rotate-45 border-2 border-accent bg-background transition-colors group-hover:bg-accent" aria-hidden="true" />
                <div className="hud mb-3 text-[0.62rem] text-accent md:absolute md:-left-[11rem] md:top-1 md:mb-0 md:w-[9.5rem] md:text-right">
                  {item.period}
                </div>
                <div className="panel p-6 transition-colors duration-300 group-hover:border-accent/40 md:p-7">
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-xl font-extrabold uppercase tracking-tight text-foreground">{item.role}</h4>
                    <span className="hud text-[0.6rem] text-muted-foreground">SEQ_{String(i + 1).padStart(2, "0")} · {item.location}</span>
                  </div>
                  <p className="mb-3 font-semibold text-[var(--vfx-cyan)]">{item.company}</p>
                  <p className="text-sm leading-6 text-muted-foreground">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Project Modal / Viewer */}
      {selectedProject && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6" onClick={closeProject}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            className="panel max-h-[92vh] w-full max-w-5xl overflow-y-auto shadow-[0_40px_140px_-20px_rgb(255_46_99/30%)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3">
              <div className="hud flex items-center gap-2 text-[0.62rem] text-muted-foreground">
                <span className="rec-dot" aria-hidden="true" /> Viewer · {selectedProject.category}
              </div>
              <button
                ref={closeRef}
                onClick={closeProject}
                className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 text-foreground transition-colors hover:border-accent hover:text-accent"
                aria-label="Close viewer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="video-player-container aspect-video bg-black">
              <ProjectPlayer project={selectedProject} />
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-[1fr_auto] md:p-8">
              <div>
                <h3 id="project-dialog-title" className="mb-3 text-2xl font-black uppercase tracking-tight text-foreground md:text-3xl">
                  {selectedProject.title}
                </h3>
                <p className="max-w-2xl leading-7 text-muted-foreground">{selectedProject.description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {selectedProject.tags.map((tag) => (
                    <span key={tag} className="hud border border-white/10 px-2.5 py-1.5 text-[0.6rem] text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              {selectedProject.client && (
                <div className="hud text-[0.62rem] text-muted-foreground md:text-right">
                  Client
                  <div className="mt-1 text-sm normal-case tracking-normal text-foreground">{selectedProject.client}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
