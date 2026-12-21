/* ==========================================================================
   Sejal's Birthday Slide Experience & Challenge Engine (by Ankush)
   ========================================================================== */

let siteConfig = null;
let musicController = null;

document.addEventListener("DOMContentLoaded", async () => {
  siteConfig = await window.SiteStore.loadConfig();

  hydrateContent(siteConfig);
  initWelcomeOverlay();
  initFloatingHearts();
  initMusicPlayer(siteConfig.music);
  initCountdown(siteConfig.countdown);

  const slideEngine = initSlideEngine(siteConfig);
  initChallengesAndInteractions(siteConfig, slideEngine);
});

/* --------------------------------------------------------------------------
   1. Hydrate DOM from SiteStore Config
   -------------------------------------------------------------------------- */
function hydrateContent(cfg) {
  document.title = `Happy Birthday ${cfg.names.herName} | From ${cfg.names.myName}`;

  const brandEl = document.getElementById("brand-logo");
  brandEl.innerHTML = escapeHtml(cfg.names.brandLogo).replace(
    /♥|&hearts;/g,
    "<span>&hearts;</span>"
  );

  // Welcome overlay
  setText("welcome-kicker", cfg.welcome.kicker);
  document.getElementById("welcome-title").innerHTML = `${escapeHtml(
    cfg.welcome.titlePrefix
  )} <span>${escapeHtml(cfg.names.herName)}</span>`;
  setText("welcome-sub", cfg.welcome.subtitle);

  // Hero (Slide 1)
  setText("hero-badge", cfg.hero.badge);
  setText("hero-title-prefix", cfg.hero.titlePrefix);
  setText("hero-her-name", cfg.names.herName);
  setText("hero-subtitle", cfg.hero.subtitle);

  // Countdown (Slide 2)
  setText("countdown-tag", cfg.countdown.tag);
  setText("countdown-heading", cfg.countdown.heading);
  setText("countdown-subtitle", cfg.countdown.subtitle);
  setText("banner-title", `\uD83C\uDF89 ${cfg.countdown.bannerTitle} \uD83C\uDF89`);
  setText("banner-message", cfg.countdown.bannerMessage);

  // Gallery (Slide 3)
  setText("gallery-tag", cfg.gallery.tag);
  setText("gallery-heading", cfg.gallery.heading);
  setText("gallery-subtitle", cfg.gallery.subtitle);
  renderGalleryGrid(cfg.gallery.items);

  // Love Letter (Slide 4)
  setText("letter-tag", cfg.letter.tag);
  setText("letter-heading", cfg.letter.heading);
  setText("letter-subtitle", cfg.letter.subtitle);
  setText("env-to-name", cfg.names.herName);
  setText("env-from-name", cfg.names.myName);
  setText("letter-header-date", cfg.letter.headerDate);
  setText("letter-salutation", cfg.letter.salutation);
  setText("letter-signoff-text", cfg.letter.signoff);
  setText("letter-signature", cfg.letter.signature);

  const letterBody = document.getElementById("letter-body");
  letterBody.innerHTML = "";
  (cfg.letter.paragraphs || []).forEach((text) => {
    if (!text.trim()) return;
    const p = document.createElement("p");
    p.textContent = text;
    letterBody.appendChild(p);
  });

  // Gift Box (Slide 5)
  setText("gift-tag", cfg.giftBox.tag);
  setText("gift-heading", cfg.giftBox.heading);
  setText("gift-subtitle", cfg.giftBox.subtitle);
  setText("gift-badge", cfg.giftBox.badge);

  // Finale (Slide 6)
  setText("finale-tag", cfg.finale.tag);
  setText("finale-heading", cfg.finale.heading);
  setText("finale-message", cfg.finale.message);
  setText("stat-photos", String(cfg.gallery.items.length));
  setText("stat-surprises", String(cfg.giftBox.surprises.length));
  setText("stat-author", cfg.names.myName);
  setText("footer-my-name", cfg.names.myName);
  setText("footer-her-name", cfg.names.herName);
  setText("finale-footer-note", cfg.finale.footerNote);
}

