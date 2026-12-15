import { chromium } from "file:///D:/Kapil/Instagram/AI%20Video%20Editor/Tools/lemo-opuscar/node_modules/playwright-core/index.mjs"
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" })
async function run(label, css) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  await p.goto("http://localhost:3100/", { waitUntil: "networkidle" })
  if (css) await p.addStyleTag({ content: css })
  await p.mouse.move(700, 500); await p.waitForTimeout(2500)
  await p.evaluate(() => { window.__g = []; let t = performance.now(); const f = (n) => { window.__g.push(n - t); t = n; requestAnimationFrame(f) }; requestAnimationFrame(f) })
  for (let i = 0; i < 50; i++) { await p.mouse.wheel(0, 200); await p.waitForTimeout(30) }
  const g = await p.evaluate(() => { const a = window.__g.slice(2).sort((x, y) => x - y); return `n=${a.length} p50=${a[a.length >> 1].toFixed(0)} p90=${a[Math.floor(a.length * .9)].toFixed(0)} max=${a.at(-1).toFixed(0)}` })
  console.log(label.padEnd(16), g)
  await p.close()
}
await run("baseline")
await run("no grain", ".film-grain{display:none!important}")
await run("no blend", ".cursor-dot,.cursor-ring,nav{mix-blend-mode:normal!important}")
await run("no video", "#hero video{display:none!important}")
await b.close()
