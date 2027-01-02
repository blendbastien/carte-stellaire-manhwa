/* Carte Stellaire Manhwa (Foundry v12/v13) — carte de The Last Horizon en plein écran, par-dessus Foundry */
import { editSurface, surfaceURLs } from "./illustrations.js?v=2.8.1";
const MOD = "carte-stellaire-manhwa";
const SOCKET = `module.${MOD}`;
let overlay = null, frame = null, frameReady = false, pending = [];
let suspended = false, fleetDirty = false, focusTimer;
let editingSurface = false, surfaceDirty = false;

function wbApi() { const m = game.modules.get("last-horizon-worldbook"); return m?.active ? m.api : null; }
function wbOk() { const a = wbApi(); if (!a?.open) return false; if (game.user.isGM) return true; if (a.canOpen) return !!a.canOpen(); try { return !!game.settings.get("last-horizon-worldbook", "playersCanOpen"); } catch (e) { return true; } }
/* 1.11 — Flotte : les Groupes MJ viennent de la Fiche (MANHWA.gmGroups) */
function gmGroupsInfo() { let list = [], mine = []; try { const G = globalThis.MANHWA?.gmGroups; list = (G?.list?.() || []).map(g => ({ id: g.id, name: g.name, color: g.color })); mine = game.user.isGM ? [] : (G?.ofUser?.(game.user) || []).map(g => g.id); } catch (e) { console.debug("carte-stellaire-manhwa", e); } return { groups: list, mine }; }
function fleetMsg() { return { type: "fleet", fleet: game.settings.get(MOD, "fleet") || { units: {}, fog: true }, isGM: game.user.isGM, ...gmGroupsInfo() }; }
function canOpen() { return game.user.isGM || game.settings.get(MOD, "playersCanOpen"); }
function post(msg) { if (!frame?.contentWindow) return; if (!frameReady && msg.type !== "init") { pending.push(msg); return; } frame.contentWindow.postMessage({ src: "csm-host", ...msg }, "*"); }

/* La carte reste en mémoire. Seules les commandes (vue et voyage) sont
 * mises en file. Les données se relisent au dernier moment, une seule
 * fois, même après de nombreuses modifications pendant la fermeture. */
function isShown() { return isOpen() && !overlay.classList.contains("min"); }
function refreshFleet() {
  if (!frameReady || fleetDirty) return;
  fleetDirty = true;
  if (isShown()) queueMicrotask(flushFleet);
}
function flushFleet() {
  if (!fleetDirty || !isShown()) return;
  fleetDirty = false;
  post(fleetMsg());
}
function refreshSurfaces() {
  if (!frameReady) return;
  surfaceDirty = !isShown();
  if (!surfaceDirty) post({ type: "surface-images", surfaceImages: surfaceURLs() });
}
function syncVisibility() {
  if (!isShown()) {
    clearTimeout(focusTimer);
    if (frameReady && !suspended) post({ type: "hidden" });
    suspended = true;
    return;
  }
  if (!frameReady) return;
  flushFleet();
  if (surfaceDirty) refreshSurfaces();
  if (suspended) post({ type: "visible" });
  suspended = false;
  pending.splice(0).forEach(post);
}
function focusSoon() {
  clearTimeout(focusTimer);
  focusTimer = setTimeout(() => {
    if (!isShown()) return;
    try { frame?.contentWindow?.focus(); } catch (e) { frame?.focus(); }
  }, 50);
}

