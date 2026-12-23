// Screenshot the site at a few scroll positions: node shoot.mjs <outDir> [width] [height]
import { chromium } from "file:///D:/Kapil/Instagram/AI%20Video%20Editor/Tools/lemo-opuscar/node_modules/playwright-core/index.mjs"
const [out, w = "1440", h = "900"] = process.argv.slice(2)
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" })
const page = await browser.newPage({ viewport: { width: +w, height: +h }, colorScheme: process.env.SCHEME || "dark" })
const errs = []
await page.addInitScript(() => { try { sessionStorage.setItem("rk-slate", "1") } catch {} })
page.on("console", (m) => m.type() === "error" && errs.push(m.text()))
page.on("pageerror", (e) => errs.push(String(e)))
await page.goto("http://localhost:3100/", { waitUntil: "networkidle", timeout: 120000 })
await page.waitForTimeout(1500)
const H = await page.evaluate(() => document.documentElement.scrollHeight)
const hero = await page.evaluate(() => document.getElementById("hero").offsetHeight - innerHeight)
const stops = [["hero0", 0], ["hero35", hero * 0.35], ["hero55", hero * 0.55], ["hero75", hero * 0.75], ["hero100", hero]]
for (const id of ["portfolio", "lab", "services", "about", "testimonials", "contact"]) {
  const y = await page.evaluate((i) => document.getElementById(i).getBoundingClientRect().top + scrollY, id)
  stops.push([id, y + 2])
}
stops.push(["lab-mid", (await page.evaluate(() => document.getElementById("lab").getBoundingClientRect().top + scrollY)) + +h * 1.2])
stops.push(["footer", H])
for (const [name, y] of stops) {
  await page.evaluate((y) => window.scrollTo(0, y), y)
  await page.waitForTimeout(1600)
  await page.screenshot({ path: `${out}/${process.env.SCHEME || "dark"}-${w}-${name}.jpg`, quality: 70, type: "jpeg" })
}
console.log("errors:", errs.slice(0, 10))
await browser.close()
