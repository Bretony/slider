
// ============================================================================
// 0. CONFIGURARE SUPABASE CLOUD (ROMÂNIA <-> AMERICA SINCRONIZAT)
// ============================================================================
// ============================================================================
// 0. CONFIGURARE SUPABASE CLOUD (CU PROTECȚIE LA ÎNCĂRCARE)
// ============================================================================
const SUPABASE_URL = 'https://kgugxpowtneflmusxzco.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtndWd4cG93dG5lZmxtdXN4emNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NjA2ODAsImV4cCI6MjExMTQzNjY4MH0.DkW4UzdskUxI2QFcPnJUqNW_x-VaXW5Qp_wIaNKwBsk'
let db = null;
try {
  if (window.supabase) {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
} catch (e) {
  console.warn('Supabase nu s-a încărcat încă:', e);
}

// ============================================================================
// 1. SIDEBAR & POZIȚIA INITIALĂ LA REFRESH
// ============================================================================
function showSidebar() {
  const sidebar = document.querySelector('.sidebar');
  sidebar.style.display = 'flex';
}

function hideSidebar() {
  const sidebar = document.querySelector('.sidebar');
  sidebar.style.display = 'none';
}
const menuSummaries = {
  info: {
    title: 'ℹ️ Info — Cum funcționează',
    html: `
      <p><strong>Coding2go Album Cloud</strong> îți permite să creezi prezentări foto interactive sincronizate în timp real între laptop și telefon.</p>
      <ul>
        <li>Trage o poză pe chenarul de sus (sau atinge-l pe telefon) pentru a o salva în cloud.</li>
        <li>Deschide panoul <strong>Album Cloud</strong> din dreapta și alege <strong>exact 5 poze</strong> pentru carusel.</li>
        <li>Seturile anterioare rămân salvate și pot fi reactivate oricând.</li>
      </ul>
    `
  },
  products: {
    title: '🚀 Products & Funcționalități',
    html: `
      <p>Soluții web moderne, rapide și adaptate pentru orice ecran:</p>
      <ul>
        <li><strong>Carusel 3D Interactiv:</strong> Animație fluidă cu pauză și zoom la atingere.</li>
        <li><strong>Sincronizare Cloud:</strong> Stocare securizată a imaginilor și a seturilor de prezentare.</li>
        <li><strong>Aplicație Mobilă (PWA):</strong> Instalabilă direct pe ecranul telefonului cu iconiță dedicată.</li>
      </ul>
    `
  },
  about: {
    title: '💡 About Coding2go',
    html: `
      <p><strong>Coding2go</strong> este un proiect dedicat pasiunii pentru design web creativ, animații CSS fluide și aplicații cloud ușor de folosit.</p>
      <p>Creat cu atenție la detalii de <strong>©george</strong>.</p>
    `
  },
  forum: {
    title: '💬 Forum & Comunitate',
    html: `
      <p>Ai o idee pentru un nou efect vizual sau vrei să propui o îmbunătățire pentru albumul foto?</p>
      <p>Secțiunea de discuții și feedback pentru utilizatorii <strong>Coding2go</strong> este în curs de extindere. Revino în curând pentru noutăți!</p>
    `
  }
};

function openMenuSummary(key) {
  hideSidebar();
  const data = menuSummaries[key];
  const overlay = document.getElementById('menuSummaryOverlay');
  const titleEl = document.getElementById('menuSummaryTitle');
  const bodyEl = document.getElementById('menuSummaryBody');
  if (!data || !overlay) return;

  titleEl.textContent = data.title;
  bodyEl.innerHTML = data.html;
  overlay.classList.add('active');
}

function closeMenuSummary() {
  hideSidebar();
  const overlay = document.getElementById('menuSummaryOverlay');
  // if (overlay) overlay.classList.remove('active');
  if (overlay) {
     overlay.classList.remove('active');
  }
  showSidebar();
}
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

window.addEventListener('load', () => {
  window.scrollTo({ top: 0, behavior: 'instant' });
});

// ============================================================================
// 2. PAUZĂ PE POZELE DIN CARUSEL LA HOVER / TOUCH
// ============================================================================
// const toatePozele = document.querySelectorAll('.item1, .item2, .item3, .item4, .item5');

// toatePozele.forEach((poza) => {
//   const opresteAnimatia = () => {
//     toatePozele.forEach((p) => (p.style.animationPlayState = 'paused'));
//     poza.style.zIndex = '100';
//   };

//   const pornesteAnimatia = () => {
//     toatePozele.forEach((p) => (p.style.animationPlayState = 'running'));
//     poza.style.zIndex = '';
//   };

//   poza.addEventListener('mouseenter', opresteAnimatia);
//   poza.addEventListener('mouseleave', pornesteAnimatia);
//   poza.addEventListener('touchstart', opresteAnimatia, { passive: true });
//   poza.addEventListener('touchend', pornesteAnimatia);
// });

// ============================================================================
// 2. PAUZĂ PE CARUSEL + MĂRIRE PE ITEM3 LA TAP (COMUTARE LA ATINGERE)
// ============================================================================
// ============================================================================
// 2. PAUZĂ PE CARUSEL + MĂRIRE DOAR PE POZA DIN VÂRF LA TAP
// ============================================================================
const toatePozele = document.querySelectorAll('.item1, .item2, .item3, .item4, .item5');
let isCaruselPausedByTap = false;

const opresteCaruselSiMaresteItem3 = (poza) => {
  // Ignoră complet pozele din afara poziției de vârf (z-index: 3)
  if (window.getComputedStyle(poza).zIndex !== '3') return;

  toatePozele.forEach((p) => {
    p.style.animationPlayState = 'paused';
    p.classList.remove('is-tapped');
    p.style.zIndex = '';
  });

  poza.style.zIndex = '200';
  poza.classList.add('is-tapped');
};

const pornesteCarusel = () => {
  isCaruselPausedByTap = false;
  toatePozele.forEach((p) => {
    p.style.animationPlayState = 'running';
    p.classList.remove('is-tapped');
    p.style.zIndex = '';
  });
};

toatePozele.forEach((poza) => {
  // Pe desktop (mouse hover)
  poza.addEventListener('mouseenter', () => {
    if (!isCaruselPausedByTap) {
      toatePozele.forEach((p) => (p.style.animationPlayState = 'paused'));
      poza.style.zIndex = '100';
    }
  });

  poza.addEventListener('mouseleave', () => {
    if (!isCaruselPausedByTap) {
      toatePozele.forEach((p) => (p.style.animationPlayState = 'running'));
      poza.style.zIndex = '';
    }
  });

  // Pe telefon (tap scurt pe poza din vârf -> îngheață și mărește; al doilea tap -> pornește)
  poza.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCaruselPausedByTap && poza.classList.contains('is-tapped')) {
      pornesteCarusel();
    } else {
      if (window.getComputedStyle(poza).zIndex !== '3') return;
      isCaruselPausedByTap = true;
      opresteCaruselSiMaresteItem3(poza);
    }
  });
});

