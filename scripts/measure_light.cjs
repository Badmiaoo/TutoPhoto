#!/usr/bin/env node
// Light measures of the photos of a built site, to run before and after a change of the scene's light (issue #316).
//
// Usage:
//   node scripts/measure_light.cjs <built site> <result.json> [--series a,b] [--times 2,8,15.5] [--captures <dir>]
// Series: depart, mes06, mes07, exp09, exp10, exp11, exp12, boi03, mes08, mvt12, exp01, step (all by default). The
// series "step" (1/100 s and 1/50 s) is taken at 15.5 s only.
// Prerequisites: Playwright and its Chromium, installed outside the repository, as for scripts/test_app.cjs.
//
// Method, as scripts/compare_builds.cjs: 1280 × 800, density 1, performance.now frozen (the scene clock only moves when
// the script sets it, and the 5 s cap never cuts a photo), Math.random seeded before each shot. Each shot starts from
// the default settings on a tripod, at a chosen scene time, with its own focus point touched; viewfinder noise and depth
// of field are off (neither changes the photo). Two runs on one build give the same JSON file.
// Each shot records: the settings and the values its fiche quotes (measured by others, under other conditions), the
// exact number of clipped pixels on the #review-highlights layer (checked against a count on the photo itself), the
// share the screen writes, the whole bulletin, the balance indicator before the shot, and the mean linear luminance of
// the photo, 0.2126 R + 0.7152 G + 0.0722 B with each channel (byte / 255) ^ 2.2.
//
// Limits: desktop profile only, software rendering.

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".hdr": "application/octet-stream", ".txt": "text/plain", ".md": "text/markdown" };

