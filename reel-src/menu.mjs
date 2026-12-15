import { chromium } from "file:///D:/Kapil/Instagram/AI%20Video%20Editor/Tools/lemo-opuscar/node_modules/playwright-core/index.mjs"
const out = process.argv[2]
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" })
for (const [w, h] of [[1065, 605], [1440, 900], [390, 844]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  await page.goto("http://localhost:3100/", { waitUntil: "networkidle", timeout: 120000 })
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `${out}/m-${w}-hero.jpg`, quality: 70, type: "jpeg" })
  await page.click("button[aria-controls=site-menu]")
  await page.waitForTimeout(1600)
  await page.screenshot({ path: `${out}/m-${w}-menu.jpg`, quality: 70, type: "jpeg" })
  await page.close()
}
await browser.close()