// Dacă atingi oriunde altundeva pe ecran, caruselul repornește
document.addEventListener('touchstart', () => {
  if (isCaruselPausedByTap) {
    pornesteCarusel();
  }
}, { passive: true });


// ============================================================================
// 3. BUTON LOGIN (#login-toggle)
// ============================================================================
const loginToggle = document.getElementById('login-toggle');

if (loginToggle) {
  loginToggle.addEventListener('change', () => {
    if (loginToggle.checked) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

// ============================================================================
// 4. PANOUL TRAPEZ GLISANT (VIZIBIL 34PX -> CONSTANT PÂNĂ LA 38% PE OX)
// ============================================================================
const drawer = document.getElementById('trapezDrawer');
const handle = document.getElementById('resizeHandle');
const content = document.getElementById('trapezContent');

const MIN_VISIBLE_W = 34; // <-- Mai în stânga (era 20px, acum 34px)
let currentVisibleW = MIN_VISIBLE_W;

const getHeadRatio = () => (window.innerWidth <= 950 ? 0.14 : 0.08);
const getMaxRatio = () => (window.innerWidth <= 950 ? 0.78 : 0.38);

const applyVisibleWidth = (targetW) => {
  if (!drawer || !content) return;
  const headW = window.innerWidth * getHeadRatio();
  const maxW = window.innerWidth * getMaxRatio();
  const clampedW = Math.min(Math.max(targetW, MIN_VISIBLE_W), maxW);
  currentVisibleW = clampedW;
 
  if (clampedW <= headW) {
    drawer.style.width = headW + 'px';
    drawer.style.setProperty('--tx', (headW - clampedW) + 'px');
  } else {
    drawer.style.setProperty('--tx', '0px');
    drawer.style.width = clampedW + 'px';
  }

  const showContent = clampedW >= window.innerWidth * (getHeadRatio() + 0.06);
  content.style.opacity = showContent ? '1' : '0';
  content.style.pointerEvents = showContent ? 'auto' : 'none';
  drawer.classList.toggle('is-closed', clampedW <= MIN_VISIBLE_W + 10);
};

if (drawer && handle && content) {
  let isDragging = false;
  let startX = 0;
  let startVisibleW = MIN_VISIBLE_W;
  let hasMoved = false;

  drawer.classList.add('is-dragging');
  applyVisibleWidth(MIN_VISIBLE_W);
  requestAnimationFrame(() => {
    drawer.classList.remove('is-dragging');
  });

  window.addEventListener('resize', () => {
    applyVisibleWidth(currentVisibleW);
  });

  handle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    isDragging = true;
    hasMoved = false;
    startX = e.clientX;
    startVisibleW = currentVisibleW;
    drawer.classList.add('is-dragging');
  });

  handle.addEventListener('pointermove', (e) => {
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
    drawer.classList.remove('is-dragging');

    if (!hasMoved) {
      const maxW = window.innerWidth * getMaxRatio();
      if (currentVisibleW <= MIN_VISIBLE_W + 15) {
        applyVisibleWidth(maxW);
      } else {
        applyVisibleWidth(MIN_VISIBLE_W);
      }
    }
  };

  handle.addEventListener('pointerup', endPointer);
  handle.addEventListener('pointercancel', endPointer);
}

// ============================================================================
// 5. CIRCUITUL POZELOR: DROP PE ITEM6 (PC / SITE EXTERN / MOBIL) + CLOUD
// ============================================================================
const dropZone = document.getElementById('dropZoneItem6');
const mobileFileInput = document.getElementById('mobileFileInput');
const dropStatus = document.getElementById('dropStatus');
const uploadBox = document.getElementById('uploadBox');
const photoTitleInput = document.getElementById('photoTitleInput');
const saveToCloudBtn = document.getElementById('saveToCloudBtn');
const albumSearchInput = document.getElementById('albumSearchInput');
const albumList = document.getElementById('albumList');

let pendingFile = null;       // Fișier din PC sau telefon
let pendingExternalUrl = '';  // Link tras de pe un site extern
let albumCache = [];          // Lista pozelor din Cloud
let carouselIndex = 0;        // Următorul slot din carusel (item1..item5)

const setDropMessage = (msg) => {
  if (!dropStatus) return;
  dropStatus.textContent = msg;
  dropStatus.classList.toggle('visible', Boolean(msg));
};

// Comprimă automat pozele mari de pe telefon/PC la max 1200px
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
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        'image/jpeg',
        0.82
      );
    };
    reader.readAsDataURL(file);
  });