function renderGalleryGrid(items) {
  const grid = document.getElementById("gallery-grid");
  grid.innerHTML = "";

  items.forEach((item, idx) => {
    const figure = document.createElement("figure");
    figure.className = "photo-card";
    figure.dataset.index = String(idx);
    figure.tabIndex = 0;
    figure.setAttribute("role", "button");
    figure.setAttribute("aria-label", `View memory ${idx + 1}: ${item.title}`);

    figure.innerHTML = `
      <div class="photo-frame">
        <img src="${escapeAttr(item.src)}" alt="${escapeAttr(item.title)}" loading="lazy" />
      </div>
      <figcaption>
        <span class="photo-date">${escapeHtml(item.date)}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
      </figcaption>
    `;

    grid.appendChild(figure);
  });
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val ?? "";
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

/* --------------------------------------------------------------------------
   2. Welcome Overlay
   -------------------------------------------------------------------------- */
function initWelcomeOverlay() {
  const overlay = document.getElementById("welcome-overlay");
  const enterMusicBtn = document.getElementById("enter-with-music-btn");
  const enterSilentBtn = document.getElementById("enter-silent-btn");

  const dismiss = (startMusic) => {
    overlay.classList.add("fade-out");
    setTimeout(() => overlay.classList.add("hidden"), 620);
    if (startMusic && musicController) {
      musicController.play();
    }
  };

  enterMusicBtn.addEventListener("click", () => dismiss(true));
  enterSilentBtn.addEventListener("click", () => dismiss(false));
}

/* --------------------------------------------------------------------------
   3. Slide-by-Slide Navigation Engine
   -------------------------------------------------------------------------- */
function initSlideEngine(cfg) {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".step-dot"));
  const prevBtn = document.getElementById("prev-slide-btn");
  const nextBtn = document.getElementById("next-slide-btn");
  const counterEl = document.getElementById("slide-counter");
  const progressFill = document.getElementById("top-progress-fill");
  const hintEl = document.getElementById("nav-gate-hint");

  let current = 0;
  const requireGates = cfg.requireChallenges !== false;
  const completed = [false, false, false, false, false, true];

  if (!requireGates) {
    completed.fill(true);
  }

  function maxUnlockedIndex() {
    if (!requireGates) return slides.length - 1;
    let maxIdx = 0;
    for (let i = 0; i < slides.length - 1; i++) {
      if (completed[i]) {
        maxIdx = i + 1;
      } else {
        break;
      }
    }
    return maxIdx;
  }

  function updateChrome() {
    const maxUnlocked = maxUnlockedIndex();
    const isLast = current === slides.length - 1;
    const canAdvance = !isLast && (!requireGates || completed[current]);

    prevBtn.disabled = current === 0;
    nextBtn.disabled = !canAdvance;
    nextBtn.textContent =
      current === slides.length - 2 ? "Final Chapter \u2192" : "Next Chapter \u2192";

    counterEl.textContent = `${String(current + 1).padStart(2, "0")} / ${String(
      slides.length
    ).padStart(2, "0")}`;
    progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;

    if (isLast) {
      hintEl.textContent = `Happy Birthday, ${cfg.names.herName}!`;
      hintEl.classList.add("ready");
    } else if (canAdvance) {
      hintEl.textContent = "Unlocked! Click Next Chapter to continue";
      hintEl.classList.add("ready");
    } else {
      hintEl.textContent = "Complete this chapter's challenge to unlock Next";
      hintEl.classList.remove("ready");
    }

    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === current);
      dot.classList.toggle("unlocked", idx <= maxUnlocked);
      dot.classList.toggle("locked", idx > maxUnlocked);
    });
  }

  function goToSlide(targetIdx) {
    const maxUnlocked = maxUnlockedIndex();
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    if (targetIdx > maxUnlocked) return;
    if (targetIdx === current) return;

    const direction = targetIdx > current ? "anim-next" : "anim-prev";
    slides[current].classList.remove("active", "anim-next", "anim-prev");

    current = targetIdx;
    const nextSlide = slides[current];
    nextSlide.classList.add("active", direction);
    window.scrollTo({ top: 0, behavior: "smooth" });
    updateChrome();

    if (current === slides.length - 1) {
      launchConfetti(90);
    }
  }

  function unlockSlide(slideIdx) {
    if (completed[slideIdx]) return;
    completed[slideIdx] = true;
    updateChrome();
  }

  prevBtn.addEventListener("click", () => goToSlide(current - 1));
  nextBtn.addEventListener("click", () => goToSlide(current + 1));

  document.querySelectorAll("[data-slide-jump]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const idx = Number(el.dataset.slideJump);
      goToSlide(idx);
    });
  });

  updateChrome();

  return { goToSlide, unlockSlide, isUnlocked: (idx) => completed[idx] };
}

