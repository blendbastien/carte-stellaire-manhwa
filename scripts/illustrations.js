/* Le réglage conserve le chemin donné par Foundry. Il est résolu dans la
 * page du monde, avant l'envoi à la carte dont le dossier est différent. */
const MOD = "carte-stellaire-manhwa";
const images = () => game.settings.get(MOD, "surfaceImages") || {};

function resolveImage(path) {
  if (typeof path !== "string" || !path.trim()) return "";
  try {
    const url = new URL(path.trim(), document.baseURI);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch { /* L'éditeur indiquera que le chemin n'est pas valide. */ }
  return "";
}

export function surfaceURLs() {
  const urls = {};
  for (const [key, path] of Object.entries(images())) {
    const url = resolveImage(path);
    if (url && validKey(key)) urls[key] = url;
  }
  return urls;
}

function validKey(key) {
  return typeof key === "string" && /^[01]\|[^.|]*\|[^.|]*\|[^.|]+\|\d*$/.test(key);
}

function fields() {
  // Foundry 13 exige un HTMLDivElement pour le contenu DOM de DialogV2.
  // Garder les sélecteurs sur un enfant si le dialogue en extrait le contenu.
  const content = document.createElement("div");
  const section = document.createElement("section");
  content.append(section);
  section.className = "csm-image-fields";
  section.style.setProperty("--csm-ratio", String(window.innerWidth / window.innerHeight));
  section.innerHTML = `
    <div class="csm-image-preview"><img alt=""><strong></strong></div>
    <div class="csm-image-source">
      <input type="text" name="path" autocomplete="off" spellcheck="false"
        aria-label="Chemin de l’image ou URL" placeholder="Chemin Foundry ou URL de l’image">
      <button type="button" data-pick aria-label="Choisir une image" title="Choisir une image">
        <i class="fa-solid fa-folder-open"></i>
      </button>
    </div>
    <div class="csm-image-foot">
      <span role="status" aria-live="polite"></span>
      <button type="button" data-reset title="Rétablir l’illustration d’origine">
        <i class="fa-solid fa-rotate-left"></i> Image d’origine
      </button>
    </div>`;
  return content;
}

function setup(root, body, original, path) {
  const input = root.querySelector('input[name="path"]');
  const status = root.querySelector('[role="status"]');
  const reset = root.querySelector("[data-reset]");
  const save = root.querySelector('[data-action="save"]');
  root.querySelector(".csm-image-preview strong").textContent = body;
  input.value = path;
  let timer, loading;
  function state(text, ready, error = false) {
    status.textContent = text;
    status.classList.toggle("error", error);
    input.setCustomValidity(ready ? "" : text);
    if (save) save.disabled = !ready;
  }
  function preview(delay = 0) {
    clearTimeout(timer);
    if (loading) loading.onload = loading.onerror = null;
    const value = input.value.trim(), url = value ? resolveImage(value) : original;
    reset.disabled = !value;
    if (!url) return state("Chemin invalide", false, true);
    state(value ? "Chargement…" : "Illustration du module", !value);
    timer = setTimeout(() => {
      if (!input.isConnected) return;
      const image = loading = new Image();
      image.alt = "";
      image.onload = () => {
        root.querySelector(".csm-image-preview img").replaceWith(image);
        state(value ? "Illustration personnalisée" : "Illustration du module", true);
      };
      image.onerror = () => state("Image introuvable", !value, true);
      image.src = url;
    }, delay);
  }
  function choose(value) {
    input.value = value;
    preview();
  }
  input.addEventListener("input", () => preview(350));
  reset.addEventListener("click", () => choose(""));
  root.querySelector("[data-pick]").addEventListener("click", async () => {
    if (!game.user.isGM) return;
    try {
      const Picker = foundry.applications.apps.FilePicker.implementation;
      const picker = new Picker({ type: "image", current: input.value.trim(), callback: choose });
      await picker.render(true);
      picker.element?.classList?.add("csm-image-picker");
    } catch (error) {
      console.error(MOD, error);
      state("Sélecteur indisponible", input.validity.valid, true);
    }
  });
  preview();
}

export async function editSurface({ key, body, original }) {
  if (!game.user.isGM || !validKey(key) || !/^[a-z]+$/.test(original)) return;
  const before = images()[key] || "";
  const local = new URL(`modules/${MOD}/assets/paysages/${original}.webp`, document.baseURI).href;
  const result = await foundry.applications.api.DialogV2.wait({
    window: { title: "Illustration de surface", icon: "fa-solid fa-image" },
    position: { width: Math.min(484, window.innerWidth - 16) },
    classes: ["csm-image-dialog"], modal: false, rejectClose: false, content: fields(),
    render: (_event, dialog) => setup(dialog.element, body, local, before),
    buttons: [
      {
        action: "save", label: "Enregistrer", icon: "fa-solid fa-check", default: true,
        callback: (_event, button) => {
          const field = button.form.elements.path;
          return field.validity.valid ? { path: field.value.trim() } : null;
        }
      },
      { action: "cancel", label: "Annuler", icon: "fa-solid fa-xmark" }
    ]
  });
  if (!game.user.isGM || typeof result?.path !== "string" || result.path === before) return;
  const current = { ...images() };
  if (result.path) {
    if (!resolveImage(result.path)) return;
    current[key] = result.path;
  } else delete current[key];
  await game.settings.set(MOD, "surfaceImages", current);
}