// Pregătește o imagine locală (PC sau Mobil) pe item6
const handleLocalFile = (file) => {
  if (!file || !file.type.startsWith('image/')) {
    setDropMessage('Selectează o imagine validă!');
    return;
  }
  pendingFile = file;
  pendingExternalUrl = '';

  const previewUrl = URL.createObjectURL(file);
  dropZone.style.backgroundImage = 'url("' + previewUrl + '")';
  setDropMessage('Gata de salvare ->');

  photoTitleInput.value = file.name.replace(/\.[^/.]+$/, '').slice(0, 35);
  uploadBox.style.display = 'flex';
  applyVisibleWidth(window.innerWidth * getMaxRatio());
  photoTitleInput.focus();
};

// Pregătește o imagine trasă de pe un site extern
const handleExternalUrl = (url) => {
  if (!url) return;
  pendingFile = null;
  pendingExternalUrl = url;

  dropZone.style.backgroundImage = 'url("' + url + '")';
  setDropMessage('Poză externă ->');

  photoTitleInput.value = '';
  uploadBox.style.display = 'flex';
  applyVisibleWidth(window.innerWidth * getMaxRatio());
  photoTitleInput.focus();
};
// ============================================================================
// 5.5. LIPIRE POZĂ DIN CLIPBOARD (CTRL+V PE PC + BUTON PASTE PE TELEFON)
// ============================================================================
// 1. Oriunde în pagină cu Ctrl + V (PC / Laptop)
window.addEventListener('paste', (e) => {
  const items = e.clipboardData && e.clipboardData.items;
  if (!items) return;

  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        e.preventDefault();
        handleLocalFile(file);
        setDropMessage('Poză lipită din Clipboard!');
      }
      break;
    }
  }
});