/* --------------------------------------------------------------------------
   4. Challenges, Lightbox, Envelope & Gift Box
   -------------------------------------------------------------------------- */
function initChallengesAndInteractions(cfg, slideEngine) {
  // --- Challenge 1: Heart Lock Tap ---
  const targetHearts = Math.max(1, Number(cfg.challenges.slide1TargetHearts) || 3);
  let tappedHearts = 0;
  const c0Card = document.getElementById("challenge-0");
  const c0Progress = document.getElementById("c0-progress");
  const c0Prompt = document.getElementById("c0-prompt");
  const c0Btn = document.getElementById("c0-tap-btn");

  const renderC0 = () => {
    c0Progress.textContent = `${tappedHearts} / ${targetHearts} Hearts`;
    c0Prompt.innerHTML = `Tap the glowing heart lock <strong>${targetHearts} times</strong> to begin your birthday journey!`;
  };
  renderC0();

  c0Btn.addEventListener("click", () => {
    if (tappedHearts < targetHearts) {
      tappedHearts += 1;
      c0Progress.textContent = `${tappedHearts} / ${targetHearts} Hearts`;
      if (tappedHearts >= targetHearts) {
        c0Progress.textContent = "Unlocked \u2713";
        c0Progress.classList.add("done");
        c0Card.classList.add("completed");
        c0Btn.querySelector(".heart-lock-label").textContent = "Journey Unlocked!";
        launchConfetti(60);
        slideEngine.unlockSlide(0);
      }
    }
  });

  // --- Challenge 2: Countdown Quiz ---
  const quiz = cfg.challenges.slide2Quiz;
  const c1Card = document.getElementById("challenge-1");
  const c1Status = document.getElementById("c1-status");
  const c1Prompt = document.getElementById("c1-prompt");
  const c1Options = document.getElementById("c1-options");
  const c1Feedback = document.getElementById("c1-feedback");

  c1Prompt.textContent = quiz.prompt;
  c1Options.innerHTML = "";

  quiz.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-opt";
    btn.textContent = optText;

    btn.addEventListener("click", () => {
      if (idx === Number(quiz.correctIndex)) {
        btn.classList.add("correct");
        c1Status.textContent = "Unlocked \u2713";
        c1Status.classList.add("done");
        c1Card.classList.add("completed");
        c1Feedback.textContent = "Correct! You know me so well \u2764";
        launchConfetti(65);
        slideEngine.unlockSlide(1);
      } else {
        btn.classList.remove("wrong");
        void btn.offsetWidth;
        btn.classList.add("wrong");
        c1Feedback.textContent = quiz.hint || "Try another answer!";
      }
    });

    c1Options.appendChild(btn);
  });

  // --- Challenge 3: Gallery Memory Views + Lightbox ---
  const items = cfg.gallery.items;
  const requiredViews = Math.min(
    items.length,
    Math.max(1, Number(cfg.challenges.slide3RequiredViews) || 2)
  );
  const viewedSet = new Set();

  const c2Card = document.getElementById("challenge-2");
  const c2Progress = document.getElementById("c2-progress");
  const c2Prompt = document.getElementById("c2-prompt");

  if (items.length === 0) {
    c2Progress.textContent = "Unlocked \u2713";
    c2Progress.classList.add("done");
    c2Card.classList.add("completed");
    slideEngine.unlockSlide(2);
  } else {
    c2Progress.textContent = `0 / ${requiredViews} Admired`;
    c2Prompt.innerHTML = `Open and admire at least <strong>${requiredViews} memories</strong> below to unlock ${escapeHtml(
      cfg.names.myName
    )}'s love letter!`;
  }

  const cards = Array.from(document.querySelectorAll(".photo-card"));
  const lightbox = document.getElementById("lightbox");
  const imgEl = document.getElementById("lightbox-img");
  const dateEl = document.getElementById("lightbox-date");
  const titleEl = document.getElementById("lightbox-title");
  const descEl = document.getElementById("lightbox-desc");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  let activeIndex = 0;

  function markMemoryViewed(index) {
    if (viewedSet.has(index) || !cards[index]) return;
    viewedSet.add(index);

    const card = cards[index];
    card.classList.add("admired");
    if (!card.querySelector(".viewed-badge")) {
      const badge = document.createElement("span");
      badge.className = "viewed-badge";
      badge.textContent = "Admired \u2713";
      card.appendChild(badge);
    }

    const count = Math.min(viewedSet.size, requiredViews);
    c2Progress.textContent = `${count} / ${requiredViews} Admired`;

    if (viewedSet.size >= requiredViews) {
      c2Progress.textContent = "Unlocked \u2713";
      c2Progress.classList.add("done");
      c2Card.classList.add("completed");
      slideEngine.unlockSlide(2);
    }
  }

  function showSlide(index) {
    if (cards.length === 0) return;
    activeIndex = (index + cards.length) % cards.length;
    const item = items[activeIndex];
    imgEl.src = item.src;
    imgEl.alt = item.title;
    dateEl.textContent = item.date;
    titleEl.textContent = item.title;
    descEl.textContent = item.description;
    markMemoryViewed(activeIndex);
  }

  function openLightbox(index) {
    showSlide(index);
    lightbox.classList.remove("hidden");
  }

  function closeLightbox() {
    lightbox.classList.add("hidden");
  }

  cards.forEach((card, idx) => {
    card.addEventListener("click", () => openLightbox(idx));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => showSlide(activeIndex - 1));
  nextBtn.addEventListener("click", () => showSlide(activeIndex + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("hidden")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showSlide(activeIndex - 1);
    if (e.key === "ArrowRight") showSlide(activeIndex + 1);
  });

  // --- Challenge 4: Love Letter Wax Seal ---
  const closedEnvelope = document.getElementById("envelope-closed");
  const openLetterBtn = document.getElementById("open-letter-btn");
  const closeLetterBtn = document.getElementById("close-letter-btn");
  const letterPaper = document.getElementById("letter-paper");
  const c3Status = document.getElementById("c3-status");

  openLetterBtn.addEventListener("click", () => {
    closedEnvelope.classList.add("hidden");
    letterPaper.classList.remove("hidden");
    c3Status.textContent = "Letter Read! Gift Box Unlocked \u2713";
    c3Status.classList.add("done");
    slideEngine.unlockSlide(3);
  });

  closeLetterBtn.addEventListener("click", () => {
    letterPaper.classList.add("hidden");
    closedEnvelope.classList.remove("hidden");
  });

  // --- Challenge 5: Gift Box Unwrap ---
  const giftBtn = document.getElementById("gift-box-btn");
  const revealBox = document.getElementById("gift-reveal");
  const giftTitle = document.getElementById("gift-title");
  const giftMsg = document.getElementById("gift-message");
  const nextSurpriseBtn = document.getElementById("next-surprise-btn");
  const resetGiftBtn = document.getElementById("reset-gift-btn");
  const c4Status = document.getElementById("c4-status");

  const surprises = cfg.giftBox.surprises || [];
  let surpriseIdx = 0;

  function renderSurprise() {
    if (!surprises.length) return;
    const item = surprises[surpriseIdx % surprises.length];
    giftTitle.textContent = item.title;
    giftMsg.textContent = item.message;
  }

  giftBtn.addEventListener("click", () => {
    giftBtn.classList.add("opened");
    giftBtn.setAttribute("aria-expanded", "true");
    launchConfetti(105);

    setTimeout(() => {
      giftBtn.classList.add("hidden");
      renderSurprise();
      revealBox.classList.remove("hidden");
      c4Status.textContent = "Gift Unwrapped! Final Chapter Unlocked \u2713";
      c4Status.classList.add("done");
      slideEngine.unlockSlide(4);
    }, 450);
  });

  nextSurpriseBtn.addEventListener("click", () => {
    surpriseIdx = (surpriseIdx + 1) % Math.max(1, surprises.length);
    renderSurprise();
    launchConfetti(50);
  });

  resetGiftBtn.addEventListener("click", () => {
    revealBox.classList.add("hidden");
    giftBtn.classList.remove("hidden", "opened");
    giftBtn.setAttribute("aria-expanded", "false");
  });

  // --- Finale Controls ---
  document.getElementById("finale-celebrate-btn").addEventListener("click", () => {
    launchConfetti(130);
  });
  document.getElementById("replay-journey-btn").addEventListener("click", () => {
    slideEngine.goToSlide(0);
  });
}

