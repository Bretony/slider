// ============================================================================
// SPLASH BANNER (Rulează primul, garantat, ca să nu blocheze niciodată ecranul)
// ============================================================================
(function () {
  const splash = document.getElementById("splashBanner");
  if (!splash) return;

  if (sessionStorage.getItem("splashShown") === "true") {
    splash.remove();
    return;
  }

  sessionStorage.setItem("splashShown", "true");

  setTimeout(() => {
    splash.classList.add("hide");
    setTimeout(() => {
      splash.remove();
    }, 450);
  }, 2000);
})();

// ============================================================================
// 0. CONFIGURARE SUPABASE CLOUD
// ============================================================================
const SUPABASE_URL = "https://kgugxpowtneflmusxzco.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtndWd4cG93dG5lZmxtdXN4emNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NjA2ODAsImV4cCI6MjExMTQzNjY4MH0.DkW4UzdskUxI2QFcPnJUqNW_x-VaXW5Qp_wIaNKwBsk";
let db = null;
try {
  if (window.supabase) {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
} catch (e) {
  console.warn("Supabase nu s-a încărcat încă:", e);
}

// ============================================================================
// 1. SIDEBAR & POZIȚIA INIȚIALĂ LA REFRESH
// ============================================================================
function showSidebar() {
  const sidebar = document.querySelector(".sidebar");
  if (sidebar) sidebar.style.display = "flex";
}

function hideSidebar() {
  const sidebar = document.querySelector(".sidebar");
  if (sidebar) sidebar.style.display = "none";
}

const menuSummaries = {
  info: {
    title: "ℹ️ Info — Cum funcționează",
    html: `
      <p><strong>Coding2go Album Cloud</strong> îți permite să creezi prezentări foto interactive sincronizate în timp real între laptop și telefon.</p>
      <ul>
        <li>Trage o poză pe chenarul de sus (sau atinge-l pe telefon) pentru a o salva în cloud.</li>
        <li>Deschide panoul <strong>Album Cloud</strong> din dreapta și alege <strong>exact 5 poze</strong> pentru carusel.</li>
        <li>Seturile anterioare rămân salvate și pot fi reactivate oricând.</li>
      </ul>
    `,
  },
  products: {
    title: "🚀 Products & Funcționalități",
    html: `
      <p>Soluții web moderne, rapide și adaptate pentru orice ecran:</p>
      <ul>
        <li><strong>Carusel 3D Interactiv:</strong> Animație fluidă cu pauză și zoom la atingere.</li>
        <li><strong>Sincronizare Cloud:</strong> Stocare securizată a imaginilor și a seturilor de prezentare.</li>
        <li><strong>Aplicație Mobilă (PWA):</strong> Instalabilă direct pe ecranul telefonului cu iconiță dedicată.</li>
      </ul>
    `,
  },
  about: {
    title: "💡 About Coding2go",
    html: `
      <p><strong>Coding2go</strong> este un proiect dedicat pasiunii pentru design web creativ, animații CSS fluide și aplicații cloud ușor de folosit.</p>
      <p>Creat cu atenție la detalii de <strong>©george</strong>.</p>
    `,
  },
  forum: {
    title: "💬 Forum & Comunitate",
    html: `
      <p>Ai o idee pentru un nou efect vizual sau vrei să propui o îmbunătățire pentru albumul foto?</p>
      <p>Secțiunea de discuții și feedback pentru utilizatorii <strong>Coding2go</strong> este în curs de extindere. Revino în curând pentru noutăți!</p>
    `,
  },
};

function openMenuSummary(key) {
  hideSidebar();
  const data = menuSummaries[key];
  const overlay = document.getElementById("menuSummaryOverlay");
  const titleEl = document.getElementById("menuSummaryTitle");
  const bodyEl = document.getElementById("menuSummaryBody");
  if (!data || !overlay) return;

  titleEl.textContent = data.title;
  bodyEl.innerHTML = data.html;
  overlay.classList.add("active");
}

function closeMenuSummary() {
  hideSidebar();
  const overlay = document.getElementById("menuSummaryOverlay");
  if (overlay) {
    overlay.classList.remove("active");
  }
  showSidebar();
}

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

window.addEventListener("load", () => {
  window.scrollTo({ top: 0, behavior: "instant" });
});

// ============================================================================
// 2. PAUZĂ PE CARUSEL + DETECTARE POZĂ ADMIRATĂ ÎN VÂRF (SCALE 1.15)
// ============================================================================
const toatePozele = document.querySelectorAll(
  ".item1, .item2, .item3, .item4, .item5",
);
let isCaruselPausedByTap = false;
let isCaruselPausedByPrompt = false;
let admireHoverTimer = null;
let admiredPhotoData = null;
let admiredSlotEl = null;

const extractPhotoFromSlot = (slotEl) => {
  const bg = window.getComputedStyle(slotEl).backgroundImage || "";
  const match = bg.match(/url\(["']?(.*?)["']?\)/);
  const url = match ? match[1] : "";
  const titlu = (slotEl.textContent || "").trim() || "Poză admirată";
  return { url, titlu };
};

const getCurrentScale = (el) => {
  const transformVal = window.getComputedStyle(el).transform;
  if (!transformVal || transformVal === "none") return 1;
  const parts = transformVal.split("(")[1];
  if (!parts) return 1;
  const values = parts.split(")")[0].split(",");
  const a = parseFloat(values[0]);
  const b = parseFloat(values[1]);
  return Math.hypot(a, b) || 1;
};

const opresteCaruselSiMaresteItem3 = (poza) => {
  if (getCurrentScale(poza) <= 1.05) return;

  toatePozele.forEach((p) => {
    p.style.animationPlayState = "paused";
    p.classList.remove("is-tapped");
    p.style.zIndex = "";
  });

  poza.style.zIndex = "200";
  poza.classList.add("is-tapped");
};

const pornesteCarusel = () => {
  isCaruselPausedByTap = false;
  isCaruselPausedByPrompt = false;
  admiredSlotEl = null;
  toatePozele.forEach((p) => {
    p.style.animationPlayState = "running";
    p.classList.remove("is-tapped");
    p.style.zIndex = "";
  });
};

toatePozele.forEach((poza) => {
  // Desktop (mouse hover)
  poza.addEventListener("mouseenter", () => {
    if (isCaruselPausedByPrompt) return;

    const isTopScaled = getCurrentScale(poza) > 1.05;

    if (!isCaruselPausedByTap) {
      toatePozele.forEach((p) => {
        p.style.animationPlayState = "paused";
        p.style.zIndex = "";
      });
      poza.style.zIndex = "50";
    }

    if (isTopScaled) {
      clearTimeout(admireHoverTimer);
      admiredSlotEl = poza;
      admiredPhotoData = extractPhotoFromSlot(poza);
      admireHoverTimer = setTimeout(() => {
        if (typeof window.triggerCameraPrompt === "function") {
          window.triggerCameraPrompt();
        }
      }, 3500);
    }
  });

  poza.addEventListener("mouseleave", () => {
    clearTimeout(admireHoverTimer);
    if (!isCaruselPausedByTap && !isCaruselPausedByPrompt) {
      toatePozele.forEach((p) => {
        p.style.animationPlayState = "running";
        p.style.zIndex = "";
      });
    }
  });

  // Mobil (tap)
  poza.addEventListener("touchstart", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCaruselPausedByPrompt) return;

    if (isCaruselPausedByTap && poza.classList.contains("is-tapped")) {
      clearTimeout(admireHoverTimer);
      pornesteCarusel();
    } else {
      if (getCurrentScale(poza) <= 1.05) return;
      admiredSlotEl = poza;
      admiredPhotoData = extractPhotoFromSlot(poza);
      isCaruselPausedByTap = true;
      opresteCaruselSiMaresteItem3(poza);

      clearTimeout(admireHoverTimer);
      admireHoverTimer = setTimeout(() => {
        if (typeof window.triggerCameraPrompt === "function") {
          window.triggerCameraPrompt();
        }
      }, 3500);
    }
  });
});

document.addEventListener(
  "touchstart",
  () => {
    if (isCaruselPausedByTap && !isCaruselPausedByPrompt) {
      clearTimeout(admireHoverTimer);
      pornesteCarusel();
    }
  },
  { passive: true },
);

// ============================================================================
// 3. BUTON LOGIN (#login-toggle)
// ============================================================================
const loginToggle = document.getElementById("login-toggle");

if (loginToggle) {
  loginToggle.addEventListener("change", () => {
    if (loginToggle.checked) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
}

// ============================================================================
// 4. PANOUL TRAPEZ GLISANT (VIZIBIL 34PX -> CONSTANT PÂNĂ LA 38% PE OX)
// ============================================================================
const drawer = document.getElementById("trapezDrawer");
const handle = document.getElementById("resizeHandle");
const content = document.getElementById("trapezContent");

const MIN_VISIBLE_W = 34;
let currentVisibleW = MIN_VISIBLE_W;

const getHeadRatio = () => (window.innerWidth <= 950 ? 0.14 : 0.08);
const getMaxRatio = () => (window.innerWidth <= 950 ? 0.78 : 0.38);
let panelOpenHideCameraTimer = null;

const applyVisibleWidth = (targetW) => {
  if (!drawer || !content) return;
  const headW = window.innerWidth * getHeadRatio();
  const maxW = window.innerWidth * getMaxRatio();
  const clampedW = Math.min(Math.max(targetW, MIN_VISIBLE_W), maxW);
  currentVisibleW = clampedW;

  if (clampedW <= headW) {
    drawer.style.width = headW + "px";
    drawer.style.setProperty("--tx", headW - clampedW + "px");
  } else {
    drawer.style.setProperty("--tx", "0px");
    drawer.style.width = clampedW + "px";
  }

  const showContent = clampedW >= window.innerWidth * (getHeadRatio() + 0.06);
  content.style.opacity = showContent ? "1" : "0";
  content.style.pointerEvents = showContent ? "auto" : "none";
  drawer.classList.toggle("is-closed", clampedW <= MIN_VISIBLE_W + 10);

  // Când panoul trapez s-a deschis, aparatul foto se retrage automat după 2 secunde
  // Când panoul trapez s-a deschis, aparatul foto se retrage automat după 2 secunde
  const camEl = document.getElementById("cameraBox");
  if (showContent && camEl && camEl.classList.contains("is-visible")) {
    clearTimeout(panelOpenHideCameraTimer);
    panelOpenHideCameraTimer = setTimeout(() => {
      camEl.classList.remove("is-visible");
      isCaruselPausedByPrompt = false;
    }, 2000);
  }
};

if (drawer && handle && content) {
  let isDragging = false;
  let startX = 0;
  let startVisibleW = MIN_VISIBLE_W;
  let hasMoved = false;

  drawer.classList.add("is-dragging");
  applyVisibleWidth(MIN_VISIBLE_W);
  requestAnimationFrame(() => {
    drawer.classList.remove("is-dragging");
  });
  window.addEventListener("resize", () => {
    applyVisibleWidth(currentVisibleW);
  });
  handle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    isDragging = true;
    hasMoved = false;
    startX = e.clientX;
    startVisibleW = currentVisibleW;
    drawer.classList.add("is-dragging");
  });
  handle.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const deltaX = startX - e.clientX;
    if (Math.abs(deltaX) > 4) hasMoved = true;
    applyVisibleWidth(startVisibleW + deltaX);
  });
  const endPointer = (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (handle.hasPointerCapture(e.pointerId)) {
      handle.releasePointerCapture(e.pointerId);
    }
    drawer.classList.remove("is-dragging");
    if (!hasMoved) {
      const maxW = window.innerWidth * getMaxRatio();
      if (currentVisibleW <= MIN_VISIBLE_W + 15) {
        applyVisibleWidth(maxW);
      } else {
        applyVisibleWidth(MIN_VISIBLE_W);
      }
    }
  };
  handle.addEventListener("pointerup", endPointer);
  handle.addEventListener("pointercancel", endPointer);
}
// ============================================================================
// 5. CIRCUITUL POZELOR: DROP PE ITEM6 + CLOUD
// ============================================================================
const dropZone = document.getElementById("dropZoneItem6");
const mobileFileInput = document.getElementById("mobileFileInput");
const dropStatus = document.getElementById("dropStatus");
const uploadBox = document.getElementById("uploadBox");
const photoTitleInput = document.getElementById("photoTitleInput");
const saveToCloudBtn = document.getElementById("saveToCloudBtn");
const albumSearchInput = document.getElementById("albumSearchInput");
const albumList = document.getElementById("albumList");
let pendingFile = null;
let pendingExternalUrl = "";
let albumCache = [];
const setDropMessage = (msg) => {
  if (!dropStatus) return;
  dropStatus.textContent = msg;
  dropStatus.classList.toggle("visible", Boolean(msg));
};
const compressImage = (file) =>
  new Promise((resolve) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target.result;
    };
    img.onload = () => {
      const MAX_DIM = 1200;
      let width = img.width;
      let height = img.height;
      if (width > MAX_DIM || height > MAX_DIM) {
        if (width > height) {
          height = Math.round((height * MAX_DIM) / width);
          width = MAX_DIM;
        } else {
          width = Math.round((width * MAX_DIM) / height);
          height = MAX_DIM;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        "image/jpeg",
        0.82,
      );
    };
    reader.readAsDataURL(file);
  });