// 2. Prin butonul "📋 Lipește din Clipboard" (ideal pentru Telefon)
// 2. Prin butonul "📋 Lipește din Clipboard" (acceptă atât imagine, cât și link pe Telefon)
const pasteClipboardBtn = document.getElementById('pasteClipboardBtn');
if (pasteClipboardBtn) {
  pasteClipboardBtn.addEventListener('click', async () => {
    try {
      // Prima încercare: citire imagine directă din clipboard
      if (navigator.clipboard && navigator.clipboard.read) {
        const clipboardItems = await navigator.clipboard.read();
        for (const clipItem of clipboardItems) {
          const imageType = clipItem.types.find((t) => t.startsWith('image/'));
          if (imageType) {
            const blob = await clipItem.getType(imageType);
            const file = new File([blob], 'clipboard-photo.png', { type: imageType });
            handleLocalFile(file);
            setDropMessage('Poză lipită din Clipboard!');
            return;
          }
        }
      }

      // A doua încercare: dacă telefonul a copiat link-ul (URL-ul) pozei
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = (await navigator.clipboard.readText()).trim();
        if (text.startsWith('http://') || text.startsWith('https://')) {
          handleExternalUrl(text);
          setDropMessage('Link poză lipit!');
          return;
        }
      }

      alert('Nu am găsit o imagine sau un link valid în clipboard.');
    } catch (err) {
      console.error('Eroare clipboard:', err);
      alert('Apasă „Permite” (Allow Paste) când telefonul îți cere acces la clipboard.');
    }
  });
}

// Evenimente Drag & Drop pe item6
if (dropZone) {
  ['dragenter', 'dragover'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('drag-over');
    });
  });

  dropZone.addEventListener('drop', (e) => {
    // Cazul 1: Fișier tras din calculator
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleLocalFile(e.dataTransfer.files.item(0));
      return;
    }

    // Cazul 2: Poză trasă de pe un site extern (folosind DOMParser, fără regex)
    const htmlData = e.dataTransfer.getData('text/html');
    if (htmlData) {
      const doc = new DOMParser().parseFromString(htmlData, 'text/html');
      const imgEl = doc.querySelector('img');
      if (imgEl && imgEl.src) {
        handleExternalUrl(imgEl.src);
        return;
      }
    }

    const uriData = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    if (uriData && uriData.startsWith('http')) {
      handleExternalUrl(uriData.split('\n').at(0).trim());
    }
  });

  // Tap / Click pe item6 -> deschide galeria telefonului sau selectorul de fișiere
 // Funcție reutilizabilă de Paste din Clipboard (imagine sau link)
const pasteFromClipboardToItem6 = async () => {
  try {
    if (navigator.clipboard && navigator.clipboard.read) {
      const clipboardItems = await navigator.clipboard.read();
      for (const clipItem of clipboardItems) {
        const imageType = clipItem.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await clipItem.getType(imageType);
          const file = new File([blob], 'clipboard-photo.png', { type: imageType });
          handleLocalFile(file);
          setDropMessage('Poză lipită din Clipboard!');
          return;
        }
      }
    }

    if (navigator.clipboard && navigator.clipboard.readText) {
      const text = (await navigator.clipboard.readText()).trim();
      if (text.startsWith('http://') || text.startsWith('https://')) {
        handleExternalUrl(text);
        setDropMessage('Link poză lipit!');
        return;
      }
    }

    alert('Nu ai nicio imagine sau link copiat în clipboard.');
  } catch (err) {
    console.error('Eroare clipboard:', err);
    alert('Apasă „Permite” (Allow Paste) când browserul îți cere acces la clipboard.');
  }
};