/* --------------------------------------------------------------------------
   5. Birthday Countdown Timer
   -------------------------------------------------------------------------- */
function initCountdown(cd) {
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const gridEl = document.getElementById("countdown-grid");
  const bannerEl = document.getElementById("birthday-banner");
  const subtitleEl = document.getElementById("countdown-subtitle");
  const toggleBtn = document.getElementById("celebrate-toggle-btn");

  let previewBirthday = false;
  const month = Math.min(12, Math.max(1, Number(cd.month) || 12));
  const day = Math.min(31, Math.max(1, Number(cd.day) || 25));
  const hour = Math.min(23, Math.max(0, Number(cd.hour) || 0));
  const minute = Math.min(59, Math.max(0, Number(cd.minute) || 0));

  function getTarget(now) {
    const isToday = now.getMonth() + 1 === month && now.getDate() === day;
    if (isToday && now.getHours() >= hour && now.getMinutes() >= minute) {
      return { isBirthdayToday: true, target: now };
    }
    let target = new Date(now.getFullYear(), month - 1, day, hour, minute, 0);
    if (target <= now) {
      target = new Date(now.getFullYear() + 1, month - 1, day, hour, minute, 0);
    }
    return { isBirthdayToday: false, target };
  }

  const pad = (n) => String(n).padStart(2, "0");

  function render() {
    const now = new Date();
    const { isBirthdayToday, target } = getTarget(now);

    if (isBirthdayToday || previewBirthday) {
      gridEl.classList.add("hidden");
      bannerEl.classList.remove("hidden");
      subtitleEl.textContent = `Today is all about celebrating ${siteConfig.names.herName}!`;
      return;
    }

    gridEl.classList.remove("hidden");
    bannerEl.classList.add("hidden");
    subtitleEl.textContent = cd.subtitle;

    const diff = Math.max(0, target - now);
    daysEl.textContent = pad(Math.floor(diff / (1000 * 60 * 60 * 24)));
    hoursEl.textContent = pad(Math.floor((diff / (1000 * 60 * 60)) % 24));
    minutesEl.textContent = pad(Math.floor((diff / (1000 * 60)) % 60));
    secondsEl.textContent = pad(Math.floor((diff / 1000) % 60));
  }

  toggleBtn.addEventListener("click", () => {
    previewBirthday = !previewBirthday;
    toggleBtn.textContent = previewBirthday
      ? "Back to Countdown"
      : "Preview Birthday Celebration \u2728";
    if (previewBirthday) launchConfetti(90);
    render();
  });

  render();
  setInterval(render, 1000);
}