const handleLocalFile = (file) => {
  if (!file || !file.type.startsWith("image/")) {
    setDropMessage("Selectează o imagine validă!");
    return;
  }
  pendingFile = file;
  pendingExternalUrl = "";
  const previewUrl = URL.createObjectURL(file);
  if (dropZone) dropZone.style.backgroundImage = 'url("' + previewUrl + '")';
  setDropMessage("Gata de salvare ->");
  if (photoTitleInput)
    photoTitleInput.value = file.name.replace(/.[^/.]+$/, "").slice(0, 35);
  if (uploadBox) uploadBox.style.display = "flex";
  applyVisibleWidth(window.innerWidth * getMaxRatio());
  if (photoTitleInput) photoTitleInput.focus();
};
const handleExternalUrl = (url) => {
  if (!url) return;
  pendingFile = null;
  pendingExternalUrl = url;
  if (dropZone) dropZone.style.backgroundImage = 'url("' + url + '")';
  setDropMessage("Poză externă ->");
  if (photoTitleInput) photoTitleInput.value = "";
  if (uploadBox) uploadBox.style.display = "flex";
  applyVisibleWidth(window.innerWidth * getMaxRatio());
  if (photoTitleInput) photoTitleInput.focus();
};
// Drag & Drop și Tap pe item6
if (dropZone && mobileFileInput) {
  dropZone.addEventListener("click", () => mobileFileInput.click());
  mobileFileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) handleLocalFile(e.target.files[0]);
  });
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });
  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
  });
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleLocalFile(e.dataTransfer.files[0]);
    } else {
      const url =
        e.dataTransfer.getData("text/uri-list") ||
        e.dataTransfer.getData("text/plain");
      if (url && url.startsWith("http")) handleExternalUrl(url.trim());
    }
  });
}

