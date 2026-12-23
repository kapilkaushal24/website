import { chromium } from "file:///D:/Kapil/Instagram/AI%20Video%20Editor/Tools/lemo-opuscar/node_modules/playwright-core/index.mjs"
const out = process.argv[2]
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const errs = []; p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()))
await p.goto("http://localhost:3100/", { waitUntil: "domcontentloaded" })
for (const [n, t] of [["a", 500], ["b", 900], ["c", 700], ["d", 1200]]) { await p.waitForTimeout(t); await p.screenshot({ path: `${out}/slate-${n}.jpg`, quality: 70, type: "jpeg" }) }
// smooth wheel: scroll a bit and measure that scrollY eases
await p.mouse.move(700, 450)
await p.mouse.wheel(0, 600)
const ys = []
for (let i = 0; i < 8; i++) { await p.waitForTimeout(60); ys.push(await p.evaluate(() => Math.round(scrollY))) }
console.log("wheel 600 -> scrollY over time:", ys.join(" "))
const hero = await p.evaluate(() => document.getElementById("hero").offsetHeight)
await p.evaluate((h) => scrollTo(0, h + 300), hero); await p.waitForTimeout(1200)
await p.screenshot({ path: `${out}/tl-intro.jpg`, quality: 70, type: "jpeg" })
const lab = await p.evaluate(() => document.getElementById("lab").offsetTop)
await p.evaluate((y) => scrollTo(0, y - 450), lab); await p.waitForTimeout(900)
await p.screenshot({ path: `${out}/leak-lab.jpg`, quality: 70, type: "jpeg" })
// click timeline clip "Services"
await p.click("button[aria-label='Go to Services']"); await p.waitForTimeout(1800)
console.log("after timeline click, at services:", await p.evaluate(() => Math.round(document.getElementById("services").getBoundingClientRect().top)))
await p.screenshot({ path: `${out}/tl-services.jpg`, quality: 70, type: "jpeg" })
console.log("errors:", errs.slice(0, 8))
await b.close()
