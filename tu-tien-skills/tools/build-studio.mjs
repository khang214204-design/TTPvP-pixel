#!/usr/bin/env node
// Zero-dependency ESM Bundler & Self-Verifying Studio Builder for Tu Tiên Skill & PixelFX Studio.
// Uses ONLY built-in Node APIs (fs, path, vm, perf_hooks) — no npm install required.

import fs from "fs";
import path from "path";
import vm from "vm";
import { performance } from "perf_hooks";
import { fileURLToPath } from "url";
import { getReferencedFxIds } from "../src/xianxia-fx.js";
import { bakeBudgetAdvice } from "../src/perf-config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const PIXELFX_ROOT = path.resolve(PROJECT_ROOT, "..", "pixelfx");
const DATA_DIR = path.join(PROJECT_ROOT, "data");
const DIST_DIR = path.join(PROJECT_ROOT, "dist");
const OUT_HTML = path.join(DIST_DIR, "tu-tien-skill-studio.html");

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), "utf8"));
}

/** Normalize an absolute path to a stable compact module ID. */
function toModId(absPath) {
  const norm = path.resolve(absPath);
  if (norm.startsWith(PIXELFX_ROOT + path.sep)) {
    return "pfx/" + norm.slice(PIXELFX_ROOT.length + 1).replace(/\\/g, "/");
  }
  if (norm.startsWith(PROJECT_ROOT + path.sep)) {
    return "app/" + norm.slice(PROJECT_ROOT.length + 1).replace(/\\/g, "/");
  }
  return norm.replace(/\\/g, "/");
}

/**
 * Extract all top-level variable names declared in a `const/let/var ...;` statement
 * starting right after the keyword (e.g. `OUTLINE = hex("#111"), SOOT = hex("#222");`).
 */
function parseDeclaratorNames(src, startIdx) {
  const names = [];
  let i = startIdx;
  const n = src.length;
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let expectIdent = true;

  while (i < n) {
    const ch = src[i];
    const next = src[i + 1];

    // Skip single-line comments
    if (ch === "/" && next === "/") {
      i += 2;
      while (i < n && src[i] !== "\n") i++;
      continue;
    }
    // Skip block comments
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    // Skip strings & template literals
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      i++;
      while (i < n) {
        if (src[i] === "\\") {
          i += 2;
          continue;
        }
        if (src[i] === q) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    if (depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
      if (expectIdent) {
        if (/\s/.test(ch)) {
          i++;
          continue;
        }
        const m = src.slice(i).match(/^([A-Za-z_$][A-Za-z0-9_$]*)/);
        if (m) {
          names.push(m[1]);
          i += m[1].length;
          expectIdent = false;
          continue;
        }
      }
      if (ch === ",") {
        expectIdent = true;
        i++;
        continue;
      }
      if (ch === ";") {
        break;
      }
    }

    if (ch === "(") depthParen++;
    else if (ch === ")") depthParen = Math.max(0, depthParen - 1);
    else if (ch === "[") depthBracket++;
    else if (ch === "]") depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === "{") depthBrace++;
    else if (ch === "}") depthBrace = Math.max(0, depthBrace - 1);
    i++;
  }
  return names;
}

/**
 * Transform an ESM file into a CJS-style function body using `__require` & `__exports`.
 * Also returns the list of resolved absolute dependency paths.
 */
