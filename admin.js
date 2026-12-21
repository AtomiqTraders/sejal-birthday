/* ==========================================================================
   Admin Panel Controller — Controls Photos, Music, Words, Countdown & Gates
   ========================================================================== */

let draft = null;

document.addEventListener("DOMContentLoaded", async () => {
  draft = await window.SiteStore.loadConfig();

  initLoginGate();
  initTabs();
  bindStaticEditors();
  bindPhotoManager();
  bindMusicManager();
  bindChallengeAndGiftEditors();
  bindPublishAndSecurity();
});

/* --------------------------------------------------------------------------
   1. Passcode Lock Screen
   -------------------------------------------------------------------------- */
function initLoginGate() {
  const lockEl = document.getElementById("admin-lock");
  const appEl = document.getElementById("admin-app");
  const form = document.getElementById("login-form");
  const input = document.getElementById("passcode-input");
  const errEl = document.getElementById("login-error");

  const unlock = () => {
    lockEl.classList.add("hidden");
    appEl.classList.remove("hidden");
    populateAllFields();
  };

  if (sessionStorage.getItem("adminUnlocked") === "1") {
    unlock();
    return;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const expected = String(draft.adminPasscode || "1402");
    if (input.value.trim() === expected) {
      sessionStorage.setItem("adminUnlocked", "1");
      errEl.textContent = "";
      unlock();
    } else {
      errEl.textContent = "Incorrect passcode. Please try again.";
      input.select();
    }
  });
}

/* --------------------------------------------------------------------------
   2. Sidebar Tabs
   -------------------------------------------------------------------------- */
function initTabs() {
  const btns = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".panel");

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      btns.forEach((b) => b.classList.toggle("active", b === btn));
      panels.forEach((p) => p.classList.toggle("active", p.id === `tab-${target}`));
    });
  });
}

/* --------------------------------------------------------------------------
   3. Populate & Save Form Fields
   -------------------------------------------------------------------------- */
function populateAllFields() {
  // Names & Branding
  val("in-her-name", draft.names.herName);
  val("in-my-name", draft.names.myName);
  val("in-brand-logo", draft.names.brandLogo);

  // Welcome & Hero
  val("in-welcome-kicker", draft.welcome.kicker);
  val("in-welcome-sub", draft.welcome.subtitle);
  val("in-hero-badge", draft.hero.badge);
  val("in-hero-prefix", draft.hero.titlePrefix);
  val("in-hero-sub", draft.hero.subtitle);

  // Letter
  val("in-letter-heading", draft.letter.heading);
  val("in-letter-date", draft.letter.headerDate);
  val("in-letter-salutation", draft.letter.salutation);
  val("in-letter-signoff", draft.letter.signoff);
  val("in-letter-paragraphs", (draft.letter.paragraphs || []).join("\n\n"));
  val("in-letter-signature", draft.letter.signature);

  // Finale
  val("in-finale-heading", draft.finale.heading);
  val("in-finale-note", draft.finale.footerNote);
  val("in-finale-msg", draft.finale.message);

  // Countdown
  val("in-cd-month", draft.countdown.month);
  val("in-cd-day", draft.countdown.day);
  val("in-cd-hour", draft.countdown.hour ?? 0);
  val("in-cd-minute", draft.countdown.minute ?? 0);
  val("in-cd-heading", draft.countdown.heading);
  val("in-cd-subtitle", draft.countdown.subtitle);
  val("in-cd-banner-title", draft.countdown.bannerTitle);
  val("in-cd-banner-msg", draft.countdown.bannerMessage);
  updateCountdownNote();

  // Music
  val("in-music-title", draft.music.title);
  val("in-music-sub", draft.music.subtitle);
  val("in-music-mode", draft.music.mode || "auto");
  val("in-music-url", draft.music.src.startsWith("data:") ? "" : draft.music.src);
  updateMusicStatus();

  // Challenges & Gift Box
  document.getElementById("in-require-challenges").checked =
    draft.requireChallenges !== false;
  val("in-c0-hearts", draft.challenges.slide1TargetHearts);
  val("in-c2-views", draft.challenges.slide3RequiredViews);
  val("in-quiz-prompt", draft.challenges.slide2Quiz.prompt);
  val("in-quiz-opt0", draft.challenges.slide2Quiz.options[0] || "");
  val("in-quiz-opt1", draft.challenges.slide2Quiz.options[1] || "");
  val("in-quiz-opt2", draft.challenges.slide2Quiz.options[2] || "");
  val("in-quiz-opt3", draft.challenges.slide2Quiz.options[3] || "");
  val("in-quiz-correct", String(draft.challenges.slide2Quiz.correctIndex ?? 0));
  val("in-quiz-hint", draft.challenges.slide2Quiz.hint || "");
  val("in-gift-badge", draft.giftBox.badge);

  // Security
  val("in-admin-passcode", draft.adminPasscode);

  renderPhotoAdminList();
  renderSurprisesList();
}