function serve(dir) {
  const base = path.resolve(dir) + path.sep;
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    // Resolved under the folder, then refused if outside it: the form CodeQL reads (js/path-injection).
    const requested = path.resolve(base, "." + path.sep + url, url.endsWith("/") ? "index.html" : "");
    if (!requested.startsWith(base)) return res.writeHead(403).end();
    const served =
      fs.existsSync(requested) && fs.statSync(requested).isDirectory() ? path.join(requested, "index.html") : requested;
    if (!fs.existsSync(served)) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": TYPES[path.extname(served)] ?? "application/octet-stream" });
    fs.createReadStream(served).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

// Dial positions, in thirds of a stop from the default settings (f/8, 1/100 s, ISO 100).
const APERTURE = { "f/4": -6, "f/5.6": -3, "f/8": 0, "f/11": 3, "f/16": 6, "f/22": 9 };
const SHUTTER = { "2 s": -23, "1/25 s": -6, "1/50 s": -3, "1/80 s": -1, "1/100 s": 0, "1/1600 s": 12 };
const ISO = { 100: 0, 200: 3, 1600: 12 };
const FOCALS = [18, 24, 28, 35, 50, 70, 85, 105, 135, 200];
const TIMES = [2, 8, 15.5];

// Focus points, in fractions of the frame.
const CENTRE = [0.5, 0.5];
// Leaf ground at the bottom: about 3.9 m at 18 mm (EXP-09, EXP-10), about 4.3 m (EXP-12).
const GROUND_EXP10 = [0.5, 0.92];
const GROUND_EXP12 = [0.5, 0.88];
// Dark ground between Dennis and Sophia, about 8.4 m at 50 mm (EXP-01).
const GROUND_EXP01 = [0.45, 0.935];

/** M: manual; settings not given are the defaults. */
const manual = (settings = {}) => ({ mode: "M", autoIso: false, aperture: "f/8", shutter: "1/100 s", iso: 100, focal: 50, compensation: 0, ...settings });
/** Av: the camera chooses the shutter speed. ISO auto stays on unless the fiche unticks it. */
const av = (compensation, settings = {}) => ({ mode: "Av", autoIso: false, aperture: "f/8", shutter: null, iso: 100, focal: 50, compensation, ...settings });
const shot = (id, settings, quoted = {}, focus = CENTRE) => ({ id, settings, quoted, focus });
const ev = (thirds) => `${thirds > 0 ? "+" : thirds < 0 ? "-" : ""}${(Math.abs(thirds) / 3).toFixed(2)}EV`;

/** MES-07, upward part: rewritten exercise, thirds up to the first blinking highlight. */
const mes07 = (thirds, quoted) => shot(ev(thirds), av(thirds, { autoIso: true }), quoted);

const SERIES = {
  depart: {
    fiche: "plan (issue #316): default settings",
    shots: [
      ...[18, 28, 35, 50, 85].map((focal) =>
        shot(`${focal}mm`, manual({ focal }), focal === 18 ? { clipped: "0,2 % (plan)" } : focal === 50 ? { clipped: "1,5 % at 15.5 s (plan)" } : {}),
      ),
      shot("50mm-1/80", manual({ shutter: "1/80 s" })),
    ],
  },
  // MES-06 and MES-07 say "Av at f/8" and nothing of ISO: ISO auto stays on, its default.
  mes06: {
    fiche: "MES-06",
    shots: [
      shot(ev(0), av(0, { autoIso: true }), { exposure: "−0,2 IL", clipped: "1,5 to 1,8 %" }),
      shot(ev(-6), av(-6, { autoIso: true }), { exposure: "−2,2 IL", clipped: "none" }),
      shot(ev(6), av(6, { autoIso: true }), { exposure: "+1,8 IL", clipped: "7,6 to 8,9 %" }),
    ],
  },
  mes07: {
    fiche: "MES-07",
    shots: [
      mes07(0, { exposure: "−0,2 IL", clipped: "1,5 to 1,8 %" }),
      mes07(-1),
      mes07(-2),
      mes07(-3, { clipped: "less than 0,1 % at -1 EV" }),
      mes07(-4),
      mes07(-5),
      mes07(-6, { clipped: "none at -2 EV" }),
      ...[1, 2, 3, 4, 5, 6].map((thirds) => mes07(thirds)),
    ],
    // Goes on up while nothing has clipped.
    extend: { up: (thirds) => mes07(thirds), from: 7, to: 15 },
  },
  exp09: {
    fiche: "EXP-09",
    shots: [
      [0, { shutter: "1/100 s", clipped: "0,2 %", snr: "155:1" }],
      [3, { shutter: "1/50 s", clipped: "2,9 %" }],
      [6, { shutter: "1/25 s", clipped: "12,0 %" }],
      [9, { shutter: "1/13 s", clipped: "49,9 %" }],
      [-6, { shutter: "1/400 s", clipped: "none", snr: "77:1" }],
      [-9, { shutter: "1/800 s", clipped: "none", snr: "54:1" }],
    ].map(([thirds, quoted]) => shot(ev(thirds), av(thirds, { focal: 18 }), quoted, GROUND_EXP10)),
  },
  exp10: {
    fiche: "EXP-10",
    shots: [
      [-3, { shutter: "1/200 s", exposure: "−1,2 IL", clipped: "less than 0,1 %", snr: "109:1", focusDistance: "3,9 m" }],
      [0, { shutter: "1/100 s", exposure: "−0,2 IL", clipped: "0,2 %", snr: "155:1", dogTrail: "4,6 px" }],
      [3, { shutter: "1/50 s", exposure: "+0,8 IL", clipped: "2,8 % (2,9 %)", snr: "219:1", dogTrail: "9,2 px" }],
    ].map(([thirds, quoted]) => shot(ev(thirds), av(thirds, { focal: 18 }), quoted, GROUND_EXP10)),
  },
  exp11: {
    fiche: "EXP-11",
    shots: [
      ["f/22", "−3,2 IL", "none"],
      ["f/16", "−2,2 IL", "none"],
      ["f/11", "−1,2 IL", "less than 0,1 %"],
      ["f/8", "−0,2 IL", "1,5 to 1,8 %"],
      ["f/5.6", "+0,8 IL", "3,9 to 4,7 %"],
      ["f/4", "+1,8 IL", "7,3 to 8,8 %"],
    ].map(([aperture, exposure, clipped]) => shot(aperture, manual({ aperture }), { exposure, clipped })),
  },
  exp12: {
    fiche: "EXP-12",
    shots: [
      ...[
        [0, { shutter: "1/100 s", clipped: "0,3 %", snr: "94:1", focusDistance: "4,3 m", walkerTrail: "1,2 px" }],
        [1, { shutter: "1/80 s", clipped: "0,7 %", snr: "106:1" }],
        [2, { shutter: "1/60 s", clipped: "1,9 %", snr: "119:1" }],
        [3, { shutter: "1/50 s", clipped: "2,8 %", snr: "134:1", walkerTrail: "2,4 px" }],
      ].map(([thirds, quoted]) => shot(ev(thirds), av(thirds, { focal: 18 }), quoted, GROUND_EXP12)),
      shot("M-ISO200", manual({ focal: 18, iso: 200 }), { meter: "+0,8 IL", clipped: "2,8 %", snr: "95:1" }, GROUND_EXP12),
    ],
  },
  boi03: {
    fiche: "BOI-03",
    shots: [
      shot("1/100", manual(), { meter: "−0,2 IL" }),
      shot("1/25", manual({ shutter: "1/25 s" }), { meter: "+1,8 IL", exposure: "+1,8 IL", clipped: "8,1 %" }),
    ],
  },
  // The exercise is for a real camera; these are the three views of the part "Simulateur".
  mes08: {
    fiche: "MES-08",
    shots: [
      shot(ev(0), av(0), { shutter: "1/100 s", exposure: "−0,2 IL" }),
      shot(ev(-3), av(-3), { shutter: "1/200 s", exposure: "−1,2 IL" }),
      shot(ev(3), av(3), { shutter: "1/50 s", exposure: "+0,8 IL", clipped: "some" }),
    ],
  },
  mvt12: {
    fiche: "MVT-12",
    shots: [shot("f/22-2s", manual({ aperture: "f/22", shutter: "2 s" }), { meter: "+4,5 IL", noise: "hautes lumières écrêtées au point visé" })],
  },
  exp01: {
    fiche: "EXP-01",
    shots: [
      shot("ISO100-1/100", manual(), { meter: "−0,2 IL", snr: "97:1 (balance indicator)", focusDistance: "8,4 m" }, GROUND_EXP01),
      shot("ISO1600-1/100", manual({ iso: 1600 }), { meter: "+3,8 IL", snr: "96:1 (balance indicator)" }, GROUND_EXP01),
      shot("ISO1600-1/1600", manual({ iso: 1600, shutter: "1/1600 s" }), { meter: "−0,2 IL", snr: "24:1 (balance indicator)" }, GROUND_EXP01),
    ],
  },
  step: {
    fiche: "test step of issue #316",
    times: [15.5],
    shots: [shot("1/100", manual()), shot("1/50", manual({ shutter: "1/50 s" }))],
  },
};

/** Changes to the default settings, as indices of the settings store (app/src/camera/settings.ts). */
function changes(initial, s) {
  return {
    tripod: true,
    previewNoise: false,
    previewDepthOfField: false,
    reviewDisplay: "highlights",
    exposureMode: s.mode === "Av" ? "A" : "M",
    autoIso: s.autoIso,
    compensation: s.compensation,
    aperture: initial.aperture + APERTURE[s.aperture],
    shutter: initial.shutter + (s.shutter === null ? 0 : SHUTTER[s.shutter]),
    iso: initial.iso + ISO[s.iso],
    focalIndex: FOCALS.indexOf(s.focal),
  };
}

const plain = (text) => text.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();

/** Trail lines follow the order in which the models arrived (scripts/compare_builds.cjs, arrivalOrder): sorted. */
function sortTrails(lines) {
  const out = [...lines];
  const trail = /: traînée de /;
  for (let i = 0; i < out.length; i++) {
    let j = i;
    while (j < out.length && trail.test(out[j])) j++;
    if (j > i) {
      out.splice(i, j - i, ...out.slice(i, j).sort());
      i = j;
    }
  }
  return out;
}

async function main(root, out, options) {
  const { chromium } = require("playwright");
  const server = await serve(root);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await context.addInitScript(() => {
    performance.now = () => 1000;
    let state = 1;
    window.__seed = (n) => {
      state = n >>> 0;
    };
    // Seeded draws (mulberry32).
    Math.random = () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let x = state;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  });
  const page = await context.newPage();
  page.setDefaultTimeout(600000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(`page: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  const results = [];
  let complete = false;
  const write = () => fs.writeFileSync(out, JSON.stringify({ errors, complete, shots: results }, null, 1));
  const frames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const balance = () =>
    page.evaluate(() => ({
      meter: document.getElementById("meter-value").textContent,
      dof: document.getElementById("balance-dof").textContent,
      motion: document.getElementById("balance-motion").textContent,
      noise: document.getElementById("balance-noise").textContent,
    }));
  // The indicator refreshes every 0.3 s of real time: read once it has stayed the same for 1.2 s.
  const settledBalance = async () => {
    let last = JSON.stringify(await balance());
    for (let same = 0, k = 0; same < 3; k++) {
      if (k > 100) throw new Error("balance indicator never settled");
      await page.waitForTimeout(400);
      const now = JSON.stringify(await balance());
      same = now === last ? same + 1 : 0;
      last = now;
    }
    return JSON.parse(last);
  };

  const take = async (name, series, definition, time, initial) => {
    const settings = changes(initial, definition.settings);
    await page.evaluate(
      ({ time, settings }) => {
        window.__tutophotoRoutine.sceneTime(time);
        window.__tutophotoRoutine.shakeSeed(null);
        // Through AF-C and back: releases the AF-S lock of the previous shot (issue #356).
        window.__tutophotoRoutine.reset({ ...settings, focusMode: "continuous" });
        window.__tutophotoRoutine.reset(settings);
      },
      { time, settings },
    );
    await frames();
    const box = await page.locator("#frame").boundingBox();
    await page.mouse.click(box.x + box.width * definition.focus[0], box.y + box.height * definition.focus[1]);
    await page.waitForFunction(() => /verrouillée/.test(document.body.innerText));
    const indicator = await settledBalance();
    await page.evaluate(() => window.__seed(12345));
    await page.click("#shutter-button");
    await page.waitForFunction(
      () =>
        !document.getElementById("review").hidden &&
        document.getElementById("progress").hidden &&
        document.getElementById("review-image").complete &&
        document.getElementById("review-image").naturalWidth > 0 &&
        !document.getElementById("review-bulletin").hidden,
    );
    const read = await page.evaluate(async (capture) => {
      const image = document.getElementById("review-image");
      await image.decode();
      const width = image.naturalWidth;
      const height = image.naturalHeight;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const g = canvas.getContext("2d");
      g.drawImage(image, 0, 0);
      const data = g.getImageData(0, 0, width, height).data;
      const linear = Array.from({ length: 256 }, (_, v) => (v / 255) ** 2.2);
      let clipped = 0;
      let crushed = 0;
      let luminance = 0;
      const box = [width, height, 0, 0];
      for (let p = 0; p < width * height; p++) {
        const [r, gr, b] = [data[4 * p], data[4 * p + 1], data[4 * p + 2]];
        if (r === 255 || gr === 255 || b === 255) {
          clipped++;
          const x = p % width;
          const y = Math.floor(p / width);
          box[0] = Math.min(box[0], x);
          box[1] = Math.min(box[1], y);
          box[2] = Math.max(box[2], x);
          box[3] = Math.max(box[3], y);
        }
        if (r === 0 || gr === 0 || b === 0) crushed++;
        luminance += 0.2126 * linear[r] + 0.7152 * linear[gr] + 0.0722 * linear[b];
      }
      // The layer is only drawn when the photo has a clipped pixel; hidden, it may keep an older drawing.
      const layer = document.getElementById("review-highlights");
      let overlay = 0;
      if (!layer.hidden) {
        const marks = layer.getContext("2d").getImageData(0, 0, layer.width, layer.height).data;
        for (let i = 3; i < marks.length; i += 4) if (marks[i] === 255) overlay++;
      }
      const bytes = new Uint8Array(await (await fetch(image.src)).arrayBuffer());
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const result = {
        size: [width, height],
        clippedPixels: overlay,
        clippedPixelsOnPhoto: clipped,
        clippedPercent: Number(((100 * overlay) / (width * height)).toFixed(4)),
        clippedBox: clipped ? [box[0] / width, box[1] / height, box[2] / width, box[3] / height].map((v) => Number(v.toFixed(3))) : null,
        crushedPixels: crushed,
        meanLinearLuminance: Number((luminance / (width * height)).toFixed(6)),
        clippingText: document.getElementById("review-clipping").textContent,
        caption: document.getElementById("review-caption").textContent,
        bulletin: [...document.querySelectorAll("#review-bulletin li")].map((li) => li.textContent),
        photo: Array.from(new Uint8Array(digest).slice(0, 8), (v) => v.toString(16).padStart(2, "0")).join(""),
      };
      if (capture) {
        result.jpeg = canvas.toDataURL("image/jpeg", 0.9);
        if (clipped) {
          // The same photo with the clipped pixels painted magenta.
          const marked = g.getImageData(0, 0, width, height);
          for (let i = 0; i < marked.data.length; i += 4) {
            if (marked.data[i] === 255 || marked.data[i + 1] === 255 || marked.data[i + 2] === 255) {
              marked.data[i] = 255;
              marked.data[i + 1] = 0;
              marked.data[i + 2] = 255;
            }
          }
          g.putImageData(marked, 0, 0);
          result.marked = canvas.toDataURL("image/jpeg", 0.9);
        }
      }
      return result;
    }, Boolean(options.captures));
    const file = `${name}_${definition.id}_t${time}`.replace(/[^A-Za-z0-9+._-]/g, "-");
    for (const [key, suffix] of [
      ["jpeg", ""],
      ["marked", "_clipped"],
    ]) {
      if (read[key]) fs.writeFileSync(path.join(options.captures, `${file}${suffix}.jpg`), Buffer.from(read[key].split(",")[1], "base64"));
      delete read[key];
    }
    await page.click("#review-back");
    await page.waitForFunction(() => document.getElementById("review").hidden);

    // Fail on a shot that was not taken at the settings asked for.
    const caption = plain(read.caption);
    const asked = definition.settings;
    const missing = [
      `${asked.mode} ·`,
      asked.aperture,
      asked.shutter,
      asked.autoIso ? null : `ISO ${asked.iso}`,
      `${asked.focal} mm`,
    ].filter((part) => part !== null && !caption.includes(part));
    if (missing.length) throw new Error(`${file}: caption "${caption}" lacks ${missing.join(", ")}`);
    if (read.clippedPixels !== read.clippedPixelsOnPhoto) {
      throw new Error(`${file}: ${read.clippedPixels} pixels on the highlights layer, ${read.clippedPixelsOnPhoto} on the photo`);
    }
    const lines = sortTrails(read.bulletin.map(plain));
    const record = {
      series: name,
      shot: definition.id,
      time,
      fiche: series.fiche,
      settings: definition.settings,
      focusPoint: definition.focus,
      quoted: definition.quoted,
      ...read,
      caption,
      clippingText: plain(read.clippingText),
      exposure: /Exposition ?: (\S+ IL)/.exec(lines.join("\n"))?.[1] ?? null,
      noiseLine: lines.find((line) => line.startsWith("Bruit au point visé")) ?? null,
      bulletin: lines,
      indicator: Object.fromEntries(Object.entries(indicator).map(([key, value]) => [key, plain(value)])),
    };
    results.push(record);
    write();
    console.log(
      `${name} ${definition.id} t=${time}: ${record.clippedPixels} px (${record.clippedPercent} %), ${record.exposure}, luminance ${record.meanLinearLuminance} | ${caption} | ${record.noiseLine} | ${record.indicator.noise}`,
    );
    return record;
  };

  try {
    await page.goto(`http://127.0.0.1:${server.address().port}/simulateur/?routine`);
    await page.waitForFunction(() => document.getElementById("status").hidden && typeof window.__tutophotoRoutine === "object");
    const initial = await page.evaluate(() => window.__tutophotoRoutine.initial());
    for (const name of options.series) {
      const series = SERIES[name];
      for (const time of series.times ?? options.times) {
        let clipped = false;
        for (const definition of series.shots) {
          const record = await take(name, series, definition, time, initial);
          if (definition.settings.compensation > 0 && record.clippedPixels > 0) clipped = true;
        }
        const extend = series.extend;
        for (let thirds = extend?.from; extend && !clipped && thirds <= extend.to; thirds++) {
          clipped = (await take(name, series, extend.up(thirds), time, initial)).clippedPixels > 0;
        }
      }
    }
    complete = true;
  } catch (e) {
    errors.push(`script: ${e && e.stack ? e.stack : String(e)}`);
  }
  write();
  console.log(`${results.length} shots, ${complete ? "complete" : "INCOMPLETE"}, errors: ${JSON.stringify(errors)}`);
  await browser.close();
  server.close();
  return complete && errors.length === 0;
}

const args = process.argv.slice(2);
const options = { series: Object.keys(SERIES), times: TIMES, captures: null };
const positional = [];
let usage = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--series") options.series = String(args[++i]).split(",");
  else if (args[i] === "--times") options.times = String(args[++i]).split(",").map(Number);
  else if (args[i] === "--captures") options.captures = args[++i];
  else if (args[i].startsWith("--")) usage = true;
  else positional.push(args[i]);
}
const unknown = options.series.filter((name) => !Object.hasOwn(SERIES, name));
if (usage || positional.length !== 2 || unknown.length || options.times.some((t) => !Number.isFinite(t))) {
  if (unknown.length) console.error(`unknown series: ${unknown.join(", ")}`);
  console.error("Usage: node scripts/measure_light.cjs <built site> <result.json> [--series a,b] [--times 2,8,15.5] [--captures <dir>]");
  console.error(`Series: ${Object.keys(SERIES).join(", ")}`);
  process.exit(2);
}
if (!fs.existsSync(path.join(positional[0], "simulateur", "index.html"))) {
  console.error(`no built site in ${positional[0]}: build it first (cd app && npm run build)`);
  process.exit(2);
}
if (options.captures) fs.mkdirSync(options.captures, { recursive: true });
main(path.resolve(positional[0]), positional[1], options).then((ok) => process.exit(ok ? 0 : 1));