// Pe mobil: Tap scurt -> Galerie | Ținut apăsat (Long Press 0.6s) -> Paste din Clipboard
let longPressTimer = null;
let isLongPressTriggered = false;

dropZone.addEventListener('touchstart', () => {
  isLongPressTriggered = false;
  longPressTimer = setTimeout(() => {
    isLongPressTriggered = true;
    pasteFromClipboardToItem6();
  }, 600);
}, { passive: true });

dropZone.addEventListener('touchend', () => {
  clearTimeout(longPressTimer);
});

dropZone.addEventListener('touchmove', () => {
  clearTimeout(longPressTimer);
});

// Blochează meniul clasic al telefonului la ținut apăsat pe item6
dropZone.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

// Click / Tap scurt -> deschide Galeria (doar dacă nu a fost Long Press)
dropZone.addEventListener('click', () => {
  if (isLongPressTriggered) {
    isLongPressTriggered = false;
    return;
  }
  mobileFileInput.click();
});


  mobileFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleLocalFile(e.target.files.item(0));
    }
  });
}

// Salvare efectivă în Supabase (Storage + Tabelul album_poze)
// ============================================================================
// SALVARE EFECTIVĂ ÎN SUPABASE (PRIN FETCH NATIV - FĂRĂ DEPENDENȚE EXTERNE)
// ============================================================================
// ============================================================================
// SALVARE EFECTIVĂ ÎN SUPABASE (PRIN FETCH NATIV - FĂRĂ DEPENDENȚE EXTERNE)
// ============================================================================
if (saveToCloudBtn) {
  saveToCloudBtn.addEventListener('click', async () => {
    const titlu = photoTitleInput.value.trim() || 'Poză familie';
    saveToCloudBtn.disabled = true;
    saveToCloudBtn.textContent = 'Se încarcă...';

    try {
      let finalUrl = pendingExternalUrl;

      // 1. Dacă este fișier din PC/telefon, îl comprimăm și îl urcăm în bucket-ul "poze"
      if (pendingFile) {
        const compressedBlob = await compressImage(pendingFile);
        const fileName = Date.now() + '_' + Math.random().toString(36).slice(2, 8) + '.jpg';

        const uploadRes = await fetch(
          SUPABASE_URL + '/storage/v1/object/poze/' + fileName,
          {
            method: 'POST',
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: 'Bearer ' + SUPABASE_KEY,
              'Content-Type': 'image/jpeg',
              'x-upsert': 'true'
            },
            body: compressedBlob
          }
        );

        if (!uploadRes.ok) {
          const errText = await uploadRes.text();
          throw new Error('Eroare upload poză: ' + errText);
        }

        finalUrl = SUPABASE_URL + '/storage/v1/object/public/poze/' + fileName;
      }

      if (!finalUrl) throw new Error('Nu există nicio imagine selectată.');

      // 2. Salvăm intrarea în tabelul album_poze (REPARAT: application/json)
      const dbRes = await fetch(SUPABASE_URL + '/rest/v1/album_poze', {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + SUPABASE_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({ titlu: titlu, url: finalUrl })
      });

      if (!dbRes.ok) {
        const errText = await dbRes.text();
        throw new Error('Eroare salvare în tabel: ' + errText);
      }

      // 3. Resetăm zona de upload și reîncărcăm albumul
      pendingFile = null;
      pendingExternalUrl = '';
      photoTitleInput.value = '';
      uploadBox.style.display = 'none';
      dropZone.style.backgroundImage = 'url("poze/drag-here.png")';
      setDropMessage('Salvat în Cloud!');
      setTimeout(() => setDropMessage(''), 2500);

      await loadAlbumFromCloud();
    } catch (err) {
      console.error('Eroare la salvare:', err);
      alert(err.message || 'Eroare la salvare în Supabase.');
    } finally {
      saveToCloudBtn.disabled = false;
      saveToCloudBtn.textContent = 'Salvează în Cloud';
    }
  });
}

