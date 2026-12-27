#!/usr/bin/env node
// Comparaison de deux constructions du site (version 0.4.21, Sujet 52 du plan de corrections) : vérifier qu'un
// changement du code ne change ni les textes, ni l'état des champs, ni les pixels du viseur, ni les photos.
//
// Usage :
//   node scripts/compare_builds.cjs releve <dossier du site construit> <relevé.json>
//   node scripts/compare_builds.cjs ecarts <relevé A.json> <relevé B.json>
// « releve » sert le dossier (app/dist, ou celui d'une autre construction), joue un parcours fixe du simulateur et écrit
// ses relevés ; « ecarts » compare deux relevés et dit ce qui diffère. Pour comparer une branche à main : construire
// main dans une copie à part (git worktree add <dossier> <commit>, puis cd <dossier>/app && npm ci && npm run build),
// relever les deux constructions, chacune deux fois (une construction doit rendre les mêmes relevés à chaque passage,
// sinon ce que l'on compare tient au hasard ou à l'horloge), et comparer.
// Prérequis : Playwright et son Chromium, installés hors du dépôt, comme pour la routine (scripts/test_app.cjs).
//
// Méthode (versions 0.3.87 et 0.3.88) : fenêtre de
// 1280 × 800, densité 1 ; horloge figée (performance.now constant : personnages immobiles, photo jamais coupée par le
// plafond de 5 s) ; Math.random à graine fixe, remise avant chaque déclenchement ; tampon de dessin conservé pour lire
// le viseur. Le parcours (55 relevés depuis la version 0.4.22, 45 avant) : chargement, aperçu du bruit coupé (le bruit
// tire de nouvelles valeurs à chaque image : les pixels ne se comparent que sans lui), les quatre molettes, les modes
// A, S et M avec la correction, l'ISO auto, son plafond et sa vitesse minimale, la fenêtre du boîtier (les trois
// boîtiers jusqu'à la version 1.0.124 ; un seul depuis), l'aperçu coupé en
// entier puis effet par effet, les cinq grilles, neuf réglages de mise au point, les cinq modes de déclenchement, un
// toucher du viseur, la loupe à ses crans, un toucher sous la loupe, une fenêtre plus haute que large, puis deux photos
// (point sélectif ; zone automatique, AF-C, détection des yeux) avec leur écran de revue, et, depuis la version 0.4.22
// (Sujet 53), cinq photos avec un défi (SIT-01 et SIT-05 dans l'état où la photo d'avant laisse l'appareil, SIT-06 et
// SIT-01 à 18 mm, SIT-05 à 135 mm), avec leur bulletin, dont les critères nomment les sujets. Chaque relevé, 1,5 s après
// le geste : le HTML du corps de la page (sans les scripts, les commentaires ni l'attribut data-texte, écrit dans la
// page et que lit app/src/ui/pageTexts.ts ; les marqueurs de la vue de dessus triés, voir les limites), les valeurs,
// cases et états des champs et des boutons, le texte affiché, et, aperçu du bruit coupé, l'empreinte des pixels du
// viseur, copiés dans un canevas 2D comme le fait la routine ; de chaque photo, l'empreinte du fichier image. Le relevé dit s'il
// est allé au bout du parcours (champ complet).
// Ce que « ecarts » ramène à une forme commune : le numéro de version du site, que donne CHANGELOG.md, les adresses
// blob: des photos, tirées à chaque photo, et, depuis la version 0.4.22, l'ordre des lignes du bulletin qui suit
// l'arrivée des modèles (voir les limites et arrivalOrder). Il rend 1 dès qu'un des deux relevés porte une erreur ou n'est pas allé au
// bout du parcours, compare pixels et photo dès qu'un des deux relevés en a, et, quand deux HTML n'ont aucune ligne
// d'un seul côté, montre leur premier écart.
//
// Limites : Chromium en rendu logiciel, profil d'ordinateur seul (la routine joue les profils de téléphone et
// WebGL 1) ; le bruit du viseur n'entre pas dans les pixels. Un affichage qui se met à jour sur une horloge réelle
// (l'indicateur d'équilibre, toutes les 0,3 s ; la vue de dessus, toutes les 0,25 s) peut ne pas avoir pris un
// changement 1,5 s après le geste : à la version 0.4.21, après le toucher du viseur au 105 mm à f/9, aperçu de la
// profondeur de champ en marche, l'indicateur d'équilibre prenait la nouvelle mise au point de 1,25 à 2,69 s après le
// toucher sur main et de 1,48 à 2,81 s sur la branche (sept passages chacune, entrelacés), et un passage de la branche,
// la machine plus chargée, a trouvé la vue de dessus pas encore à jour à ce relevé, où les quatre passages d'avant la
// trouvaient à jour : un écart à ce relevé se vérifie par un essai qui mesure ce délai, avant d'en tirer quoi que ce
// soit. De même, à un passage sur six (deux de main, quatre de la branche), la ligne du bruit de l'indicateur, masqué,
// avait déjà changé au relevé qui suit la coupure de l'aperçu (40:1, contre 43:1 aux cinq autres, puis 44:1 au relevé
// suivant pour tous), le texte affiché restant le même.
// Les marqueurs des deux sujets qui marchent, dans la vue de dessus, suivent l'ordre d'arrivée de leurs modèles
// (app/src/scene.ts, walkers ; app/src/ui/topView.ts) : d'un passage à l'autre d'une même construction, l'un ou l'autre
// vient d'abord (contrôle final de la version 0.4.21). Le relevé trie donc les enfants de .top-things. Le tableau des
// sujets que voit la détection des visages (subjects, app/src/scene.ts) se remplit lui aussi dans l'ordre d'arrivée
// des modèles : qu'il pèse ou non sur le choix d'un visage n'est pas vérifié. Ce tableau donne aussi l'ordre des mesures
// du bulletin (app/src/ui/shutter.ts, snapshot), donc celui des lignes des traînées et des noms de « encore net : … »
// (relecture de la version 0.4.22, R1) : ecarts les compare sans leur ordre, chaque ligne et chaque nom restant comparés.
// Le tri de « encore net : … » porte sur toute la liste, dont une part suit l'ordre du code (le banc et la poubelle après
// les sujets, le fond photo en dernier : app/src/ui/shutter.ts, app/src/camera/bulletin.ts) : un objet déplacé dans la
// liste n'y serait pas vu (contrôle final de la version 0.4.22, C3).

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".hdr": "application/octet-stream", ".txt": "text/plain", ".md": "text/markdown" };