// ============================================================================
// 5.5. LIPIRE POZĂ DIN CLIPBOARD (DOAR SCURTĂTURA CTRL+V PE PC)
// ============================================================================
window.addEventListener("paste", (e) => {
  const items = e.clipboardData && e.clipboardData.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) {
        e.preventDefault();
        handleLocalFile(file);
        setDropMessage("Poză lipită din Clipboard!");
      }
      break;
    }
  }
});
// ============================================================================
// SALVARE EFECTIVĂ ÎN SUPABASE
// ============================================================================
if (saveToCloudBtn) {
  saveToCloudBtn.addEventListener("click", async () => {
    const titlu = photoTitleInput.value.trim() || "Poză familie";
    saveToCloudBtn.disabled = true;
    saveToCloudBtn.textContent = "Se încarcă...";
    try {
      let finalUrl = pendingExternalUrl;
      if (pendingFile) {
        const compressedBlob = await compressImage(pendingFile);
        const fileName =
          Date.now() + "_" + Math.random().toString(36).slice(2, 8) + ".jpg";
        const uploadRes = await fetch(
          SUPABASE_URL + "/storage/v1/object/poze/" + fileName,
          {
            method: "POST",
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: "Bearer " + SUPABASE_KEY,
              "Content-Type": "image/jpeg",
              "x-upsert": "true",
            },
            body: compressedBlob,
          },
        );
        if (!uploadRes.ok) {
          const errText = await uploadRes.text();
          throw new Error("Eroare upload poză: " + errText);
        }
        finalUrl = SUPABASE_URL + "/storage/v1/object/public/poze/" + fileName;
      }
      if (!finalUrl) throw new Error("Nu există nicio imagine selectată.");
      const dbRes = await fetch(SUPABASE_URL + "/rest/v1/album_poze", {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ titlu: titlu, url: finalUrl }),
      });
      if (!dbRes.ok) {
        const errText = await dbRes.text();
        throw new Error("Eroare salvare în tabel: " + errText);
      }
      pendingFile = null;
      pendingExternalUrl = "";
      photoTitleInput.value = "";
      uploadBox.style.display = "none";
      if (dropZone)
        dropZone.style.backgroundImage = 'url("poze/drag-here.png")';
      setDropMessage("Salvat în Cloud!");
      setTimeout(() => setDropMessage(""), 2500);
      await loadAlbumFromCloud();
    } catch (err) {
      console.error("Eroare la salvare:", err);
      alert(err.message || "Eroare la salvare în Supabase.");
    } finally {
      saveToCloudBtn.disabled = false;
      saveToCloudBtn.textContent = "Salvează în Cloud";
    }
  });
}
// ============================================================================
// 6. GESTIONARE SETURI DE EXACT 5 POZE + BARA DE PREZENTARE ACTIVĂ
// ============================================================================
const applySetBtn = document.getElementById("applySetBtn");
const savedSetsSelect = document.getElementById("savedSetsSelect");
const slotOrder = [".item3", ".item1", ".item2", ".item4", ".item5"];
let selectedFive = [];
let savedSetsCache = [];
let activeCarouselSet = []; // Reține cele 5 poze care rulează acum în carusel
const applyFiveToCarousel = (fivePhotos) => {
  if (!Array.isArray(fivePhotos) || fivePhotos.length !== 5) return;
  activeCarouselSet = [...fivePhotos];
  const slots = slotOrder
    .map((sel) => document.querySelector(sel))
    .filter(Boolean);
  fivePhotos.forEach((photo, idx) => {
    if (slots[idx]) {
      slots[idx].style.backgroundImage = 'url("' + photo.url + '")';
      slots[idx].textContent = photo.titlu;
    }
  });
  if (typeof renderAlbumList === "function") {
    renderAlbumList(albumSearchInput ? albumSearchInput.value : "");
  }
};
const updateSetButtonUI = () => {
  if (!applySetBtn) return;
  const count = selectedFive.length;
  if (count === 5) {
    applySetBtn.disabled = false;
    applySetBtn.style.opacity = "1";
    applySetBtn.textContent = "▶ Pornește Prezentarea (5/5)";
  } else {
    applySetBtn.disabled = true;
    applySetBtn.style.opacity = "0.6";
    applySetBtn.textContent = "Selectează 5 poze (" + count + "/5)";
  }
};
const togglePhotoSelection = (photo) => {
  const existingIdx = selectedFive.findIndex((p) => p.id === photo.id);
  if (existingIdx !== -1) {
    selectedFive.splice(existingIdx, 1);
  } else {
    if (selectedFive.length >= 5) {
      setDropMessage("Ai ales deja 5 poze! Debifează una.");
      setTimeout(() => setDropMessage(""), 2500);
      return;
    }
    selectedFive.push(photo);
  }
  updateSetButtonUI();
  renderAlbumList(albumSearchInput ? albumSearchInput.value : "");
};
if (applySetBtn) {
  applySetBtn.addEventListener("click", async () => {
    if (selectedFive.length !== 5) return;
    applySetBtn.disabled = true;
    applySetBtn.textContent = "Se salvează setul...";
    applyFiveToCarousel(selectedFive);
    const now = new Date();
    const setName =
      "Set " +
      now.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" }) +
      " " +
      now.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }) +
      " (" +
      selectedFive[0].titlu.slice(0, 12) +
      ")";
    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/seturi_prezentare", {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          nume: setName,
          poze: selectedFive,
        }),
      });
      if (res.ok) {
        setDropMessage("Prezentare activă & salvată!");
        setTimeout(() => setDropMessage(""), 2500);
        await loadSavedSetsFromCloud();
      }
    } catch (err) {
      console.error("Eroare salvare set:", err);
    } finally {
      selectedFive = [];
      updateSetButtonUI();
      renderAlbumList(albumSearchInput ? albumSearchInput.value : "");
    }
  });
}
const loadSavedSetsFromCloud = async (autoApplyLatest = false) => {
  if (!savedSetsSelect) return;
  try {
    const res = await fetch(
      SUPABASE_URL +
        "/rest/v1/seturi_prezentare?select=*&order=created_at.desc",
      {
        method: "GET",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
        },
      },
    );
    if (!res.ok) return;
    const sets = await res.json();
    savedSetsCache = sets || [];
    savedSetsSelect.innerHTML =
      "📂 Seturi salvate (" + savedSetsCache.length + ")...";
    savedSetsCache.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = s.nume;
      savedSetsSelect.appendChild(opt);
    });
    if (autoApplyLatest && savedSetsCache.length > 0) {
      applyFiveToCarousel(savedSetsCache[0].poze);
      savedSetsSelect.value = savedSetsCache[0].id;
    }
  } catch (err) {
    console.error("Eroare încărcare seturi:", err);
  }
};
if (savedSetsSelect) {
  savedSetsSelect.addEventListener("change", () => {
    const chosenId = Number(savedSetsSelect.value);
    if (!chosenId) return;
    const foundSet = savedSetsCache.find((s) => s.id === chosenId);
    if (foundSet && foundSet.poze) {
      applyFiveToCarousel(foundSet.poze);
      setDropMessage("Set încărcat!");
      setTimeout(() => setDropMessage(""), 2500);
    }
  });
}
// ============================================================================
// 7. ȘTERGERE, ÎNCĂRCARE REZERVOR POZE ȘI AFIȘARE LISTĂ CU BARA DE PREZENTARE
// ============================================================================
const deletePhotoFromCloud = async (photo) => {
  if (!confirm('Ștergi poza "' + photo.titlu + '" din rezervorul Cloud?'))
    return;
  try {
    if (photo.url.includes("/storage/v1/object/public/poze/")) {
      const fileName = photo.url.split("/poze/").pop();
      if (fileName) {
        await fetch(SUPABASE_URL + "/storage/v1/object/poze/" + fileName, {
          method: "DELETE",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: "Bearer " + SUPABASE_KEY,
          },
        });
      }
    }
    const delRes = await fetch(
      SUPABASE_URL + "/rest/v1/album_poze?id=eq." + photo.id,
      {
        method: "DELETE",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
        },
      },
    );
    if (!delRes.ok) throw new Error("Nu s-a putut șterge din baza de date.");
    selectedFive = selectedFive.filter((p) => p.id !== photo.id);
    updateSetButtonUI();
    await loadAlbumFromCloud();
  } catch (err) {
    console.error("Eroare la ștergere:", err);
    alert(err.message);
  }
};
const loadAlbumFromCloud = async () => {
  if (!albumList) return;
  try {
    const res = await fetch(
      SUPABASE_URL + "/rest/v1/album_poze?select=*&order=created_at.desc",
      {
        method: "GET",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
        },
      },
    );
    if (!res.ok) {
      const errText = await res.text();
      throw new Error("Status " + res.status + ": " + errText);
    }
    const data = await res.json();
    albumCache = data || [];
    renderAlbumList(albumSearchInput ? albumSearchInput.value : "");
  } catch (err) {
    console.error("Eroare detaliată Cloud:", err);
    albumList.innerHTML = "" + err.message + "";
  }
};
const renderAlbumList = (filterText = "") => {
  if (!albumList) return;
  const query = filterText.toLowerCase().trim();
  albumList.innerHTML = "";
  // 1. BARA DE PREZENTARE (Teancul de 5 cărți de joc orizontal)
  if (activeCarouselSet.length === 5 && !query) {
    const deckRow = document.createElement("div");
    deckRow.className = "active-deck-row";
    deckRow.title =
      "Setul activ în prezentare (atinge sau treci cu mouse-ul pentru a desface)";
    const stack = document.createElement("div");
    stack.className = "cards-stack";
    activeCarouselSet.forEach((p) => {
      const img = document.createElement("img");
      img.className = "deck-card";
      img.src = p.url;
      img.alt = p.titlu;
      stack.appendChild(img);
    });
    const info = document.createElement("div");
    info.className = "deck-info";
    info.innerHTML = `<span class="deck-badge">▶ IN SHOW</span> <span class="deck-lead-title">${activeCarouselSet[0].titlu} (+4)</span>`;
    deckRow.appendChild(stack);
    deckRow.appendChild(info);
    // La tap (pe telefon/tabletă), comută desfășurarea completă a celor 5 cărți
    deckRow.addEventListener("click", () => {
      deckRow.classList.toggle("is-expanded");
    });
    albumList.appendChild(deckRow);
  }
  // 2. RESTUL POZELOR DIN REZERVOR
  const activeUrls = new Set(activeCarouselSet.map((p) => p.url));
  const filtered = albumCache.filter((p) => {
    const matchesSearch = (p.titlu || "").toLowerCase().includes(query);
    const isInDeck = !query && activeUrls.has(p.url);
    return matchesSearch && !isInDeck;
  });
  if (filtered.length === 0 && activeCarouselSet.length === 0) {
    albumList.innerHTML = "Nicio poză în rezervor încă.";
    return;
  }
  filtered.forEach((photo) => {
    const selectedIdx = selectedFive.findIndex((p) => p.id === photo.id);
    const isSelected = selectedIdx !== -1;
    const item = document.createElement("div");
    item.className = "album-item";
    item.style.display = "flex";
    item.style.alignItems = "center";
    item.style.justifyContent = "space-between";
    item.style.gap = "8px";
    item.style.padding = "6px";
    item.style.borderRadius = "6px";
    item.style.marginBottom = "4px";
    item.style.borderBottom = "1px solid rgba(255,255,255,0.15)";
    item.style.background = isSelected
      ? "rgba(46, 204, 113, 0.25)"
      : "transparent";
    const leftPart = document.createElement("div");
    leftPart.style.display = "flex";
    leftPart.style.alignItems = "center";
    item.style.cursor = "pointer";
    leftPart.style.gap = "8px";
    leftPart.style.flex = "1";
    leftPart.title = "Click pentru a selecta în setul de 5 poze";
    if (isSelected) {
      const badge = document.createElement("span");
      badge.textContent = selectedIdx + 1;
      badge.style.background = "#2ecc71";
      badge.style.color = "#000";
      badge.style.fontWeight = "bold";
      badge.style.fontSize = "12px";
      badge.style.width = "20px";
      badge.style.height = "20px";
      badge.style.borderRadius = "50%";
      badge.style.display = "flex";
      badge.style.alignItems = "center";
      badge.style.justifyContent = "center";
      badge.style.flexShrink = "0";
      leftPart.appendChild(badge);
    }
    const thumb = document.createElement("img");
    thumb.src = photo.url;
    thumb.alt = photo.titlu;
    thumb.style.width = "42px";
    thumb.style.height = "42px";
    thumb.style.objectFit = "cover";
    thumb.style.borderRadius = "6px";
    const titleSpan = document.createElement("span");
    titleSpan.textContent = photo.titlu;
    titleSpan.style.fontSize = "13px";
    leftPart.appendChild(thumb);
    leftPart.appendChild(titleSpan);
    leftPart.addEventListener("click", () => togglePhotoSelection(photo));
    const delBtn = document.createElement("button");
    delBtn.textContent = "✕";
    delBtn.title = "Șterge definitiv din Cloud";
    delBtn.style.background = "rgba(220, 50, 50, 0.8)";
    delBtn.style.color = "#fff";
    delBtn.style.border = "none";
    delBtn.style.borderRadius = "4px";
    delBtn.style.padding = "4px 8px";
    delBtn.style.cursor = "pointer";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deletePhotoFromCloud(photo);
    });
    item.appendChild(leftPart);
    item.appendChild(delBtn);
    albumList.appendChild(item);
  });
};
if (albumSearchInput) {
  albumSearchInput.addEventListener("input", (e) => {
    renderAlbumList(e.target.value);
  });
}
loadAlbumFromCloud();
loadSavedSetsFromCloud(true);