// ============================================================================
// 6. AFIȘARE ALBUM, SEARCH, SELECT ÎN CARUSEL ȘI ȘTERGERE
// ============================================================================
  // ============================================================================
// 6. GESTIONARE SETURI DE EXACT 5 POZE (ITEM3 ÎN PRIM-PLAN + ISTORIC CLOUD)
// ============================================================================
const applySetBtn = document.getElementById('applySetBtn');
const savedSetsSelect = document.getElementById('savedSetsSelect');

// Ordinea sloturilor din carusel (item3 este poziția #1, cea de sus)
const slotOrder = ['.item3', '.item1', '.item2', '.item4', '.item5'];

let selectedFive = [];   // Reține exact cele 5 poze selectate curent
let savedSetsCache = []; // Reține seturile salvate în Supabase

// Aplică un set de 5 poze în carusel
const applyFiveToCarousel = (fivePhotos) => {
  if (!Array.isArray(fivePhotos) || fivePhotos.length !== 5) return;
  const slots = slotOrder.map((sel) => document.querySelector(sel)).filter(Boolean);

  fivePhotos.forEach((photo, idx) => {
    if (slots[idx]) {
      slots[idx].style.backgroundImage = 'url("' + photo.url + '")';
      slots[idx].textContent = photo.titlu;
    }
  });
};

// Actualizează textul și starea butonului "Selectează 5 poze (X/5)"
const updateSetButtonUI = () => {
  if (!applySetBtn) return;
  const count = selectedFive.length;

  if (count === 5) {
    applySetBtn.disabled = false;
    applySetBtn.style.opacity = '1';
    applySetBtn.textContent = '▶ Pornește Prezentarea (5/5)';
  } else {
    applySetBtn.disabled = true;
    applySetBtn.style.opacity = '0.6';
    applySetBtn.textContent = 'Selectează 5 poze (' + count + '/5)';
  }
};

// Adaugă sau scoate o poză din selecția de 5
const togglePhotoSelection = (photo) => {
  const existingIdx = selectedFive.findIndex((p) => p.id === photo.id);

  if (existingIdx !== -1) {
    // Dacă era deja selectată, o scoatem
    selectedFive.splice(existingIdx, 1);
  } else {
    if (selectedFive.length >= 5) {
      setDropMessage('Ai ales deja 5 poze! Debifează una.');
      setTimeout(() => setDropMessage(''), 2500);
      return;
    }
    selectedFive.push(photo);
  }

  updateSetButtonUI();
  renderAlbumList(albumSearchInput ? albumSearchInput.value : '');
};

// Când utilizatorul apasă "Pornește Prezentarea (5/5)"
if (applySetBtn) {
  applySetBtn.addEventListener('click', async () => {
    if (selectedFive.length !== 5) return;

    applySetBtn.disabled = true;
    applySetBtn.textContent = 'Se salvează setul...';

    // 1. Aplicăm imediat pozele în carusel
    applyFiveToCarousel(selectedFive);

    // 2. Salvăm setul în Supabase ca "rezervor istoric"
    const now = new Date();
    const setName =
      'Set ' +
      now.toLocaleDateString('ro-RO', { day: '2-digit', month: 'short' }) +
      ' ' +
      now.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }) +
      ' (' +
      selectedFive[0].titlu.slice(0, 12) +
      ')';

    try {
      const res = await fetch(SUPABASE_URL + '/rest/v1/seturi_prezentare', {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + SUPABASE_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({
          nume: setName,
          poze: selectedFive
        })
      });

      if (res.ok) {
        setDropMessage('Prezentare activă & salvată!');
        setTimeout(() => setDropMessage(''), 2500);
        await loadSavedSetsFromCloud();
      }
    } catch (err) {
      console.error('Eroare salvare set:', err);
    } finally {
      // Golim selecția curentă pentru următoarea pregătire
      selectedFive = [];
      updateSetButtonUI();
      renderAlbumList(albumSearchInput ? albumSearchInput.value : '');
    }
  });
}