function collectFormIntoDraft() {
  draft.names.herName = get("in-her-name") || "Sejal";
  draft.names.myName = get("in-my-name") || "Ankush";
  draft.names.brandLogo = get("in-brand-logo") || "S ♥ A";

  draft.welcome.kicker = get("in-welcome-kicker");
  draft.welcome.subtitle = get("in-welcome-sub");
  draft.hero.badge = get("in-hero-badge");
  draft.hero.titlePrefix = get("in-hero-prefix");
  draft.hero.subtitle = get("in-hero-sub");

  draft.letter.heading = get("in-letter-heading");
  draft.letter.headerDate = get("in-letter-date");
  draft.letter.salutation = get("in-letter-salutation");
  draft.letter.signoff = get("in-letter-signoff");
  draft.letter.paragraphs = get("in-letter-paragraphs")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  draft.letter.signature = get("in-letter-signature");

  draft.finale.heading = get("in-finale-heading");
  draft.finale.footerNote = get("in-finale-note");
  draft.finale.message = get("in-finale-msg");

  draft.countdown.month = clamp(Number(get("in-cd-month")), 1, 12);
  draft.countdown.day = clamp(Number(get("in-cd-day")), 1, 31);
  draft.countdown.hour = clamp(Number(get("in-cd-hour")), 0, 23);
  draft.countdown.minute = clamp(Number(get("in-cd-minute")), 0, 59);
  draft.countdown.heading = get("in-cd-heading");
  draft.countdown.subtitle = get("in-cd-subtitle");
  draft.countdown.bannerTitle = get("in-cd-banner-title");
  draft.countdown.bannerMessage = get("in-cd-banner-msg");

  draft.music.title = get("in-music-title");
  draft.music.subtitle = get("in-music-sub");
  draft.music.mode = get("in-music-mode");
  const typedUrl = get("in-music-url").trim();
  if (typedUrl) {
    draft.music.src = typedUrl;
  }

  draft.requireChallenges = document.getElementById("in-require-challenges").checked;
  draft.challenges.slide1TargetHearts = clamp(Number(get("in-c0-hearts")), 1, 15);
  draft.challenges.slide3RequiredViews = clamp(Number(get("in-c2-views")), 1, 12);
  draft.challenges.slide2Quiz.prompt = get("in-quiz-prompt");
  draft.challenges.slide2Quiz.options = [
    get("in-quiz-opt0"),
    get("in-quiz-opt1"),
    get("in-quiz-opt2"),
    get("in-quiz-opt3")
  ];
  draft.challenges.slide2Quiz.correctIndex = Number(get("in-quiz-correct")) || 0;
  draft.challenges.slide2Quiz.hint = get("in-quiz-hint");
  draft.giftBox.badge = get("in-gift-badge");

  const newPass = get("in-admin-passcode").trim();
  if (newPass) {
    draft.adminPasscode = newPass;
  }
}

function bindStaticEditors() {
  document.getElementById("save-all-btn").addEventListener("click", saveDraft);
  ["in-cd-month", "in-cd-day", "in-cd-hour", "in-cd-minute"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => {
      draft.countdown.month = clamp(Number(get("in-cd-month")), 1, 12);
      draft.countdown.day = clamp(Number(get("in-cd-day")), 1, 31);
      draft.countdown.hour = clamp(Number(get("in-cd-hour")), 0, 23);
      draft.countdown.minute = clamp(Number(get("in-cd-minute")), 0, 59);
      updateCountdownNote();
    });
  });
}

function updateCountdownNote() {
  const { month, day, hour, minute } = draft.countdown;
  const now = new Date();
  let target = new Date(now.getFullYear(), month - 1, day, hour || 0, minute || 0, 0);
  if (target <= now) {
    target = new Date(now.getFullYear() + 1, month - 1, day, hour || 0, minute || 0, 0);
  }
  document.getElementById(
    "cd-preview-note"
  ).textContent = `Next countdown target: ${target.toLocaleString()}`;
}