function serve(dir) {
  // Le dossier servi, en chemin absolu, terminé par le séparateur : sans lui, un dossier voisin dont le nom commence
  // pareil passerait le contrôle.
  const base = path.resolve(dir) + path.sep;
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    // Le chemin demandé est résolu sous le dossier, ce qui retire ses « .. », puis refusé s'il n'y est plus. Un chemin
    // qui finit par « / » vise l'index du dossier : la racine, résolue seule, perdrait son séparateur et serait refusée.
    // Un seul test `startsWith` sur un chemin résolu : c'est la forme que CodeQL sait lire (js/path-injection).
    const requested = path.resolve(base, "." + path.sep + url, url.endsWith("/") ? "index.html" : "");
    if (!requested.startsWith(base)) return res.writeHead(403).end();
    // Un dossier demandé sans barre finale est servi par son index. Le chemin vérifié n'est pas réaffecté : après une
    // réaffectation, CodeQL ne sait plus qu'il l'a été, et signale les accès qui suivent.
    const served =
      fs.existsSync(requested) && fs.statSync(requested).isDirectory() ? path.join(requested, "index.html") : requested;
    if (!fs.existsSync(served)) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": TYPES[path.extname(served)] ?? "application/octet-stream" });
    fs.createReadStream(served).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

const sha = (data) => crypto.createHash("sha256").update(data).digest("hex").slice(0, 16);

async function record(root, out) {
  const { chromium } = require("playwright");
  const server = await serve(path.resolve(root));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attributes) {
      if (type === "webgl2" || type === "webgl") attributes = { ...(attributes || {}), preserveDrawingBuffer: true };
      return original.call(this, type, attributes);
    };
    performance.now = () => 1000;
    let state = 1;
    window.__seed = (n) => {
      state = n >>> 0;
    };
    // Tirages à graine fixe (mulberry32).
    Math.random = () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let x = state;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  });
  const page = await context.newPage();
  page.setDefaultTimeout(300000);
  const errors = [];
  page.on("pageerror", (e) => errors.push("page : " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push("console : " + m.text());
  });
  const steps = [];
  let complete = false;
  const snapshot = async (label, { pixels = true } = {}) => {
    await page.waitForTimeout(1500);
    const dom = await page.evaluate(() => {
      const clone = document.body.cloneNode(true);
      for (const s of clone.querySelectorAll("script")) s.remove();
      const walker = document.createTreeWalker(clone, NodeFilter.SHOW_COMMENT);
      const comments = [];
      while (walker.nextNode()) comments.push(walker.currentNode);
      for (const c of comments) c.remove();
      for (const e of clone.querySelectorAll("[data-texte]")) e.removeAttribute("data-texte");
      // Marqueurs de la vue de dessus dans l'ordre de leur HTML, et non dans celui de l'arrivée des modèles.
      for (const g of clone.querySelectorAll(".top-things")) {
        g.replaceChildren(...[...g.children].sort((x, y) => (x.outerHTML < y.outerHTML ? -1 : x.outerHTML > y.outerHTML ? 1 : 0)));
      }
      // Valeurs des champs, que le HTML ne dit pas.
      const fields = [...document.querySelectorAll("input, select, button, output")].map((e) =>
        [e.id || e.name || e.dataset.dial || "", e.value ?? "", e.checked ?? "", e.disabled ?? "", e.selectedIndex ?? ""].join(":"),
      );
      return { html: clone.outerHTML, fields: fields.join("|"), text: document.body.innerText };
    });
    // Image du viseur lue comme la routine (frameNoise) : copiée dans un canevas 2D après deux images.
    const pixelsHash = pixels
      ? await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                  const canvas = document.getElementById("scene");
                  const copy = document.createElement("canvas");
                  copy.width = canvas.width;
                  copy.height = canvas.height;
                  const g = copy.getContext("2d");
                  g.drawImage(canvas, 0, 0);
                  const data = g.getImageData(0, 0, copy.width, copy.height).data;
                  crypto.subtle
                    .digest("SHA-256", data)
                    .then((digest) => resolve(`${Array.from(new Uint8Array(digest).slice(0, 8), (b) => b.toString(16).padStart(2, "0")).join("")} ${copy.width}x${copy.height}`));
                }),
              ),
            ),
        )
      : null;
    steps.push({ label, html: dom.html, fields: sha(dom.fields), text: dom.text, pixels: pixelsHash });
    console.log(new Date().toISOString().slice(11, 19), label, sha(dom.html), sha(dom.fields), pixelsHash ?? "");
  };
  const openClose = async (button, dialogId, act) => {
    await page.click(`#${button}`);
    await page.waitForSelector(`#${dialogId}[open]`);
    await act();
    await page.click(`#${dialogId} form button`);
    await page.waitForFunction((id) => !document.getElementById(id).open, dialogId);
  };
  const dial = async (name, step, times) => {
    for (let k = 0; k < times; k++) await page.click(`button[data-dial="${name}"][data-step="${step}"]`);
  };
  const shoot = async (label) => {
    await page.evaluate(() => window.__seed(12345));
    await page.click("#shutter-button");
    await page.waitForFunction(
      () =>
        !document.getElementById("review").hidden &&
        document.getElementById("progress").hidden &&
        document.getElementById("review-image").complete &&
        document.getElementById("review-image").naturalWidth > 0,
      null,
      { timeout: 300000 },
    );
    const image = await page.evaluate(async () => {
      const buffer = await (await fetch(document.getElementById("review-image").src)).arrayBuffer();
      return Array.from(new Uint8Array(buffer));
    });
    await snapshot(`${label} : écran de revue`, { pixels: false });
    steps[steps.length - 1].photo = sha(Buffer.from(image));
    console.log("   photo", steps[steps.length - 1].photo);
    await page.click("#review-back");
    await page.waitForFunction(() => document.getElementById("review").hidden, null, { timeout: 60000 });
  };
  try {
    await page.goto(`${base}/simulateur/`);
    await page.waitForFunction(() => document.getElementById("status").hidden, null, { timeout: 300000 });
    // Sur trépied (version 1.1.0) : le bougé de la main tire au hasard le chemin de chaque photo ; sur trépied, les
    // photos et le viseur doivent rester ceux d'une construction d'avant le bougé, qui n'a pas la case.
    if (await page.$("#top-view-tripod")) await page.check("#top-view-tripod");
    await snapshot("chargé, aperçu entier", { pixels: false });
    await openClose("preview-button", "preview-dialog", () => page.uncheck('#preview-dialog input[value="noise"]'));
    await snapshot("bruit coupé");
    await dial("aperture", "1", 2);
    await dial("aperture", "-1", 1);
    await snapshot("ouverture");
    await dial("shutter", "1", 1);
    await dial("iso", "1", 2);
    await snapshot("vitesse et ISO");
    await dial("focal", "1", 3);
    await snapshot("focale");
    await openClose("meter-value", "exposure-dialog", () => page.check('#exposure-dialog input[name="exposureMode"][value="A"]'));
    await snapshot("mode A");
    await openClose("meter-value", "exposure-dialog", async () => {
      await page.check('#exposure-dialog input[name="exposureMode"][value="S"]');
      await page.selectOption('#exposure-dialog select[name="compensation"]', "3");
    });
    await snapshot("mode S, correction +1");
    await openClose("meter-value", "exposure-dialog", () => page.uncheck('#exposure-dialog input[name="autoIso"]'));
    await snapshot("ISO auto coupé");
    await openClose("meter-value", "exposure-dialog", async () => {
      await page.check('#exposure-dialog input[name="autoIso"]');
      await page.selectOption('#exposure-dialog select[name="maxIso"]', { index: 3 });
      await page.selectOption('#exposure-dialog select[name="minShutter"]', { index: 20 });
      await page.check('#exposure-dialog input[name="exposureMode"][value="M"]');
      await page.selectOption('#exposure-dialog select[name="compensation"]', "0");
    });
    await snapshot("mode M, plafond et vitesse minimale");
    // Un seul boîtier depuis la version 1.0.125 : la fenêtre s'ouvre et se ferme, sans choix.
    await openClose("body-button", "body-dialog", () => undefined);
    await snapshot("boîtier");
    await openClose("preview-button", "preview-dialog", () => page.uncheck('#preview-dialog input[value="all"]'));
    await snapshot("aperçu coupé");
    await openClose("preview-button", "preview-dialog", async () => {
      await page.check('#preview-dialog input[value="all"]');
      await page.uncheck('#preview-dialog input[value="brightness"]');
      await page.uncheck('#preview-dialog input[value="balance"]');
    });
    await snapshot("luminosité et indicateur coupés");
    for (const grid of ["thirds", "sixteen", "twentyFour", "thirdsDiagonals", "none"]) {
      await openClose("preview-button", "preview-dialog", () => page.check(`#preview-dialog input[name="grid"][value="${grid}"]`));
      await snapshot(`grille ${grid}`);
    }
    await openClose("preview-button", "preview-dialog", async () => {
      await page.check('#preview-dialog input[value="brightness"]');
      await page.check('#preview-dialog input[value="balance"]');
      await page.uncheck('#preview-dialog input[value="depthOfField"]');
    });
    await snapshot("profondeur de champ coupée");
    await openClose("preview-button", "preview-dialog", () => page.check('#preview-dialog input[value="depthOfField"]'));
    for (const [mode, area, detection] of [
      ["continuous", "point", null],
      ["continuous", "wideS", null],
      ["continuous", "wideL", null],
      ["continuous", "auto", "faceEye"],
      ["continuous", "auto", "face"],
      ["continuous", "auto", "animal"],
      ["continuous", "auto", "off"],
      ["single", "auto", "faceEye"],
      ["single", "point", null],
    ]) {
      await openClose("af-button", "af-dialog", async () => {
        await page.check(`#af-dialog input[name="focusMode"][value="${mode}"]`);
        await page.check(`#af-dialog input[name="areaMode"][value="${area}"]`);
        if (detection) await page.check(`#af-dialog input[name="detection"][value="${detection}"]`);
      });
      await snapshot(`mise au point ${mode} ${area}${detection ? ` ${detection}` : ""}`);
    }
    for (const [release, select, value] of [
      ["cl", null, null],
      ["ch", null, null],
      ["chx", null, null],
      ["timer", "timerDelay", "2"],
      ["single", null, null],
    ]) {
      await openClose("release-button", "release-dialog", async () => {
        await page.check(`#release-dialog input[name="release"][value="${release}"]`);
        if (select) await page.selectOption(`#release-dialog select[name="${select}"]`, value);
      });
      await snapshot(`déclenchement ${release}`);
    }
    const box = await page.evaluate(() => {
      const b = document.getElementById("frame").getBoundingClientRect();
      return { x: b.x, y: b.y, w: b.width, h: b.height };
    });
    await page.mouse.click(box.x + box.w * 0.62, box.y + box.h * 0.4);
    await snapshot("toucher du viseur");
    for (let k = 1; k <= 3; k++) {
      await page.click("#loupe-button");
      await snapshot(`loupe, appui ${k}`);
    }
    await page.click("#loupe-button");
    await page.mouse.click(box.x + box.w * 0.45, box.y + box.h * 0.55);
    await snapshot("loupe et toucher");
    await page.click("#loupe-button");
    await page.click("#loupe-button");
    await snapshot("loupe coupée");
    await page.setViewportSize({ width: 700, height: 1000 });
    await snapshot("fenêtre de 700 × 1000");
    await page.setViewportSize({ width: 1280, height: 800 });
    await snapshot("fenêtre de 1280 × 800");
    await shoot("photo, point sélectif");
    await openClose("af-button", "af-dialog", async () => {
      await page.check('#af-dialog input[name="focusMode"][value="continuous"]');
      await page.check('#af-dialog input[name="areaMode"][value="auto"]');
      await page.check('#af-dialog input[name="detection"][value="faceEye"]');
    });
    await snapshot("avant la photo en zone automatique");
    await shoot("photo, zone automatique");
    // Une photo par défi (version 0.4.22, Sujet 53 : les critères jugent les rôles que donne la scène), dans l'état où
    // la photo d'avant laisse l'appareil ; pour SIT-06, à 18 mm, où le chien et le promeneur sont dans le cadre (l'horloge
    // figée les garde à x = −5 m, z = 9 m, et à x = −4 m, z = 12,5 m), avec leurs traînées et leurs noms au bulletin.
    // Puis SIT-01 à 18 mm, à reprendre, dont le critère nomme ce qui reste net derrière Sophia (le banc, la poubelle,
    // le promeneur, le chien, le fond photo), et SIT-05 à 135 mm, où le cadre perd une part du groupe, que le critère
    // nomme : les noms que donne la scène (scene.ts, PARK.names) entrent ainsi dans le bulletin.
    for (const [id, focal, label] of [
      ["SIT-01", 0, "SIT-01"],
      ["SIT-05", 0, "SIT-05"],
      ["SIT-06", -7, "SIT-06 à 18 mm"],
      ["SIT-01", 0, "SIT-01 à 18 mm"],
      ["SIT-05", 8, "SIT-05 à 135 mm"],
    ]) {
      await dial("focal", focal < 0 ? "-1" : "1", Math.abs(focal));
      await openClose("challenge-button", "challenge-dialog", () => page.check(`#challenge-dialog input[name="challenge"][value="${id}"]`));
      await snapshot(`défi ${label}`);
      await shoot(`photo, défi ${label}`);
    }
    complete = true;
  } catch (e) {
    errors.push("script : " + (e && e.stack ? e.stack : String(e)));
  }
  fs.writeFileSync(out, JSON.stringify({ errors, complet: complete, steps }, null, 1));
  console.log("erreurs :", JSON.stringify(errors), complete ? "; parcours complet" : "; parcours incomplet");
  await browser.close();
  server.close();
  return errors.length === 0 && complete;
}