// Încarcă lista de seturi anterioare din Supabase
const loadSavedSetsFromCloud = async (autoApplyLatest = false) => {
  if (!savedSetsSelect) return;
  try {
    const res = await fetch(
      SUPABASE_URL + '/rest/v1/seturi_prezentare?select=*&order=created_at.desc',
      {
        method: 'GET',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + SUPABASE_KEY
        }
      }
    );

    if (!res.ok) return;
    const sets = await res.json();
    savedSetsCache = sets || [];

    savedSetsSelect.innerHTML =
      '<option value="">📂 Seturi salvate (' + savedSetsCache.length + ')...</option>';

    savedSetsCache.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.nume;
      savedSetsSelect.appendChild(opt);
    });

    // La deschiderea site-ului, încarcă automat ultimul set de 5 poze salvat
    if (autoApplyLatest && savedSetsCache.length > 0) {
      applyFiveToCarousel(savedSetsCache[0].poze);
      savedSetsSelect.value = savedSetsCache[0].id;
    }
  } catch (err) {
    console.error('Eroare încărcare seturi:', err);
  }
};

// Când utilizatorul alege un set vechi din meniul dropdown
if (savedSetsSelect) {
  savedSetsSelect.addEventListener('change', () => {
    const chosenId = Number(savedSetsSelect.value);
    if (!chosenId) return;
    const foundSet = savedSetsCache.find((s) => s.id === chosenId);
    if (foundSet && foundSet.poze) {
      applyFiveToCarousel(foundSet.poze);
      setDropMessage('Set încărcat: ' + foundSet.nume);
      setTimeout(() => setDropMessage(''), 2500);
    }
  });
}

// ============================================================================
// 7. ȘTERGERE, ÎNCĂRCARE REZERVOR POZE ȘI AFIȘARE LISTĂ CU ECUSOANE 1..5
// ============================================================================
const deletePhotoFromCloud = async (photo) => {
  if (!confirm('Ștergi poza "' + photo.titlu + '" din rezervorul Cloud?')) return;

  try {
    if (photo.url.includes('/storage/v1/object/public/poze/')) {
      const fileName = photo.url.split('/poze/').pop();
      if (fileName) {
        await fetch(SUPABASE_URL + '/storage/v1/object/poze/' + fileName, {
          method: 'DELETE',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: 'Bearer ' + SUPABASE_KEY
          }
        });
      }
    }

    const delRes = await fetch(
      SUPABASE_URL + '/rest/v1/album_poze?id=eq.' + photo.id,
      {
        method: 'DELETE',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + SUPABASE_KEY
        }
      }
    );

    if (!delRes.ok) throw new Error('Nu s-a putut șterge din baza de date.');

    // O scoatem și din selecția curentă dacă era bifată
    selectedFive = selectedFive.filter((p) => p.id !== photo.id);
    updateSetButtonUI();

    await loadAlbumFromCloud();
  } catch (err) {
    console.error('Eroare la ștergere:', err);
    alert(err.message);
  }
};

const loadAlbumFromCloud = async () => {
  if (!albumList) return;
  try {
    const res = await fetch(
      SUPABASE_URL + '/rest/v1/album_poze?select=*&order=created_at.desc',
      {
        method: 'GET',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + SUPABASE_KEY
        }
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error('Status ' + res.status + ': ' + errText);
    }

    const data = await res.json();
    albumCache = data || [];
    renderAlbumList(albumSearchInput ? albumSearchInput.value : '');
  } catch (err) {
    console.error('Eroare detaliată Cloud:', err);
    albumList.innerHTML = '<p class="album-empty">' + err.message + '</p>';
  }
};