async function saveDraft() {
  collectFormIntoDraft();
  await window.SiteStore.saveConfig(draft);
  showToast("Saved! Open Preview Live Site to see your changes.");
}

/* --------------------------------------------------------------------------
   4. Photo Gallery Manager
   -------------------------------------------------------------------------- */
function bindPhotoManager() {
  const fileInput = document.getElementById("new-photo-file");
  const urlInput = document.getElementById("new-photo-url");
  const dateInput = document.getElementById("new-photo-date");
  const titleInput = document.getElementById("new-photo-title");
  const descInput = document.getElementById("new-photo-desc");

  document.getElementById("add-photo-btn").addEventListener("click", async () => {
    let src = urlInput.value.trim();
    const file = fileInput.files && fileInput.files[0];

    if (file) {
      showToast("Optimizing photo...");
      src = await window.SiteStore.compressImageFile(file);
    }

    if (!src) {
      showToast("Please upload an image file or paste an image URL.");
      return;
    }

    const nextIdx = draft.gallery.items.length + 1;
    draft.gallery.items.push({
      id: `mem-${Date.now()}`,
      src,
      date: dateInput.value.trim() || `Chapter ${nextIdx}`,
      title: titleInput.value.trim() || `Memory ${nextIdx}`,
      description: descInput.value.trim() || "A moment I never want to forget."
    });

    fileInput.value = "";
    urlInput.value = "";
    dateInput.value = "";
    titleInput.value = "";
    descInput.value = "";

    renderPhotoAdminList();
    await window.SiteStore.saveConfig(draft);
    showToast("Photo added and saved!");
  });
}

function renderPhotoAdminList() {
  const container = document.getElementById("admin-photo-list");
  container.innerHTML = "";

  draft.gallery.items.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "photo-item-card";
    card.innerHTML = `
      <img class="photo-item-thumb" src="${escapeAttr(item.src)}" alt="${escapeAttr(item.title)}" />
      <div>
        <div class="card-grid two">
          <div class="field">
            <label>Chapter / Date</label>
            <input type="text" data-pfield="date" value="${escapeAttr(item.date)}" />
          </div>
          <div class="field">
            <label>Title</label>
            <input type="text" data-pfield="title" value="${escapeAttr(item.title)}" />
          </div>
        </div>
        <div class="field">
          <label>Caption</label>
          <input type="text" data-pfield="description" value="${escapeAttr(item.description)}" />
        </div>
        <div class="photo-item-actions">
          <label class="btn btn-outline">
            Replace Image
            <input type="file" accept="image/*" class="hidden" data-replace-file="${idx}" />
          </label>
          <button class="btn btn-outline" type="button" data-move-up="${idx}" ${idx === 0 ? "disabled" : ""}>&uarr; Up</button>
          <button class="btn btn-outline" type="button" data-move-down="${idx}" ${idx === draft.gallery.items.length - 1 ? "disabled" : ""}>&darr; Down</button>
          <button class="btn btn-danger" type="button" data-delete-photo="${idx}">Delete</button>
        </div>
      </div>
    `;

    card.querySelectorAll("[data-pfield]").forEach((inp) => {
      inp.addEventListener("input", () => {
        item[inp.dataset.pfield] = inp.value;
      });
    });

    card.querySelector("[data-replace-file]").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      item.src = await window.SiteStore.compressImageFile(file);
      renderPhotoAdminList();
      await window.SiteStore.saveConfig(draft);
      showToast("Photo replaced & saved!");
    });

    card.querySelector("[data-move-up]").addEventListener("click", () => {
      if (idx === 0) return;
      [draft.gallery.items[idx - 1], draft.gallery.items[idx]] = [
        draft.gallery.items[idx],
        draft.gallery.items[idx - 1]
      ];
      renderPhotoAdminList();
    });

    card.querySelector("[data-move-down]").addEventListener("click", () => {
      if (idx >= draft.gallery.items.length - 1) return;
      [draft.gallery.items[idx + 1], draft.gallery.items[idx]] = [
        draft.gallery.items[idx],
        draft.gallery.items[idx + 1]
      ];
      renderPhotoAdminList();
    });

    card.querySelector("[data-delete-photo]").addEventListener("click", () => {
      draft.gallery.items.splice(idx, 1);
      renderPhotoAdminList();
    });

    container.appendChild(card);
  });
}

