// Render determinista del recorrido guiado: Chromium con GPU captura cada cuadro y ffmpeg arma el MP4.
//   node render.mjs --shots 2,12,30,40,55   → PNG de prueba en shots/ (segundos del recorrido)
//   node render.mjs                         → out/atp_sintasa.mp4 (1920×1080, 30 fps)
import { chromium } from "playwright-core";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.dirname(new URL(import.meta.url).pathname);
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
  fs.readFile(p, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(data);
  });
}).listen(0);
const port = server.address().port;

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const browser = await chromium.launch({ args: ["--use-angle=vulkan", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on("console", (m) => m.type() === "error" && console.error("[page]", m.text()));
page.on("pageerror", (e) => console.error("[page]", e.message));
await page.goto(`http://localhost:${port}/index.html?video`);
await page.waitForFunction("window.ready === true", null, { timeout: 60000 });
const FPS = 30;
const total = await page.evaluate("window.TOTAL_FRAMES");

if (arg("--shots")) {
  fs.mkdirSync(path.join(root, "shots"), { recursive: true });
  for (const s of arg("--shots").split(",").map(Number).sort((a, b) => a - b)) {
    await page.evaluate((n) => window.renderFrame(n), Math.round(s * FPS));
    await page.screenshot({ path: path.join(root, "shots", `t${String(s).padStart(2, "0")}.png`) });
    console.log("shot", s, "s");
  }
} else {
  const frames = path.join(root, "frames");
  fs.rmSync(frames, { recursive: true, force: true }); fs.mkdirSync(frames);
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    await page.evaluate((n) => window.renderFrame(n), f);
    await page.screenshot({ path: path.join(frames, String(f).padStart(5, "0") + ".jpg"), type: "jpeg", quality: 92 });
    if (f % 150 === 0) console.log(`cuadro ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  fs.mkdirSync(path.join(root, "out"), { recursive: true });
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(frames, "%05d.jpg"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", path.join(root, "out/atp_sintasa.mp4")], { stdio: "inherit" });
  fs.rmSync(frames, { recursive: true, force: true });
  console.log("listo: out/atp_sintasa.mp4");
}
await browser.close(); server.close();