/* --------------------------------------------------------------------------
   6. Floating Hearts & Confetti Canvases
   -------------------------------------------------------------------------- */
function initFloatingHearts() {
  const canvas = document.getElementById("hearts-canvas");
  const ctx = canvas.getContext("2d");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const colors = ["#ff4d8d", "#ff85b3", "#ffd6e7", "#e11d74"];
  const hearts = [];
  const count = prefersReduced ? 10 : 28;

  function makeHeart(x, y, isBurst = false) {
    return {
      x: x ?? Math.random() * width,
      y: y ?? height + Math.random() * 120,
      size: isBurst ? 6 + Math.random() * 10 : 8 + Math.random() * 14,
      vx: isBurst ? (Math.random() - 0.5) * 3.5 : (Math.random() - 0.5) * 0.4,
      vy: isBurst ? -(1.5 + Math.random() * 2.8) : -(0.45 + Math.random() * 0.9),
      alpha: isBurst ? 0.95 : 0.22 + Math.random() * 0.45,
      color: colors[Math.floor(Math.random() * colors.length)],
      swayOffset: Math.random() * Math.PI * 2,
      isBurst,
      life: 1
    };
  }

  for (let i = 0; i < count; i++) {
    const h = makeHeart();
    h.y = Math.random() * height;
    hearts.push(h);
  }

  if (!prefersReduced) {
    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a, .photo-card")) return;
      for (let i = 0; i < 6; i++) hearts.push(makeHeart(e.clientX, e.clientY, true));
    });
  }

  let tick = 0;
  function loop() {
    ctx.clearRect(0, 0, width, height);
    tick += 0.02;

    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.x += h.vx + (h.isBurst ? 0 : Math.sin(tick + h.swayOffset) * 0.3);
      h.y += h.vy;

      if (h.isBurst) {
        h.life -= 0.018;
        if (h.life <= 0) {
          hearts.splice(i, 1);
          continue;
        }
      } else if (h.y < -30) {
        hearts[i] = makeHeart();
      }

      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.globalAlpha = Math.max(0, h.alpha * h.life);
      ctx.fillStyle = h.color;
      ctx.shadowColor = h.color;
      ctx.shadowBlur = 10;
      const s = h.size;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(-s * 0.5, -s * 0.35, -s, s * 0.1, 0, s);
      ctx.bezierCurveTo(s, s * 0.1, s * 0.5, -s * 0.35, 0, s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(loop);
  }
  loop();
}