/**
 * Lignes du bulletin dont l'ordre suit l'arrivée des modèles (version 0.4.22) : les traînées des sujets en mouvement,
 * une ligne par sujet, et la liste de ce qui reste net derrière le sujet du portrait (« encore net : … »), dans l'ordre
 * des mesures, celui des sujets de la scène (app/src/scene.ts, subjects, rempli au chargement de chaque modèle). Chaque
 * suite de lignes de traînée, dans le HTML (un <li> par ligne) comme dans le texte (une ligne chacune), et chaque liste
 * de noms sont triées : ecarts les compare sans leur ordre, mais compare chaque ligne et chaque nom.
 */
function arrivalOrder(text) {
  const trail = /(?:&nbsp;|\u00a0): traînée de /;
  const sorted = (items) => [...items].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
  let out = text.replace(/(?:<li>(?:(?!<\/li>).)*?<\/li>)+/g, (run) => {
    const items = run.match(/<li>(?:(?!<\/li>).)*?<\/li>/g);
    const result = [];
    for (let i = 0; i < items.length; ) {
      if (!trail.test(items[i])) {
        result.push(items[i++]);
        continue;
      }
      const block = [];
      while (i < items.length && trail.test(items[i])) block.push(items[i++]);
      result.push(...sorted(block));
    }
    return result.join("");
  });
  const lines = out.split("\n");
  for (let i = 0; i < lines.length; ) {
    if (!trail.test(lines[i])) {
      i++;
      continue;
    }
    let j = i;
    while (j < lines.length && trail.test(lines[j])) j++;
    lines.splice(i, j - i, ...sorted(lines.slice(i, j)));
    i = j;
  }
  out = lines.join("\n");
  return out.replace(/(encore net(?:&nbsp;|\u00a0): )([^<\n]*)/g, (_, head, names) => head + sorted(names.split(", ")).join(", "));
}