/* --------------------------------------------------------------------------
   5. Music Manager
   -------------------------------------------------------------------------- */
function bindMusicManager() {
  const fileInput = document.getElementById("in-music-file");
  const clearBtn = document.getElementById("clear-custom-audio-btn");

  fileInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    showToast("Loading audio file...");
    const dataUrl = await window.SiteStore.readFileAsDataURL(file);
    draft.music.src = dataUrl;
    draft.music.mode = "custom";
    val("in-music-mode", "custom");
    val("in-music-url", "");
    updateMusicStatus(file.name);
    await window.SiteStore.saveConfig(draft);
    showToast("Music uploaded & saved!");
  });

  clearBtn.addEventListener("click", async () => {
    draft.music.src = "";
    draft.music.mode = "synth";
    val("in-music-mode", "synth");
    val("in-music-url", "");
    updateMusicStatus();
    await window.SiteStore.saveConfig(draft);
    showToast("Audio reset to Built-in Music Box.");
  });
}

function updateMusicStatus(filename) {
  const preview = document.getElementById("admin-audio-preview");
  const status = document.getElementById("music-file-status");
  if (draft.music.src) {
    preview.src = draft.music.src;
    preview.classList.remove("hidden");
  } else {
    preview.removeAttribute("src");
    preview.classList.add("hidden");
  }
  if (draft.music.src && draft.music.src.startsWith("data:")) {
    status.textContent = filename
      ? `Uploaded audio active: ${filename}`
      : "Custom uploaded audio is currently saved.";
  } else {
    status.textContent = draft.music.src
      ? `Current source: ${draft.music.src}`
      : "Using built-in Birthday Music Box (no external MP3 needed).";
  }
}

/* --------------------------------------------------------------------------
   6. Surprises Manager
   -------------------------------------------------------------------------- */
function bindChallengeAndGiftEditors() {
  document.getElementById("add-surprise-btn").addEventListener("click", () => {
    draft.giftBox.surprises.push({
      title: "New Birthday Wish",
      message: "Write your special surprise note here..."
    });
    renderSurprisesList();
  });
}

function renderSurprisesList() {
  const list = document.getElementById("admin-surprises-list");
  list.innerHTML = "";

  draft.giftBox.surprises.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "surprise-item";
    row.innerHTML = `
      <div class="field">
        <label>Surprise ${idx + 1} Title</label>
        <input type="text" data-sfield="title" value="${escapeAttr(item.title)}" />
      </div>
      <div class="field">
        <label>Surprise ${idx + 1} Message</label>
        <textarea rows="2" data-sfield="message">${escapeHtml(item.message)}</textarea>
      </div>
      <button class="btn btn-danger" type="button" data-del-surprise="${idx}">Remove Surprise</button>
    `;

    row.querySelectorAll("[data-sfield]").forEach((el) => {
      el.addEventListener("input", () => {
        item[el.dataset.sfield] = el.value;
      });
    });

    row.querySelector("[data-del-surprise]").addEventListener("click", () => {
      draft.giftBox.surprises.splice(idx, 1);
      renderSurprisesList();
    });

    list.appendChild(row);
  });
}

/* --------------------------------------------------------------------------
   7. Publish Export & Reset
   -------------------------------------------------------------------------- */
function bindPublishAndSecurity() {
  document.getElementById("export-config-btn").addEventListener("click", async () => {
    collectFormIntoDraft();
    await window.SiteStore.saveConfig(draft);

    const content = window.SiteStore.buildExportFileContent(draft);
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site-config.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded site-config.js! Replace data/site-config.js to publish.");
  });

  document.getElementById("reset-defaults-btn").addEventListener("click", async () => {
    if (!confirm("Reset all words, photos, music, and countdown to defaults?")) return;
    draft = await window.SiteStore.resetConfig();
    populateAllFields();
    showToast("Reset to default settings.");
  });
}

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
function val(id, v) {
  const el = document.getElementById(id);
  if (el) el.value = v ?? "";
}

function get(id) {
  const el = document.getElementById(id);
  return el ? el.value : "";
}

function clamp(num, min, max) {
  if (Number.isNaN(num)) return min;
  return Math.min(max, Math.max(min, num));
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3400);
}