function launchConfetti(count = 90) {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const palette = ["#ff4d8d", "#ff85b3", "#ffd6e7", "#ffffff", "#f472b6"];
  const pieces = Array.from({ length: count }, () => ({
    x: canvas.width * (0.3 + Math.random() * 0.4),
    y: canvas.height * 0.45,
    vx: (Math.random() - 0.5) * 11,
    vy: -(4 + Math.random() * 9),
    size: 5 + Math.random() * 7,
    rotation: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.25,
    color: palette[Math.floor(Math.random() * palette.length)],
    alpha: 1
  }));

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.rotation += p.vRot;
      p.alpha -= 0.008;
      if (p.alpha > 0 && p.y < canvas.height + 20) {
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
    }
    if (alive) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  frame();
}

/* --------------------------------------------------------------------------
   7. Background Music Player (Custom Uploaded/MP3 + Synth Fallback)
   -------------------------------------------------------------------------- */
function initMusicPlayer(musicCfg) {
  const playerEl = document.querySelector(".music-player");
  const audioEl = document.getElementById("bg-audio");
  const toggleBtn = document.getElementById("music-toggle-btn");
  const iconEl = document.getElementById("music-icon");
  const statusEl = document.getElementById("music-status");
  const subEl = document.getElementById("music-sub");

  if (musicCfg.src) {
    audioEl.src = musicCfg.src;
  }
  subEl.textContent = musicCfg.subtitle || "Romantic Melody";

  let isPlaying = false;
  let useSynth = musicCfg.mode === "synth";
  let audioCtx = null;
  let synthTimer = null;

  const melodyNotes = [
    392.0, 392.0, 440.0, 392.0, 523.25, 493.88,
    392.0, 392.0, 440.0, 392.0, 587.33, 523.25,
    392.0, 392.0, 783.99, 659.25, 523.25, 493.88, 440.0,
    698.46, 698.46, 659.25, 523.25, 587.33, 523.25
  ];
  let noteStep = 0;

  function playSynthNote(freq) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.9);
  }

  function startSynth() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();
    stopSynth();
    playSynthNote(melodyNotes[noteStep++ % melodyNotes.length]);
    synthTimer = setInterval(() => {
      playSynthNote(melodyNotes[noteStep++ % melodyNotes.length]);
    }, 620);
  }

  function stopSynth() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  function updateUI(playing, subText) {
    isPlaying = playing;
    playerEl.classList.toggle("playing", playing);
    iconEl.innerHTML = playing ? "&#10074;&#10074;" : "&#9654;";
    statusEl.textContent = playing ? musicCfg.title || "Now Playing" : "Play Our Song";
    if (subText) subEl.textContent = subText;
  }

  async function play() {
    if (isPlaying) return;
    if (!useSynth && audioEl.src) {
      try {
        audioEl.volume = 0.6;
        await audioEl.play();
        updateUI(true, musicCfg.subtitle || "Custom Song");
        return;
      } catch {
        useSynth = true;
      }
    }
    startSynth();
    updateUI(true, "Birthday Music Box");
  }

  function pause() {
    if (!isPlaying) return;
    audioEl.pause();
    stopSynth();
    updateUI(false);
  }

  toggleBtn.addEventListener("click", () => (isPlaying ? pause() : play()));
  musicController = { play, pause };
}