// ============================================================================
// 8. DIALOG APARAT FOTO -> DESCHIDE PANOUL + RECOMPENSĂ POZA ADMIRATĂ (1/5)
// ============================================================================
const cameraBox = document.getElementById("cameraBox");
const radioDa = document.getElementById("radioDa");
const radioNu = document.getElementById("radioNu");
const lens = document.getElementById("lens");
const openMenuBtn = document.getElementById("openMenuBtn");
let cameraAutoDismissTimer = null;
if (lens) {
  let lensChecked = false;
  lens.addEventListener("click", () => {
    lensChecked = !lensChecked;
    lens.checked = lensChecked;
  });
}
window.triggerCameraPrompt = function () {
  if (!cameraBox) return;
  isCaruselPausedByPrompt = true;
  toatePozele.forEach((p) => {
    p.style.animationPlayState = "paused";
    p.style.zIndex = "";
  });
  if (admiredSlotEl) {
    admiredSlotEl.style.zIndex = "50";
  }
  if (radioDa) radioDa.checked = false;
  if (radioNu) radioNu.checked = false;
  cameraBox.classList.add("is-visible");
  clearTimeout(cameraAutoDismissTimer);
  cameraAutoDismissTimer = setTimeout(() => {
    window.hideCameraPrompt(true);
  }, 15000);
};
window.hideCameraPrompt = function (resumeCarousel = true) {
  clearTimeout(cameraAutoDismissTimer);
  if (cameraBox) cameraBox.classList.remove("is-visible");
  if (resumeCarousel) {
    pornesteCarusel();
  }
};