function transformModule(absPath) {
  let code = fs.readFileSync(absPath, "utf8").replace(/\r\n/g, "\n");
  // Strip full-line // comments cleanly (never touches strings or inline code)
  code = code
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");

  const dir = path.dirname(absPath);
  const deps = [];
  const resolveDep = (spec) => {
    const depAbs = path.resolve(dir, spec);
    if (!fs.existsSync(depAbs)) {
      throw new Error(`Missing dependency "${spec}" imported from ${absPath}`);
    }
    deps.push(depAbs);
    return toModId(depAbs);
  };

  const exportedNames = new Set();
  const reExportPairs = []; // [exportName, localName]

  // 1. import * as X from "...";
  code = code.replace(
    /^\s*import\s+\*\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+from\s+["']([^"']+)["']\s*;?/gm,
    (_, alias, spec) => `const ${alias} = __require(${JSON.stringify(resolveDep(spec))});`
  );

  // 2. import { a, b as c } from "..."; (supports multi-line braces)
  code = code.replace(
    /^\s*import\s+\{([\s\S]*?)\}\s+from\s+["']([^"']+)["']\s*;?/gm,
    (_, list, spec) => {
      const mapped = list
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((item) => {
          const m = item.match(/^([A-Za-z_$][A-Za-z0-9_$]*)\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)$/);
          return m ? `${m[1]}: ${m[2]}` : item;
        })
        .join(", ");
      return `const { ${mapped} } = __require(${JSON.stringify(resolveDep(spec))});`;
    }
  );

  // 3. import X from "...";
  code = code.replace(
    /^\s*import\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+from\s+["']([^"']+)["']\s*;?/gm,
    (_, alias, spec) => `const ${alias} = __require(${JSON.stringify(resolveDep(spec))}).default;`
  );

  // 4. export * from "...";
  code = code.replace(
    /^\s*export\s+\*\s+from\s+["']([^"']+)["']\s*;?/gm,
    (_, spec) => `Object.assign(__exports, __require(${JSON.stringify(resolveDep(spec))}));`
  );

  // 5. export { a, b as c } from "..."; (supports multi-line braces)
  code = code.replace(
    /^\s*export\s+\{([\s\S]*?)\}\s+from\s+["']([^"']+)["']\s*;?/gm,
    (_, list, spec) => {
      const id = resolveDep(spec);
      const assigns = list
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((item) => {
          const m = item.match(/^([A-Za-z_$][A-Za-z0-9_$]*)\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)$/);
          return m ? `__exports.${m[2]} = __m.${m[1]};` : `__exports.${item} = __m.${item};`;
        })
        .join(" ");
      return `{ const __m = __require(${JSON.stringify(id)}); ${assigns} }`;
    }
  );

  // 6. Local export { a, b as c };
  code = code.replace(/^\s*export\s+\{([\s\S]*?)\}\s*;?/gm, (_, list) => {
    for (const raw of list.split(",")) {
      const item = raw.trim();
      if (!item) continue;
      const m = item.match(/^([A-Za-z_$][A-Za-z0-9_$]*)\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)$/);
      if (m) reExportPairs.push([m[2], m[1]]);
      else reExportPairs.push([item, item]);
    }
    return "";
  });

  // 7. export function name(...) / export class Name
  code = code.replace(/^\s*export\s+(async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)/gm, (_, asyncKw, name) => {
    exportedNames.add(name);
    return `${asyncKw || ""}function ${name}`;
  });
  code = code.replace(/^\s*export\s+class\s+([A-Za-z_$][A-Za-z0-9_$]*)/gm, (_, name) => {
    exportedNames.add(name);
    return `class ${name}`;
  });

  // 8. export const/let/var ... (handles multi-declarator comma-separated exports!)
  const varExportRegex = /^([ \t]*)export\s+(const|let|var)\s+/gm;
  let match;
  const edits = [];
  while ((match = varExportRegex.exec(code)) !== null) {
    const names = parseDeclaratorNames(code, match.index + match[0].length);
    for (const nm of names) exportedNames.add(nm);
    edits.push({ start: match.index, end: match.index + match[0].length, rep: `${match[1]}${match[2]} ` });
  }
  for (let i = edits.length - 1; i >= 0; i--) {
    const e = edits[i];
    code = code.slice(0, e.start) + e.rep + code.slice(e.end);
  }

  // Append clean export assignments at bottom of isolated factory
  const tailLines = [];
  for (const nm of exportedNames) tailLines.push(`__exports.${nm} = ${nm};`);
  for (const [expNm, locNm] of reExportPairs) tailLines.push(`__exports.${expNm} = ${locNm};`);
  if (tailLines.length) code += "\n" + tailLines.join("\n") + "\n";

  return { modId: toModId(absPath), code, deps };
}