function build() {
  overlay = document.createElement("div");
  overlay.id = "csm-overlay";
  overlay.addEventListener("contextmenu", ev => ev.preventDefault(), true);
  frame = document.createElement("iframe");
  frame.className = "csm-frame";
  frame.title = "Carte stellaire";
  frame.setAttribute("allow", "fullscreen; autoplay");
  frame.src = `modules/${MOD}/app/carte.html?v=${game.modules.get(MOD)?.version ?? ""}`;
  overlay.appendChild(frame);
  const ctl = document.createElement("div");
  ctl.className = "csm-ctl";
  ctl.innerHTML = `<button type="button" data-c="min" aria-label="Réduire la carte" data-tooltip="Réduire"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15h14"/></svg></button>
    <button type="button" data-c="quit" aria-label="Fermer la carte" data-tooltip="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>`;
  const bar = document.createElement("div"); bar.className = "csm-bar"; bar.dataset.c = "restore"; bar.dataset.tooltip = "Rétablir la carte";
  bar.innerHTML = `<i class="ic fa-solid fa-star-and-crescent"></i><b>Carte stellaire</b><span class="hint">Agrandir</span><i class="up fa-solid fa-up-right-and-down-left-from-center"></i><button type="button" class="x" data-c="quit" aria-label="Fermer la carte" data-tooltip="Fermer"><i class="fa-solid fa-xmark"></i></button>`;
  const act = ev => { const b = ev.target.closest("[data-c]"); if (!b) return; ev.preventDefault(); ev.stopPropagation(); const c = b.dataset.c; if (c === "min") minimize(true); else if (c === "restore") minimize(false); else if (c === "quit") close(); };
  ctl.addEventListener("click", act); bar.addEventListener("click", act); bar.addEventListener("contextmenu", ev => { ev.preventDefault(); close(); });
  overlay.append(ctl, bar);
  document.body.appendChild(overlay);
}
function minimize(on) {
  if (!isOpen() || overlay.classList.contains("min") === on) return;
  overlay.classList.toggle("min", on);
  overlay.classList.toggle("ms-fs-min-ext", on);
  if (on) overlay.dataset.minAt = Date.now();
  else for (const v of ["--ms-fs-x", "--ms-fs-w", "--ms-fs-b"]) overlay.style.removeProperty(v);
  try { globalThis.msFsLayout?.(); } catch (e) { console.debug("carte-stellaire-manhwa", e); }
  document.body.classList.toggle("csm-open", !on);
  syncVisibility();
  if (!on) focusSoon();
}

function open(goto) {
  if (!overlay) build();
  if (overlay.classList.contains("min")) minimize(false);
  else {
    overlay.classList.add("open");
    document.body.classList.add("csm-open");
    syncVisibility();
    focusSoon();
  }
  if (goto) post({ type: "goto", lvl: goto.lvl, view: goto.view });
}
function close() {
  if (!isOpen()) return;
  overlay.classList.remove("open", "min", "ms-fs-min-ext"); try { globalThis.msFsLayout?.(); } catch (e) { console.debug("carte-stellaire-manhwa", e); }
  document.body.classList.remove("csm-open");
  syncVisibility();
}
function isOpen() { return !!overlay?.classList.contains("open"); }

async function showEditor(data) {
  if (!game.user.isGM || !isShown() || editingSurface) return;
  editingSurface = frame.inert = true;
  document.body.classList.add("csm-editing");
  clearTimeout(focusTimer);
  try { await editSurface(data); }
  catch (error) {
    console.error(MOD, error);
    ui.notifications.error("Impossible de modifier l’illustration de surface.");
  } finally {
    editingSurface = frame.inert = false;
    document.body.classList.remove("csm-editing");
    focusSoon();
  }
}

window.addEventListener("message", (ev) => {
  const d = ev.data;
  if (!d || d.src !== "csm" || !frame || ev.source !== frame.contentWindow) return;
  switch (d.type) {
    case "ready": {
      frameReady = true;
      suspended = false;
      fleetDirty = false;
      surfaceDirty = false;
      post({ ...fleetMsg(), type: "init", wb: wbOk(), group: null, surfaceImages: surfaceURLs() });
      syncVisibility();
      break;
    }
    case "close": close(); break;
    case "edit-surface":
      if (ev.origin === new URL(frame.src).origin) showEditor(d);
      break;
    case "set-group": break;
    case "set-fleet":
      if (game.user.isGM && d.fleet) game.settings.set(MOD, "fleet", d.fleet);
      break;
    case "show-trip":
      if (!game.user.isGM) break;
      game.socket.emit(SOCKET, { type: "show-trip", gid: d.gid, trip: d.trip });
      ui.notifications?.info("Voyage montré aux joueurs.");
      break;
    case "show":
      if (!game.user.isGM) break;
      game.socket.emit(SOCKET, { type: "show", lvl: d.lvl, view: d.view });
      ui.notifications?.info("Carte stellaire montrée aux joueurs.");
      break;
    case "open-world": {
      const api = wbApi(); if (!api?.open || !wbOk()) break;
      close(); api.open(d.world);
      break;
    }
  }
});

