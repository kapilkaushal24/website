"use client"

import type React from "react"
import { useState } from "react"
import { ArrowUpRight, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { PortfolioContent } from "@/lib/content/types"

const PROJECT_TYPES = ["YouTube Content", "Social Media", "Corporate Video", "Wedding/Events", "Documentary", "Commercial", "Music Video", "Other"]
const EMPTY = { name: "", email: "", projectType: "", budget: "", timeline: "", message: "" }
const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

function Field({ label, id, required, children }: { label: string; id: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="group relative border-b border-[var(--line)] pb-3 pt-6 transition-colors focus-within:border-[var(--bone)]">
      <label htmlFor={id} className="eyebrow block">{label}{required && <span className="text-[var(--accent)]"> *</span>}</label>
      {children}
    </div>
  )
}

const inputCls = "mt-2 w-full bg-transparent text-xl tracking-tight text-[var(--bone)] outline-none placeholder:text-[var(--bone)]/25 md:text-2xl"

/** The brief form: same fields and endpoint as before (Netlify function sendEmail), set as an editorial sheet. */
export function PremiumContact({ contact }: { contact: PortfolioContent["contact"] }) {
  const [form, setForm] = useState(EMPTY)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  const valid = !!(form.name.trim() && isEmail(form.email) && form.projectType && form.message.trim())

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.projectType || !form.message.trim()) return setError("Please fill in all required fields.")
    if (!isEmail(form.email)) return setError("Please enter a valid email address.")
    setSending(true)
    setError("")
    try {
      const res = await fetch("/.netlify/functions/sendEmail", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
      const result = await res.json()
      if (result.success) {
        setSent(true)
        setForm(EMPTY)
      } else setError(result.message || "Failed to send message. Please try again.")
    } catch {
      setError("Failed to send message. Please try again or contact directly via email.")
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="contact" className="relative bg-[var(--ink)] py-28 md:py-40">
      <div className="wrap">
        <div className="eyebrow mb-10 flex items-center gap-4">
          <span className="text-[var(--accent)]">(07)</span> Contact
          <span className="h-px flex-1 bg-[var(--line)]" />
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" /> Booking new projects</span>
        </div>

        <div className="grid gap-16 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
          <div data-reveal>
            <h2 className="display-sm">
              <span className="mask"><span>Got footage?</span></span>
              <span className="mask"><span className="serif-i" style={{ transitionDelay: "90ms" }}>Let&apos;s cut it.</span></span>
            </h2>
            <p className="fade-up mt-8 max-w-sm text-base leading-7 text-[var(--muted-foreground)]">
              Tell me about the footage, the feel and the deadline. I reply to every brief {contact.responseTime ? contact.responseTime.toLowerCase() : "within 24 hours"}.
            </p>
            <dl className="fade-up mt-12 space-y-5 border-t border-[var(--line)] pt-8">
              {contact.email && (
                <div><dt className="eyebrow">Email</dt><dd><a href={`mailto:${contact.email}`} className="text-xl tracking-tight underline decoration-[var(--line)] underline-offset-[6px] transition-colors hover:decoration-[var(--accent)]">{contact.email}</a></dd></div>
              )}
              {contact.phone && (
                <div><dt className="eyebrow">Phone</dt><dd><a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} className="text-xl tracking-tight">{contact.phone}</a></dd></div>
              )}
              {contact.location && <div><dt className="eyebrow">Based in</dt><dd className="text-xl tracking-tight">{contact.location}</dd></div>}
            </dl>
          </div>

          {sent ? (
            <div className="flex flex-col items-start justify-center border-t border-[var(--line)] pt-10" role="status">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bone)] text-[var(--ink)]"><Check className="h-6 w-6" /></span>
              <p className="serif mt-8 text-5xl leading-tight">Brief received.</p>
              <p className="mt-4 max-w-md text-[var(--muted-foreground)]">Thank you. I&apos;ll get back to you within 24 hours to talk through the project.</p>
              <button onClick={() => setSent(false)} className="pill mt-10">Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="grid gap-x-8 md:grid-cols-2">
                <Field label="Your name" id="name" required>
                  <input id="name" name="name" value={form.name} onChange={set} autoComplete="name" placeholder="Full name" required className={inputCls} />
                </Field>
                <Field label="Email" id="email" required>
                  <input id="email" name="email" type="email" value={form.email} onChange={set} autoComplete="email" placeholder="you@studio.com" required className={inputCls} />
                </Field>
              </div>

              <fieldset className="border-b border-[var(--line)] pb-6 pt-6">
                <legend className="eyebrow float-left mb-4 w-full">Project type<span className="text-[var(--accent)]"> *</span></legend>
                <div className="clear-both flex flex-wrap gap-2">
                  {PROJECT_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={form.projectType === t}
                      onClick={() => setForm((f) => ({ ...f, projectType: t }))}
                      className={cn(
                        "h-10 cursor-pointer rounded-full border px-4 text-sm transition-colors duration-300",
                        form.projectType === t ? "border-[var(--bone)] bg-[var(--bone)] text-[var(--ink)]" : "border-[var(--line)] text-[var(--bone)]/70 hover:border-[var(--line-strong)]",
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-x-8 md:grid-cols-2">
                <Field label="Budget" id="budget">
                  <input id="budget" name="budget" value={form.budget} onChange={set} placeholder="e.g. $500–1000" className={inputCls} />
                </Field>
                <Field label="Timeline" id="timeline">
                  <input id="timeline" name="timeline" value={form.timeline} onChange={set} placeholder="e.g. 2 weeks" className={inputCls} />
                </Field>
              </div>
              <Field label="The project" id="message" required>
                <textarea id="message" name="message" value={form.message} onChange={set} rows={4} placeholder="Footage, goals, references…" required className={cn(inputCls, "resize-none")} />
              </Field>

              {error && <p className="mt-6 text-sm text-red-400" role="alert">{error}</p>}

              <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
                <p className="text-sm text-[var(--muted-foreground)]">{valid ? "Ready when you are." : "Name, email, project type and a few lines about it."}</p>
                <button type="submit" data-magnetic disabled={sending || !valid} className={cn("pill pill-solid", (!valid || sending) && "cursor-not-allowed opacity-40")}>
                  {sending ? "Sending…" : "Send the brief"} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
