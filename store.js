/* ==========================================================================
   SiteStore — Shared IndexedDB + Default Config Persistence Layer
   Works identically on localhost and GitHub Pages without a backend.
   ========================================================================== */

(function (global) {
  const DB_NAME = "sejal-birthday-db";
  const DB_VERSION = 1;
  const STORE_NAME = "settings";
  const CONFIG_KEY = "siteConfig";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function deepMerge(base, override) {
    if (override === null || override === undefined) return deepClone(base);
    if (Array.isArray(override)) return deepClone(override);
    if (typeof base !== "object" || typeof override !== "object") return override;

    const result = deepClone(base);
    for (const key of Object.keys(override)) {
      if (
        override[key] &&
        typeof override[key] === "object" &&
        !Array.isArray(override[key]) &&
        base[key] &&
        typeof base[key] === "object" &&
        !Array.isArray(base[key])
      ) {
        result[key] = deepMerge(base[key], override[key]);
      } else {
        result[key] = deepClone(override[key]);
      }
    }
    return result;
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in global)) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadConfig() {
    const base = global.DEFAULT_SITE_CONFIG || {};
    try {
      const db = await openDB();
      const saved = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(CONFIG_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      return saved ? deepMerge(base, saved) : deepClone(base);
    } catch {
      try {
        const fallback = localStorage.getItem(CONFIG_KEY);
        return fallback ? deepMerge(base, JSON.parse(fallback)) : deepClone(base);
      } catch {
        return deepClone(base);
      }
    }
  }

  async function saveConfig(config) {
    const clean = deepClone(config);
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(clean, CONFIG_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
    }
    return clean;
  }

  async function resetConfig() {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(CONFIG_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // Ignore IndexedDB errors
    }
    localStorage.removeItem(CONFIG_KEY);
    return deepClone(global.DEFAULT_SITE_CONFIG || {});
  }

  function compressImageFile(file, maxDim = 1400, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(reader.result);
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
          resolve(canvas.toDataURL(mime, quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.readAsDataURL(file);
    });
  }

  function buildExportFileContent(config) {
    const json = JSON.stringify(config, null, 2);
    return (
      "/* Exported from Admin Panel — Replace data/site-config.js before pushing to GitHub Pages */\n" +
      "window.DEFAULT_SITE_CONFIG = " +
      json +
      ";\n"
    );
  }

  global.SiteStore = {
    loadConfig,
    saveConfig,
    resetConfig,
    compressImageFile,
    readFileAsDataURL,
    buildExportFileContent,
    deepClone
  };
})(window);