Hooks.once("init", () => {
  game.settings.register(MOD, "surfaceImages", {
    scope: "world", config: false, type: Object, default: {},
    onChange: refreshSurfaces
  });
  game.settings.register(MOD, "playersCanOpen", {
    name: "Les joueurs peuvent ouvrir la carte",
    hint: "Si désactivé, seul le MJ voit le bouton (« Montrer aux joueurs » ouvre quand même la carte chez eux).",
    scope: "world", config: true, type: Boolean, default: true,
    onChange: () => ui.controls?.render?.(true)
  });
  game.settings.register(MOD, "group", {
    scope: "world", config: false, type: Object, default: {},
    onChange: () => {}
  });
  game.settings.register(MOD, "fleet", {
    scope: "world", config: false, type: Object, default: { units: {}, fog: true },
    onChange: refreshFleet
  });
  game.modules.get(MOD).api = { open, close, isOpen, show: (lvl, view) => { if (game.user.isGM) game.socket.emit(SOCKET, { type: "show", lvl, view }); } };
});

Hooks.once("ready", () => {
  game.socket.on(SOCKET, (d, userId) => {
    const from = userId ? game.users.get(userId) : null;
    if (from && !from.isGM) return;
    if (d?.type === "show" && !game.user.isGM) open({ lvl: d.lvl, view: d.view });
    if (d?.type === "show-trip" && !game.user.isGM) { open(); post({ type: "play-trip", gid: d.gid, trip: d.trip }); }
  });
  Hooks.on("manhwaGmGroups", refreshFleet);
  /* migration : l'ancien marqueur « Groupe » devient la position du premier Groupe MJ */
  if (game.user.isGM) { try { const f = game.settings.get(MOD, "fleet") || {}; const g = game.settings.get(MOD, "group") || {};
    if (!Object.keys(f.units || {}).length && g.loc) { const gid = gmGroupsInfo().groups[0]?.id || "_main"; const pos = { ...g.loc, x: +g.x, y: +g.y }; const seen = { g: {}, s: {}, p: {} }; if (pos.eos) seen.g.eos = 1; if (pos.gal) seen.g[pos.gal] = 1; if (pos.sys) seen.s[`${pos.gal}|${pos.sys}`] = 1;
      game.settings.set(MOD, "fleet", { fog: true, units: { [gid]: { kind: g.icon === "ship" || !g.icon ? "ship" : "pos", model: "navette", icon: g.icon === "ship" ? "compass" : g.icon, name: g.label && g.label !== "GROUPE" ? g.label : "", color: g.color && g.color !== "#ffd070" ? g.color : "", pub: true, hidden: !!g.hidden, boxOff: !!g.boxOff, spd: 1, pos, seen } } }); } } catch (e) { console.warn("Carte stellaire : migration du groupe", e); } }
  document.addEventListener("keydown", (e) => { if (!editingSurface && e.key === "Escape" && isOpen() && !overlay.classList.contains("min") && document.activeElement !== frame) { e.stopPropagation(); e.preventDefault(); close(); } }, true);
});

/* Bouton dans les contrôles de scène (v13 : notes ; v12 : tableau) */
Hooks.on("getSceneControlButtons", (controls) => {
  if (!canOpen()) return;
  const tool = {
    name: "csm-open", title: "Carte stellaire", icon: "fa-solid fa-star-and-crescent", button: true, order: 98
  };
  const toggle = () => (isOpen() && !overlay.classList.contains("min") ? close() : open());
  if (Array.isArray(controls)) {
    tool.onClick = toggle;
    const notes = controls.find(c => c.name === "notes") || controls[0];
    notes.tools.push(tool);
  } else {
    tool.onChange = toggle;
    const notes = controls.notes || controls.tokens;
    if (notes) notes.tools["csm-open"] = tool;
  }
});