if (cameraBox) {
  // Pe telefon (Portrait): dacă aparatul este strâns în iconiță, un tap pe el îl deschide manual
  cameraBox.addEventListener("click", (e) => {
    if (!cameraBox.classList.contains("is-visible")) {
      e.stopPropagation();
      window.triggerCameraPrompt();
    }
  });

  cameraBox.addEventListener("mouseenter", () => {
    clearTimeout(cameraAutoDismissTimer);
  });

  cameraBox.addEventListener("mouseleave", () => {
    if (cameraBox.classList.contains("is-visible") && !radioDa.checked) {
      window.hideCameraPrompt(true);
    }
  });
}
if (radioDa) {
  radioDa.addEventListener("change", () => {
    if (!radioDa.checked) return;
    clearTimeout(cameraAutoDismissTimer);
    if (typeof applyVisibleWidth === "function") {
      applyVisibleWidth(window.innerWidth * getMaxRatio());
    }
    if (admiredPhotoData && admiredPhotoData.url) {
      const foundInCloud = albumCache.find(
        (p) => p.url === admiredPhotoData.url,
      );
      if (foundInCloud) {
        if (!selectedFive.some((p) => p.id === foundInCloud.id)) {
          if (selectedFive.length >= 5) selectedFive.pop();
          selectedFive.unshift(foundInCloud);
        }
        updateSetButtonUI();
        renderAlbumList(albumSearchInput ? albumSearchInput.value : "");
        setDropMessage("Poza admirată e pregătită (1/5)! Alege încă 4.");
        setTimeout(() => setDropMessage(""), 4000);
      } else {
        handleExternalUrl(admiredPhotoData.url);
        if (photoTitleInput) photoTitleInput.value = admiredPhotoData.titlu;
        setDropMessage("Salvează poza admirată în Cloud!");
      }
    }
  });
}
if (radioNu) {
  radioNu.addEventListener("change", () => {
    if (radioNu.checked) {
      window.hideCameraPrompt(true);
    }
  });
}
if (openMenuBtn) {
  openMenuBtn.addEventListener("click", () => {
    window.hideCameraPrompt(true);
    if (typeof showSidebar === "function") {
      showSidebar();
    }
  });
}