const renderAlbumList = (filterText = '') => {
  if (!albumList) return;
  const query = filterText.toLowerCase().trim();
  const filtered = albumCache.filter((p) =>
    (p.titlu || '').toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    albumList.innerHTML = '<p class="album-empty">Nicio poză în rezervor încă.</p>';
    return;
  }

  albumList.innerHTML = '';
  filtered.forEach((photo) => {
    const selectedIdx = selectedFive.findIndex((p) => p.id === photo.id);
    const isSelected = selectedIdx !== -1;

    const item = document.createElement('div');
    item.className = 'album-item';
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.justifyContent = 'space-between';
    item.style.gap = '8px';
    item.style.padding = '6px';
    item.style.borderRadius = '6px';
    item.style.marginBottom = '4px';
    item.style.borderBottom = '1px solid rgba(255,255,255,0.15)';
    item.style.background = isSelected ? 'rgba(46, 204, 113, 0.25)' : 'transparent';

    const leftPart = document.createElement('div');
    leftPart.style.display = 'flex';
    leftPart.style.alignItems = 'center';
    item.style.cursor = 'pointer';
    leftPart.style.gap = '8px';
    leftPart.style.flex = '1';
    leftPart.title = 'Click pentru a selecta în setul de 5 poze';

    // Ecuson cu numărul de ordine (1..5) dacă poza este selectată
    if (isSelected) {
      const badge = document.createElement('span');
      badge.textContent = selectedIdx + 1;
      badge.style.background = '#2ecc71';
      badge.style.color = '#000';
      badge.style.fontWeight = 'bold';
      badge.style.fontSize = '12px';
      badge.style.width = '20px';
      badge.style.height = '20px';
      badge.style.borderRadius = '50%';
      badge.style.display = 'flex';
      badge.style.alignItems = 'center';
      badge.style.justifyContent = 'center';
      badge.style.flexShrink = '0';
      leftPart.appendChild(badge);
    }

    const thumb = document.createElement('img');
    thumb.src = photo.url;
    thumb.alt = photo.titlu;
    thumb.style.width = '42px';
    thumb.style.height = '42px';
    thumb.style.objectFit = 'cover';
    thumb.style.borderRadius = '6px';

    const titleSpan = document.createElement('span');
    titleSpan.textContent = photo.titlu;
    titleSpan.style.fontSize = '13px';

    leftPart.appendChild(thumb);
    leftPart.appendChild(titleSpan);
    leftPart.addEventListener('click', () => togglePhotoSelection(photo));

    const delBtn = document.createElement('button');
delBtn.textContent = '✕';
delBtn.title = 'Șterge definitv din Cloud';
delBtn.style.background = 'rgba(220, 50, 50, 0.8)';
delBtn.style.color = '#fff';
delBtn.style.border = 'none';
delBtn.style.borderRadius = '4px';
delBtn.style.padding = '4px 8px';
delBtn.style.cursor = 'pointer';
delBtn.addEventListener('click', (e) => {
e.stopPropagation();
deletePhotoFromCloud(photo);
});
item.appendChild(leftPart);
item.appendChild(delBtn);
albumList.appendChild(item);
});
};
if (albumSearchInput) {
albumSearchInput.addEventListener('input', (e) => {
renderAlbumList(e.target.value);
});
}
// Pornire automată: încarcă rezervorul de poze și aplică ultimul set de 5 salvat
loadAlbumFromCloud();
loadSavedSetsFromCloud(true);


// -=-=--=-=-=-=-==---=--==--=-=-=--=-=-=-=--=-=-=---=-=-=-
// SPLASH BANNER
// -=-=-=-=-=--=--=-=-=-=-=-=-=-=-=-==-==-==-=----=-=-=-=-=

window.addEventListener("DOMContentLoaded", () => {
  const splash = document.getElementById("splashBanner");
  if (!splash) return;

  // Rămâne afișat 2 secunde (2000 ms), apoi dispare lin
  setTimeout(() => {
    splash.classList.add("hide");

    // Opțional: îl eliminăm complet din DOM după ce s-a terminat tranziția de fade-out (0.5s)
    setTimeout(() => {
      splash.remove();
    }, 500);
  }, 2000);
});

(function () {
  const splash = document.getElementById("splashBanner");
  if (!splash) return;

  // Verificăm dacă utilizatorul a intrat deja în această sesiune
  if (sessionStorage.getItem("splashShown") === "true") {
    // Dacă a dat doar refresh, îl scoatem instant fără să mai aștepte 2s
    splash.remove();
    return;
  }

  // Marcăm că a fost afișat la intrarea principală
  sessionStorage.setItem("splashShown", "true");

  // Îl ținem exact 2 secunde (2000ms), apoi intrăm în site
  setTimeout(() => {
    splash.classList.add("hide");
    setTimeout(() => {
      splash.remove();
    }, 450);
  }, 2000);
})();