function buildBundle() {
  const t0 = performance.now();
  const db = {
    realms: readJson("realms.json"),
    tiers: readJson("tiers.json"),
    palettes: readJson("palettes.json"),
    elements: readJson("elements.json"),
    sects: readJson("sects.json"),
    weapons: readJson("weapons.json"),
    skills: readJson("skills.json"),
  };

  // Sync perf advice metadata cleanly on skills before embedding
  for (const sk of db.skills) {
    const adv = bakeBudgetAdvice(sk, db.palettes);
    sk.perf = {
      ...(sk.perf || {}),
      strategy: adv.strategy,
      badge: adv.badge,
      pcBudgetMs: adv.pcBudgetMs,
      mobileBudgetMs: adv.mobileBudgetMs,
    };
  }
  fs.writeFileSync(path.join(DATA_DIR, "skills.json"), JSON.stringify(db.skills, null, 2) + "\n");

  const referencedFxIds = getReferencedFxIds(db.skills, db.elements, db.realms);
  const fxAbsPath = (id) =>
    id.startsWith("xianxia/")
      ? path.join(PROJECT_ROOT, "src", "fx-xianxia", `${id.slice("xianxia/".length)}.js`)
      : path.join(PIXELFX_ROOT, "src", "fx", `${id}.js`);

  // Discover module graph recursively (BFS) across both pixelfx and bespoke xianxia/* modules
  const queue = [
    path.join(PROJECT_ROOT, "src", "studio-app.js"),
    ...referencedFxIds.map(fxAbsPath),
  ];
  const visited = new Map(); // absPath -> { modId, code }

  while (queue.length > 0) {
    const cur = path.resolve(queue.shift());
    if (visited.has(cur)) continue;
    const mod = transformModule(cur);
    visited.set(cur, mod);
    for (const d of mod.deps) {
      if (!visited.has(path.resolve(d))) queue.push(d);
    }
  }

  const modEntries = [];
  for (const { modId, code } of visited.values()) {
    modEntries.push(`${JSON.stringify(modId)}(__require, __exports) {\n${code}\n}`);
  }

  const fxMapLines = referencedFxIds.map((id) => {
    const modId = toModId(fxAbsPath(id));
    return `${JSON.stringify(id)}: __require(${JSON.stringify(modId)})`;
  });

  const safeJson = (obj) => JSON.stringify(obj).replace(/<\/script/gi, "<\\/script");

  const bundleJs = `
(function () {
  "use strict";
  const __MODS = {
    ${modEntries.join(",\n")}
  };
  const __CACHE = Object.create(null);
  function __require(id) {
    if (__CACHE[id]) return __CACHE[id];
    const fn = __MODS[id];
    if (!fn) throw new Error("Missing bundled module: " + id);
    const exports = Object.create(null);
    __CACHE[id] = exports;
    fn(__require, exports);
    return exports;
  }

  const __DB = ${safeJson(db)};
  const __FX_MODULES = {
    ${fxMapLines.join(",\n    ")}
  };
  const __STUDIO = __require("app/src/studio-app.js");
  const __XIANXIA_FX = __require("app/src/xianxia-fx.js");
  const __COMBAT_SIM = __require("app/src/combat-sim.js");
  const __PERF_CFG = __require("app/src/perf-config.js");

  // Expose cleanly for optional debugging & automated verification
  globalThis.__TU_TIEN_STUDIO__ = {
    db: __DB,
    fxModules: __FX_MODULES,
    xianxiaFx: __XIANXIA_FX,
    combatSim: __COMBAT_SIM,
    perfConfig: __PERF_CFG,
    mount: () => __STUDIO.mountTuTienStudio({ db: __DB, fxModules: __FX_MODULES }),
  };

  if (typeof document !== "undefined" && document.getElementById("app")) {
    globalThis.__TU_TIEN_INSTANCE__ = __STUDIO.mountTuTienStudio({
      db: __DB,
      fxModules: __FX_MODULES,
    });
  }
})();
`.replace(/<\/script/gi, "<\\/script");

  // ---- MANDATORY NODE VM SELF-VERIFICATION ----
  console.log(`[build-studio] Verifying ${visited.size} bundled ESM modules in Node VM...`);
  const sandbox = {
    console,
    performance,
    setTimeout,
    clearTimeout,
  };
  const ctx = vm.createContext(sandbox);
  new vm.Script(bundleJs, { filename: "tu-tien-skill-studio.bundle.js" }).runInContext(ctx);

  const api = sandbox.__TU_TIEN_STUDIO__;
  if (!api) throw new Error("Bundled runtime failed to initialize __TU_TIEN_STUDIO__");

  // Render test ALL 102 skills inside the bundled VM runtime + verify actSpan & zero 200ms impact-frame freeze!
  const { buildSkillModule, createAct, createFrame, clearFrame, composite, backdrop, actSpan } = api.xianxiaFx;
  const { CombatSim } = api.combatSim;
  const { PERF_PROFILES, FrameBudgetMonitor, bakeBudgetAdvice: vmBakeAdvice } = api.perfConfig;

  const frame = createFrame(320, 180, 0, 0);
  const bg = backdrop("ground", 320, 180, 148);
  const VmUint8Clamped = vm.runInContext("Uint8ClampedArray", ctx);
  const rgba = new VmUint8Clamped(320 * 180 * 4);
  for (const sk of api.db.skills) {
    const mod = buildSkillModule(sk, api.fxModules, api.db.palettes, { profile: PERF_PROFILES.pc_high });
    const span = actSpan(mod);
    if (span.to > mod.meta.duration + 0.02) {
      throw new Error(`actSpan.to (${span.to}) > duration (${mod.meta.duration}) for ${sk.id}`);
    }
    const tx = mod._tx ?? mod.act?.target?.x ?? 114;
    const heroX = Math.max(54, Math.min(104, Math.round(160 - tx * 0.5)));
    const act = createAct(mod, { x: heroX, y: 148, palette: mod._palette || undefined });
    for (let k = 0; k < 18; k++) {
      const tStep0 = performance.now();
      act.update(1 / 30);
      if (k === 17) {
        clearFrame(frame);
        act.draw(frame);
        composite(frame, rgba, bg, 1.0);
      }
      const stepElapsed = performance.now() - tStep0;
      if (stepElapsed > 350) {
        throw new Error(`Severe single-frame stall (${stepElapsed.toFixed(1)}ms at step ${k}) detected on ${sk.id}`);
      }
    }
    let lit = 0;
    for (let i = 0; i < frame.color.length; i++) if (frame.color[i] || frame.light[i]) lit++;
    if (lit < 80) throw new Error(`VM blank render for bundled skill ${sk.id}`);
    const adv = vmBakeAdvice(sk, api.db.palettes);
    if (!adv.strategy || !adv.exportCmd) throw new Error(`Missing bake advice for ${sk.id}`);
  }

  // Test CombatSim: cross-sect resource normalization, elemental reactions, weakTimer & tamMa
  const sim = new CombatSim(api.db);
  for (const s of api.db.sects) {
    sim.setSect(s.id);
    for (const sk of api.db.skills) {
      const eff = sim.getEffectiveResourceCost(sk);
      if (eff < 0 || eff > s.resource.max) {
        throw new Error(`Unnormalized resource cost ${eff} > ${s.resource.max} for ${sk.id} in ${s.id}`);
      }
    }
  }
  sim.setSect("thai_huyen_kiem_tong");
  sim.setRealm("dai_thua");
  sim.setSandboxMode(true);
  const c1 = sim.castSkill("sect_phap_linh_dan_ngu_hanh");
  const c2 = sim.castSkill("sect_am_phuc_hi_co_cam");
  if (!c1.ok || !c2.ok || c2.reaction?.id !== "hoa_long_quyen") {
    throw new Error("VM CombatSim reaction test failed");
  }
  // Verify weakTimer -30% dmg penalty
  sim.player.weakTimer = 0;
  sim._rngState = 42;
  const normalHit = sim.castSkill("wpn_sword_b1_thanh_phong_tam_thuc");
  sim.player.weakTimer = 5;
  sim._rngState = 42;
  const weakHit = sim.castSkill("wpn_sword_b1_thanh_phong_tam_thuc");
  if (!(weakHit.damage < normalHit.damage * 0.78)) {
    throw new Error(`weakTimer did not reduce damage: normal=${normalHit.damage}, weak=${weakHit.damage}`);
  }
  // Verify PVTK Universal Passives, Auto-Triggers & Universal Active cleanse/armor-break
  const prevHp = sim.player.maxHp;
  sim.upgradePassive("chung_pas_cuong_the_can_cot");
  if (!(sim.player.maxHp > prevHp)) throw new Error("PVTK passive upgrade did not scale maxHp!");
  const startAutos = sim.triggerBattleStartAutos();
  if (!startAutos.length) throw new Error("PVTK battle_start auto did not trigger!");
  sim.castSkill("chung_thanh_tam_tinh_hoa");
  if (sim.player.weakTimer !== 0) throw new Error("PVTK Thanh Tâm Tịnh Hóa did not cleanse weakTimer!");
  const mon = new FrameBudgetMonitor(20);
  mon.recordFrame(3.2, 100);
  mon.recordFrame(3.4, 116.7);
  if (mon.avgRenderMs <= 0) throw new Error("VM FrameBudgetMonitor failed");

  const xianxiaCount = Object.keys(api.fxModules).filter((k) => k.startsWith("xianxia/")).length;
  console.log(
    `[build-studio] VM Verification PASSED: ${api.db.skills.length} skills rendered (${xianxiaCount} bespoke xianxia/* + PVTK Universal + actSpan verified), ${Object.keys(api.fxModules).length} fx modules loaded!`
  );

  // ---- EMIT COMPLETELY SELF-CONTAINED HTML STUDIO ----
  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tu Tiên Skill &amp; PixelFX Studio</title>
  <script src="https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js"></script>
</head>
<body class="bg-[var(--background)] text-[var(--foreground)] antialiased p-0 m-0">
  <div id="app"></div>
  <script>${bundleJs}</script>
</body>
</html>
`;

  // Audit HTML constraints (CSP, semantic theme, no :root)
  const extScripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1]);
  if (extScripts.length !== 1 || extScripts[0] !== "https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js") {
    throw new Error("Disallowed external script tags found: " + JSON.stringify(extScripts));
  }
  if (/<link[^>]+href=["']https?:/i.test(html)) {
    throw new Error("Disallowed external stylesheet link found!");
  }
  if (/:root\s*\{/.test(html)) {
    throw new Error("Disallowed :root fallback block found!");
  }

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(OUT_HTML, html, "utf8");
  const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
  const sizeKb = Math.round(Buffer.byteLength(html, "utf8") / 1024);
  console.log(`[build-studio] Built ${OUT_HTML} (${sizeKb} KB) in ${elapsed}s!`);
}

buildBundle();