/** Numéro de version du site et adresses blob: des photos ramenés à une forme commune ; ordre d'arrivée des modèles. */
function normalize(text) {
  return arrivalOrder(
    text
      .replace(/Version du site(&nbsp;|\u00a0): \d+\.\d+\.\d+/g, "Version du site : X")
      .replace(/blob:http:\/\/127\.0\.0\.1:\d+\/[0-9a-f-]+/g, "blob:X"),
  );
}

function compare(fileA, fileB) {
  const a = JSON.parse(fs.readFileSync(fileA, "utf8"));
  const b = JSON.parse(fs.readFileSync(fileB, "utf8"));
  // Un relevé en erreur ou arrêté en route ne prouve rien : deux relevés vides seraient « identiques ».
  let usable = true;
  for (const [file, r] of [
    [fileA, a],
    [fileB, b],
  ]) {
    if (!Array.isArray(r.errors) || r.errors.length) {
      console.log(`erreurs du relevé ${file} : ${JSON.stringify(r.errors)}`);
      usable = false;
    }
    if (r.complet !== true) {
      console.log(`relevé ${file} incomplet : le parcours n'est pas allé au bout`);
      usable = false;
    }
  }
  if (a.steps.length !== b.steps.length) console.log(`nombres de relevés différents : ${a.steps.length} et ${b.steps.length}`);
  const same = { html: 0, texte: 0, champs: 0, pixels: 0, photos: 0 };
  let withPixels = 0;
  let photos = 0;
  let differing = 0;
  for (let i = 0; i < Math.min(a.steps.length, b.steps.length); i++) {
    const sa = a.steps[i];
    const sb = b.steps[i];
    if (sa.label !== sb.label) {
      console.log(`relevés décalés : « ${sa.label} » et « ${sb.label} »`);
      return false;
    }
    const faults = [];
    const ha = normalize(sa.html);
    const hb = normalize(sb.html);
    if (ha === hb) same.html++;
    else {
      const la = ha.replace(/></g, ">\n<").split("\n");
      const lb = hb.replace(/></g, ">\n<").split("\n");
      const onlyA = la.filter((line) => !lb.includes(line));
      const onlyB = lb.filter((line) => !la.includes(line));
      if (onlyA.length || onlyB.length) {
        faults.push(`HTML : ${onlyA.slice(0, 3).map((l) => `- ${l.trim().slice(0, 160)}`).join(" ")} ${onlyB.slice(0, 3).map((l) => `+ ${l.trim().slice(0, 160)}`).join(" ")}`);
      } else {
        // Aucune ligne d'un seul côté : un ordre ou un nombre de lignes qui change. Le premier écart, avec son contexte.
        let k = 0;
        while (k < ha.length && ha[k] === hb[k]) k++;
        const around = (html) => html.slice(Math.max(0, k - 80), k + 80);
        faults.push(`HTML, aucune ligne d'un seul côté ; premier écart au caractère ${k} : « ${around(ha)} » / « ${around(hb)} »`);
      }
    }
    if (normalize(sa.text) === normalize(sb.text)) same.texte++;
    else faults.push("texte");
    if (sa.fields === sb.fields) same.champs++;
    else faults.push("champs");
    if (sa.pixels || sb.pixels) {
      withPixels++;
      if (sa.pixels === sb.pixels) same.pixels++;
      else faults.push(`pixels ${sa.pixels ?? "absents"} / ${sb.pixels ?? "absents"}`);
    }
    if (sa.photo || sb.photo) {
      photos++;
      if (sa.photo === sb.photo) same.photos++;
      else faults.push(`photo ${sa.photo ?? "absente"} / ${sb.photo ?? "absente"}`);
    }
    if (faults.length) {
      differing++;
      console.log(`différent : ${sa.label} : ${faults.join(" ; ")}`);
    }
  }
  console.log(
    `${a.steps.length} relevés ; identiques : HTML ${same.html}, texte ${same.texte}, champs ${same.champs}, pixels ${same.pixels} sur ${withPixels}, photos ${same.photos} sur ${photos} ; relevés différents : ${differing}`,
  );
  return usable && differing === 0 && a.steps.length === b.steps.length;
}

const [mode, first, second] = process.argv.slice(2);
if (mode === "releve" && first && second) record(first, second).then((ok) => process.exit(ok ? 0 : 1));
else if (mode === "ecarts" && first && second) process.exit(compare(first, second) ? 0 : 1);
else {
  console.error("Usage : node scripts/compare_builds.cjs releve <dossier du site construit> <relevé.json>");
  console.error("        node scripts/compare_builds.cjs ecarts <relevé A.json> <relevé B.json>");
  process.exit(2);
}