// Pe telefon (Portrait): dacă aparatul este strâns în iconiță, un tap pe el îl deschide manual
cameraBox.addEventListener("click", (e) => {
  if (!cameraBox.classList.contains("is-visible")) {
    e.stopPropagation();
    window.triggerCameraPrompt();
  }
});


// =-==-=-===--=-=-=-=--===--=-=-=-=-=-=-=-=-=--=-==-=-==-==-=-=--=
// QR Code
// =-=-=-=-=--==-=-=-=-=-==-=-=-=-=-==--=-=---=-=-=-=-=-=-=-=-=-=-=-=-


// =-==-=-===--=-=-=-=--===--=-=-=-=-=-=-=-=-=--=-==-=-==-==-=-=--=
// QR Code
// =-=-=-=-=--==-=-=-=-=-==-=-=-=-=-==--=-=---=-=-=-=-=-=-=-=-=-=-=-=-

// =-==-=-===--=-=-=-=--===--=-=-=-=-=-=-=-=-=--=-==-=-==-==-=-=--=
// QR Code (100% autonom, fără biblioteci externe)
// =-=-=-=-=--==-=-=-=-=-==-=-=-=-=-==--=-=---=-=-=-=-=-=-=-=-=-=-=-=-

// =-==-=-===--=-=-=-=--===--=-=-=-=-=-=-=-=-=--=-==-=-==-==-=-=--=
// QR Code 100% LOCAL (SVG autonom - fără servere externe)
// =-=-=-=-=--==-=-=-=-=-==-=-=-=-=-==--=-=---=-=-=-=-=-=-=-=-=-=-=-=-
// =-==-=-===--=-=-=-=--===--=-=-=-=-=-=-=-=-=--=-==-=-==-==-=-=--=
// QR Code 100% LOCAL & SCANABIL (SVG autonom cu Reed-Solomon)
// =-=-=-=-=--==-=-=-=-=-==-=-=-=-=-==--=-=---=-=-=-=-=-=-=-=-=-=-=-=-
(function () {
  function generateScanableQR(text) {
    // Folosim new Array pentru a evita orice trunchiere de sintaxă
    const bytes = new TextEncoder().encode(text);
    // Capacități ECC-H (versiunile 1..6)
    const caps = new Array(0, 7, 14, 24, 34, 44, 58);
    const ecLen = new Array(0, 17, 28, 44, 64, 88, 112);
    const totalData = new Array(0, 9, 16, 26, 36, 46, 60);

    let ver = 1;
    while (ver <= 6 && bytes.length > caps[ver]) ver++;
    if (ver > 6) ver = 6;

    // 1. Construim biții de date (Mode 0100 = Byte)
    const bits = new Array(0, 1, 0, 0);
    for (let i = 7; i >= 0; i--) bits.push((bytes.length >> i) & 1);
    for (let b = 0; b < bytes.length; b++) {
      for (let i = 7; i >= 0; i--) bits.push((bytes[b] >> i) & 1);
    }
    for (let i = 0; i < 4 && bits.length < totalData[ver] * 8; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = new Array();
    for (let i = 0; i < bits.length; i += 8) {
      let val = 0;
      for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
      dataCodewords.push(val);
    }
    let pad = 0xec;
    while (dataCodewords.length < totalData[ver]) {
      dataCodewords.push(pad);
      pad = pad === 0xec ? 0x11 : 0xec;
    }

    // 2. Calculăm Reed-Solomon Error Correction (GF 256)
    function gfMul(x, y) {
      let r = 0;
      while (y > 0) {
        if (y & 1) r ^= x;
        x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
        y >>= 1;
      }
      return r;
    }

    const nEc = ecLen[ver];
    let poly = new Array(1);
    let root = 1;
    for (let i = 0; i < nEc; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
      root = gfMul(root, 2);
    }

    const rem = new Array(nEc).fill(0);
    for (let i = 0; i < dataCodewords.length; i++) {
      const factor = dataCodewords[i] ^ rem[0];
      rem.shift();
      rem.push(0);
      for (let j = 0; j < nEc; j++) {
        rem[j] ^= gfMul(poly[j + 1], factor);
      }
    }

    const allCodewords = dataCodewords.concat(rem);
    const allBits = new Array();
    for (let i = 0; i < allCodewords.length; i++) {
      for (let b = 7; b >= 0; b--) allBits.push((allCodewords[i] >> b) & 1);
    }

    // 3. Desenăm matricea QR
    const size = ver * 4 + 17;
    const mod = new Array(size);
    const func = new Array(size);
    for (let r = 0; r < size; r++) {
      mod[r] = new Array(size).fill(false);
      func[r] = new Array(size).fill(false);
    }

    function setF(r, c, v) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mod[r][c] = v;
        func[r][c] = true;
      }
    }

    function finder(r, c) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const on = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setF(r + dr, c + dc, on);
        }
      }
    }
    finder(0, 0);
    finder(0, size - 7);
    finder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setF(6, i, i % 2 === 0);
      setF(i, 6, i % 2 === 0);
    }

    if (ver >= 2) {
      const p = size - 7;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setF(p + dr, p + dc, Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0));
        }
      }
    }

    for (let i = 0; i < 9; i++) {
      if (!func[8][i]) setF(8, i, false);
      if (!func[i][8]) setF(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      setF(8, size - 1 - i, false);
      setF(size - 1 - i, 8, false);
    }
    setF(size - 8, 8, true);

    // Plasăm biții în zig-zag cu Mask 0: (r + c) % 2 === 0
    let idx = 0;
    let up = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let v = 0; v < size; v++) {
        const r = up ? size - 1 - v : v;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!func[r][c]) {
            const bit = idx < allBits.length ? allBits[idx++] : 0;
            mod[r][c] = (bit ^ ((r + c) % 2 === 0 ? 1 : 0)) === 1;
          }
        }
      }
      up = !up;
    }

    // Format info pentru ECC-H + Mask 0 (001011010001001)
    const fmt = new Array(0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1);
    for (let i = 0; i < 6; i++) mod[8][i] = fmt[i] === 1;
    mod[8][7] = fmt[6] === 1;
    mod[8][8] = fmt[7] === 1;
    mod[7][8] = fmt[8] === 1;
    for (let i = 9; i < 15; i++) mod[14 - i][8] = fmt[i] === 1;
    for (let i = 0; i < 8; i++) mod[size - 1 - i][8] = fmt[i] === 1;
    for (let i = 8; i < 15; i++) mod[8][size - 15 + i] = fmt[i] === 1;

    return mod;
  }

  function renderLocalQR() {
    const qrContainer = document.getElementById("qrcode");
    const qrBannerZone = document.getElementById("qrBannerZone");
    const qrCard = document.getElementById("qrCard");

    if (qrContainer) {
      const url = window.location.protocol.startsWith("http")
        ? window.location.href
        : "https://vercel.app";

      const matrix = generateScanableQR(url);
      const n = matrix.length;
      let rects = "";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (matrix[r][c]) {
            rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0d47a1"/>`;
          }
        }
      }
      qrContainer.innerHTML = `<svg viewBox="0 0 ${n} ${n}" width="100%" height="100%" shape-rendering="crispEdges" style="display:block;background:#ffffff">${rects}</svg>`;
    }

        const qrCloseBtn = document.getElementById("qrCloseBtn");
    const qrSubtitle = document.getElementById("qrSubtitle");

    function openQRZoom() {
      qrBannerZone.classList.add("is-zoomed");
      if (qrSubtitle) qrSubtitle.textContent = "Apasă pe ✕ sau în afara cardului pentru a închide";
    }

    function closeQRZoom() {
      qrBannerZone.classList.remove("is-zoomed");
      if (qrSubtitle) qrSubtitle.textContent = "Apasă pe cod pentru mărire";
    }

    if (qrBannerZone && qrCard) {
      // Deschide doar când nu este deja mărit
      qrCard.addEventListener("click", (e) => {
        if (!qrBannerZone.classList.contains("is-zoomed")) {
          e.stopPropagation();
          openQRZoom();
        }
      });

      // Butonul X închide imediat
      if (qrCloseBtn) {
        qrCloseBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          closeQRZoom();
        });
      }

      // Click oriunde pe fundalul albastru/întunecat închide imediat
      qrBannerZone.addEventListener("click", (e) => {
        if (e.target === qrBannerZone) {
          closeQRZoom();
        }
      });

      // Tasta ESC pe desktop închide imediat
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && qrBannerZone.classList.contains("is-zoomed")) {
          closeQRZoom();
        }
      });
    }

  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderLocalQR);
  } else {
    renderLocalQR();
  }
})();

// =-==-=-===--=-=-=-=--===--=-=-=-=-=-=-=-=-=--=-==-=-==-==-=-=--=
// INVITAȚIE DE INSTALARE PE MOBIL (PWA)
// =-=-=-=-=--==-=-=-=-=-==-=-=-=-=-==--=-=---=-=-=-=-=-=-=-=-=-=-=-=-
(function () {
  let deferredPrompt = null;
  const banner = document.getElementById("pwaInstallBanner");
  const installBtn = document.getElementById("pwaInstallBtn");
  const dismissBtn = document.getElementById("pwaDismissBtn");
  const descText = document.getElementById("pwaInstallDesc");

  // Verificăm dacă aplicația este deja instalată (rulează în modul standalone)
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (isStandalone || !banner) return;

  // 1. Pentru Android / Chrome / Edge
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    // Afișăm invitația după 1.5 secunde (după ce dispare splash screen-ul)
    setTimeout(() => {
      banner.classList.add("show");
    }, 1500);
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        banner.classList.remove("show");
      }
      deferredPrompt = null;
    });
  }

  // 2. Pentru iPhone / iPad (iOS Safari)
  const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  if (isIOS && descText && installBtn) {
    descText.textContent = "Apasă pe Share (↑) și apoi «Adaugă pe ecranul principal»";
    installBtn.style.display = "none";
    setTimeout(() => {
      banner.classList.add("show");
    }, 2000);
  }

  // Buton de închidere (✕)
  if (dismissBtn) {
    dismissBtn.addEventListener("click", () => {
      banner.classList.remove("show");
    });
  }

  // Ascunde automat după ce instalarea s-a finalizat
  window.addEventListener("appinstalled", () => {
    banner.classList.remove("show");
    deferredPrompt = null;
  });
})();



