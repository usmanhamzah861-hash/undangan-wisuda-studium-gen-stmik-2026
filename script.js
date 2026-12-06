/* =====================================================================
   [BLOK 01] INISIALISASI ELEMEN & STATE TRANSISI PEMBUKA
   Menyimpan referensi elemen utama halaman pembuka serta variabel status
   untuk mengontrol alur pemutaran video portal dan kemunculan judul.
   ===================================================================== */
const openingPage = document.getElementById("opening-page");
const openingLogo = document.getElementById("opening-logo");
const openingText = document.querySelector(".opening-text");
const portalMask = document.querySelector(".portal-mask");
const openingPortal = document.querySelector(".opening-portal");
const invitationTitle = document.querySelector(".invitation-title");

let isOpeningStarted = false;
let hasTriggeredFocusZoom = false;
let hasTriggeredTitleReveal = false;
let focusMonitorId = null;
let titleRevealTimerId = null;
let videoFallbackTimerId = null;

/* =====================================================================
   [BLOK 02] PEMANTAUAN FOKUS AKHIR VIA REQUESTANIMATIONFRAME
   Dipicu lebih awal (sisa <= 2.1s atau progres >= 0.65) agar momen logo
   emboss menjadi fokus terasa jelas sebelum masuk fase outro.
   ===================================================================== */
function monitorFocusZoom() {
  if (hasTriggeredFocusZoom || !openingPortal) return;

  const duration = openingPortal.duration;
  if (Number.isFinite(duration) && duration > 0) {
    const remainingTime = duration - openingPortal.currentTime;
    const progressRatio = openingPortal.currentTime / duration;

    if (remainingTime <= 2.1 || progressRatio >= 0.65) {
      hasTriggeredFocusZoom = true;
      openingLogo?.classList.add("is-focus");
      portalMask?.classList.add("is-focus");
      return;
    }
  }

  if (!openingPortal.paused && !openingPortal.ended) {
    focusMonitorId = requestAnimationFrame(monitorFocusZoom);
  }
}

/* =====================================================================
   [BLOK 03] OUTRO HIBRIDA MENUJU JUDUL UNDANGAN (.is-revealing-title)
   Jeda 1950ms memberi waktu logo emboss menetap sejenak lalu memudar
   halus sementara judul utama muncul tanpa jeda latar kosong.
   ===================================================================== */
function triggerHybridTitleReveal() {
  if (hasTriggeredTitleReveal) return;
  hasTriggeredTitleReveal = true;

  cancelAnimationFrame(focusMonitorId);
  clearTimeout(videoFallbackTimerId);

  openingLogo?.classList.remove("active");
  openingLogo?.classList.add("is-revealing-title");
  portalMask?.classList.add("is-revealing-title");
  openingPortal?.classList.add("is-finished", "is-revealing-title");
  openingPage?.classList.add("is-revealing-title");

  clearTimeout(titleRevealTimerId);
  titleRevealTimerId = window.setTimeout(function () {
    openingPage?.classList.add("is-transition-end");
    invitationTitle?.classList.add("is-visible");
  }, 1950);
}

/* =====================================================================
   [BLOK 04] AKSI KLIK LOGO & PEMUTARAN VIDEO PORTAL
   Mengaktifkan status transisi pembuka, menyalakan audio video portal,
   dan menjalankan pemantau fokus dengan timer cadangan bila video tertahan.
   ===================================================================== */
/* =====================================================================
   [BLOK 04] AKSI KLIK LOGO & PEMUTARAN VIDEO PORTAL
   Mengaktifkan status transisi pembuka, menyalakan audio video portal,
   dan menjalankan pemantau fokus dengan timer cadangan bila video tertahan.
   ===================================================================== */
let endFallbackTimerId = null;

function handleOpeningStart(event) {
  if (event) {
    event.preventDefault();
  }

  if (isOpeningStarted) return;
  isOpeningStarted = true;

  openingText?.classList.add("is-hidden");
  openingPage?.classList.add("is-opening");
  openingLogo?.classList.add("active", "is-transforming");
  portalMask?.classList.add("is-active");
  openingPortal?.classList.add("is-visible");

  if (!openingPortal) {
    triggerHybridTitleReveal();
    return;
  }

  openingPortal.muted = false;
  openingPortal.playsInline = true;
  openingPortal.setAttribute("playsinline", "");
  openingPortal.setAttribute("webkit-playsinline", "");

  if (openingPortal.readyState >= 2 && openingPortal.currentTime > 0) {
    try {
      openingPortal.currentTime = 0;
    } catch (_) {
      // Abaikan jika peramban belum mengizinkan seek sebelum metadata siap
    }
  }

  const scheduleEndFallback = function () {
    clearTimeout(endFallbackTimerId);
    endFallbackTimerId = window.setTimeout(function () {
      if (!hasTriggeredTitleReveal) {
        triggerHybridTitleReveal();
      }
    }, 4500);
  };

  const startMonitor = function () {
    cancelAnimationFrame(focusMonitorId);
    focusMonitorId = requestAnimationFrame(monitorFocusZoom);
    scheduleEndFallback();
  };

  const playPromise = openingPortal.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise
      .then(function () {
        startMonitor();
      })
      .catch(function () {
        openingPortal.addEventListener("playing", startMonitor, { once: true });
        window.setTimeout(function () {
          if (!hasTriggeredTitleReveal && openingPortal.paused) {
            triggerHybridTitleReveal();
          }
        }, 1200);
      });
  } else {
    startMonitor();
  }

  // Cadangan fokus jika video tertahan / gagal berjalan dalam 2200ms
  clearTimeout(videoFallbackTimerId);
  videoFallbackTimerId = window.setTimeout(function () {
    if (!hasTriggeredFocusZoom && !hasTriggeredTitleReveal) {
      hasTriggeredFocusZoom = true;
      openingLogo?.classList.add("is-focus");
      portalMask?.classList.add("is-focus");
    }
  }, 2200);
}

/* =====================================================================
   [BLOK 05] EVENT LISTENER VIDEO, INTERAKSI LOGO & EFEK SUARA KLIK
   Menghubungkan klik/keyboard pada logo, akhir/error video portal, serta
   suara klik taktis saat tombol pembuka ditekan.
   ===================================================================== */
openingLogo?.addEventListener("click", handleOpeningStart);

openingLogo?.addEventListener("keydown", function (event) {
  if (event.key === "Enter" || event.key === " ") {
    handleOpeningStart(event);
  }
});

openingPortal?.addEventListener("ended", function () {
  triggerHybridTitleReveal();
});

openingPortal?.addEventListener("error", function () {
  triggerHybridTitleReveal();
});

const tacticalClickAudio = new Audio("assets/audio/logo-click.mp3");
tacticalClickAudio.preload = "auto";
tacticalClickAudio.volume = 0.6;

openingLogo?.addEventListener("pointerdown", function () {
  try {
    tacticalClickAudio.currentTime = 0;
    const playPromise = tacticalClickAudio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {});
    }
  } catch (_) {}
});

// Cadangan akhir jika video macet / tidak memicu 'ended' atau 'error' di ponsel
openingPortal?.addEventListener("stalled", function () {
  if (isOpeningStarted && !hasTriggeredTitleReveal) {
    triggerHybridTitleReveal();
  }
});

// Jika pengguna menyentuh layar saat transisi pembuka sudah berjalan dan tertahan
openingPage?.addEventListener(
  "touchstart",
  function () {
    if (isOpeningStarted && !hasTriggeredTitleReveal) {
      triggerHybridTitleReveal();
    }
  },
  { passive: true }
);

/* =====================================================================
   [BLOK 06] PENGAMAN PEMBERSIH BORDER / MARGIN & TAP HIGHLIGHT
   Menjaga margin/padding dokumen tetap gelap & bersih tanpa bingkai putih di
   tepi layar serta meredam efek sorotan sentuhan bawaan peramban.
   ===================================================================== */
function clearEdgeWhiteFrame() {
  document.documentElement.style.margin = "0";
  document.documentElement.style.padding = "0";
  document.documentElement.style.backgroundColor = "#050505";
  document.documentElement.style.overflowX = "clip";

  if (document.body) {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.backgroundColor = "#050505";
    document.body.style.overflowX = "clip";
  }

  if (openingPage) {
    openingPage.style.border = "none";
    openingPage.style.outline = "none";
  }
}

window.addEventListener("DOMContentLoaded", clearEdgeWhiteFrame);
window.addEventListener("resize", clearEdgeWhiteFrame);
clearEdgeWhiteFrame();

document
  .querySelectorAll("a, button, [role='button'], [tabindex], .scroll-cue")
  .forEach(function (el) {
    el.style.webkitTapHighlightColor = "transparent";
  });

/* =====================================================================
   [BLOK 07] KEMUNCULAN ISI UNDANGAN SAAT DIGULIR ATAU DIAKSES VIA HASH
   Memunculkan #isi-undangan secara halus menggunakan IntersectionObserver
   dengan fallback langsung bila peramban belum mendukung atau hash berubah.
   ===================================================================== */
(function () {
  const isiUndangan = document.getElementById("isi-undangan");
  if (!isiUndangan) return;

  function tampilkanIsiUndangan() {
    isiUndangan.classList.add("is-visible");
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            tampilkanIsiUndangan();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.08 }
    );
    observer.observe(isiUndangan);
  } else {
    tampilkanIsiUndangan();
  }

  window.addEventListener("hashchange", function () {
    if (window.location.hash === "#isi-undangan") {
      tampilkanIsiUndangan();
    }
  });
})();

/* =====================================================================
   [BLOK 08] KUNCI & BUKA AKSES ISI UNDANGAN SETELAH JUDUL UTAMA TAMPIL
   Mengunci akses awal sampai .invitation-title memiliki kelas .is-visible,
   lalu membuka akses #isi-undangan secara bertahap.
   ===================================================================== */
(function () {
  const htmlEl = document.documentElement;
  const titleEl = document.querySelector(".invitation-title");
  const isiUndangan = document.getElementById("isi-undangan");

  htmlEl.classList.add("is-opening-locked");

  function bukaAksesUndangan() {
    htmlEl.classList.remove("is-opening-locked");
    if (isiUndangan) {
      window.setTimeout(function () {
        isiUndangan.classList.add("is-unlocked");
        isiUndangan.classList.add("is-visible");
      }, 150);
    }
  }

  function cekStatusJudul() {
    if (!titleEl) {
      bukaAksesUndangan();
      return;
    }
    if (titleEl.classList.contains("is-visible")) {
      bukaAksesUndangan();
    }
  }

  cekStatusJudul();

  if (titleEl && "MutationObserver" in window) {
    const titleObserver = new MutationObserver(function () {
      cekStatusJudul();
      if (titleEl.classList.contains("is-visible")) {
        titleObserver.disconnect();
      }
    });
    titleObserver.observe(titleEl, {
      attributes: true,
      attributeFilter: ["class"]
    });
  }

  window.addEventListener("load", function () {
    window.setTimeout(cekStatusJudul, 400);
  });
})();



/* =====================================================================
   [BLOK 09] ANIMASI RASI CAHAYA (BEAM & NODE) SILANG-ARAH & LOOPING
   - Fase 1 (0%..50% siklus): Garis KIRI NAIK ke atas + Node KANAN TURUN
     ke bawah bersamaan; beamRight & nodeLeft dikunci mati (opacity: 0).
   - Fase 2 (50%..100% siklus): Node KIRI NAIK ke atas + Garis KANAN TURUN
     ke bawah bersamaan; beamLeft & nodeRight dikunci mati (opacity: 0).
   - Berjalan kontinyu dan looping di seluruh tinggi #isi-undangan.
   ===================================================================== */
(function () {
  const isiUndangan = document.getElementById("isi-undangan");
  if (!isiUndangan) return;

  const nodeLeft = isiUndangan.querySelector(".t-node-top");
  const nodeRight = isiUndangan.querySelector(".t-node-mid");
  const beamLeft = isiUndangan.querySelector(".t-beam-left");
  const beamRight = isiUndangan.querySelector(".t-beam-right");

  if (!nodeLeft || !nodeRight || !beamLeft || !beamRight) return;

  let startTime = null;

  // Matikan transisi CSS bawaan agar posisi & opacity 100% dikontrol rAF
  [nodeLeft, nodeRight, beamLeft, beamRight].forEach(function (el) {
    el.style.transition = "none";
    el.style.opacity = "0";
  });

  function getSectionHeight() {
    return Math.max(
      isiUndangan.scrollHeight || 0,
      isiUndangan.clientHeight || 0,
      isiUndangan.offsetHeight || 0,
      600
    );
  }

  // Kurva kemunculan & peluruhan halus di awal dan akhir fase
  function smoothEnvelope(p, fadeIn = 0.08, fadeOut = 0.08) {
    if (p <= 0 || p >= 1) return 0;
    const inFactor = fadeIn > 0 ? Math.min(1, p / fadeIn) : 1;
    const outFactor = fadeOut > 0 ? Math.min(1, (1 - p) / fadeOut) : 1;
    return Math.max(0, Math.min(1, Math.min(inFactor, outFactor)));
  }

  // Tempo stabil dengan pelembutan tipis di ujung agar tidak mengentak
  function steadyTempo(p) {
    const t = Math.max(0, Math.min(1, p));
    const smoothstep = t * t * (3 - 2 * t);
    return smoothstep * 0.22 + t * 0.78;
  }

  function hideElement(el) {
    el.style.opacity = "0";
  }

  function renderBeam(beamEl, progress, direction, isActive) {
    if (!isActive) {
      hideElement(beamEl);
      return;
    }

    const t = steadyTempo(progress);
    const h = getSectionHeight();
    const beamHeight = 96;

    // direction "up": dari bawah (h) ke atas (-beamHeight)
    // direction "down": dari atas (-beamHeight) ke bawah (h)
    const startY = direction === "up" ? h : -beamHeight;
    const endY = direction === "up" ? -beamHeight : h;
    const y = startY + (endY - startY) * t;

    const alpha = smoothEnvelope(progress, 0.08, 0.08) * 0.58;

    beamEl.style.transform = "translate3d(0, " + y.toFixed(1) + "px, 0)";
    beamEl.style.opacity = alpha.toFixed(3);
  }

  function renderNode(nodeEl, progress, pulsePhase, direction, isActive) {
    if (!isActive) {
      hideElement(nodeEl);
      return;
    }

    const t = steadyTempo(progress);
    const h = getSectionHeight();
    const margin = Math.max(36, Math.min(90, h * 0.06));

    // Karena .t-node punya top: 50%, offset relatif terhadap pusat adalah -(h/2 - margin) s/d +(h/2 - margin)
    const maxOffset = Math.max(120, h * 0.5 - margin);

    // direction "down": dari atas (-maxOffset) ke bawah (+maxOffset)
    // direction "up": dari bawah (+maxOffset) ke atas (-maxOffset)
    const startY = direction === "down" ? -maxOffset : maxOffset;
    const endY = direction === "down" ? maxOffset : -maxOffset;
    const y = startY + (endY - startY) * t;

    const alpha = smoothEnvelope(progress, 0.08, 0.08) * 0.78;
    const pulse = (Math.sin(pulsePhase) + 1) / 2;
    const scale = 0.9 + pulse * 0.16;
    const glow = 5 + pulse * 6;

    nodeEl.style.transform =
      "translate3d(0, " + y.toFixed(1) + "px, 0) scale(" + scale.toFixed(3) + ")";
    nodeEl.style.opacity = alpha.toFixed(3);
    nodeEl.style.boxShadow =
      "0 0 " +
      glow.toFixed(1) +
      "px rgba(248, 223, 170, 0.65), " +
      "0 0 " +
      (glow * 2.1).toFixed(1) +
      "px rgba(215, 169, 77, 0.32)";
  }

  function animateCrossConstellation(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsedSeconds = (timestamp - startTime) / 1000;

    // 1 siklus penuh = 16 detik (8 detik Fase 1, 8 detik Fase 2)
    const cycleDuration = 16;
    const cyclePos = (elapsedSeconds % cycleDuration) / cycleDuration;
    const isPhaseOne = cyclePos < 0.5;
    const phaseProgress = isPhaseOne ? cyclePos * 2 : (cyclePos - 0.5) * 2;
    const pulsePhase = elapsedSeconds * 2.4;

    if (isPhaseOne) {
      // Fase 1: Garis KIRI NAIK ke atas + Node KANAN TURUN ke bawah
      renderBeam(beamLeft, phaseProgress, "up", true);
      renderNode(nodeRight, phaseProgress, pulsePhase, "down", true);

      renderBeam(beamRight, 0, "down", false);
      renderNode(nodeLeft, 0, pulsePhase, "up", false);
    } else {
      // Fase 2: Node KIRI NAIK ke atas + Garis KANAN TURUN ke bawah
      renderNode(nodeLeft, phaseProgress, pulsePhase, "up", true);
      renderBeam(beamRight, phaseProgress, "down", true);

      renderBeam(beamLeft, 0, "up", false);
      renderNode(nodeRight, 0, pulsePhase, "down", false);
    }

    window.requestAnimationFrame(animateCrossConstellation);
  }

  window.requestAnimationFrame(animateCrossConstellation);
})();

/*
- Mengatur interaksi buka/tutup slider peta opsional (ala pintu garasi):
- - Mencari setiap elemen dengan atribut [data-map-drawer] dan tombol .map-drawer-bar di dalamnya.
- - Saat diklik/diketuk, mengubah class 'is-open' agar animasi CSS menyesuaikan tinggi
-   panel secara otomatis tanpa menimpa konten di bawahnya.
- - Memperbarui atribut aria-expanded serta teks petunjuk buka/tutup agar tetap sinkron.
 */
(() => {
  document.querySelectorAll('[data-map-drawer]').forEach((drawer) => {
    const button = drawer.querySelector('.map-drawer-bar');
    if (!button) return;

    const hint = button.querySelector('.map-drawer-hint');

    button.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(isOpen));
      if (hint) {
        hint.textContent = isOpen ? '*ketuk untuk menyembunyikan' : '*ketuk untuk menampilkan';
      }
    });
  });
})();

/*
- Kurasi Final Slider Musik Pojok Kanan Atas:
- 1. Menunggu jeda 1250ms saat outro logo emboss agar Mars tidak menyambar terlalu cepat.
- 2. Perpindahan trek langsung & responsif saat baris Live Perform atau Solo Guitar diklik.
- 3. Pemutaran berurutan & looping otomatis (Mars -> Solo Guitar -> Mars...).
- 4. Sinkronisasi visualizer vertikal di pintu slider dan highlight trek aktif.
 */
(() => {
  const openingPromptEl = document.querySelector('.opening-text');
  const marsEl = document.getElementById('audio-mars');
  const guitarEl = document.getElementById('audio-guitar');
  const sliderEl = document.getElementById('music-slider');
  const drawerTab = document.getElementById('music-drawer-tab');
  const toggleBtn = document.getElementById('music-toggle-btn');
  const iconEl = document.getElementById('music-btn-icon');
  const labelEl = document.getElementById('music-btn-label');
  const creditMars = document.getElementById('credit-mars');
  const creditGuitar = document.getElementById('credit-guitar');

  if (!marsEl || !guitarEl || !sliderEl || !toggleBtn) return;

  if (sliderEl.parentElement !== document.body) {
    document.body.appendChild(sliderEl);
  }
  if (marsEl.parentElement !== document.body) {
    document.body.appendChild(marsEl);
  }
  if (guitarEl.parentElement !== document.body) {
    document.body.appendChild(guitarEl);
  }

  marsEl.preload = 'auto';
  guitarEl.preload = 'auto';
  marsEl.load();
  guitarEl.load();

  const outroLogoDelayMs = 1250;

  const tracks = [
    {
      audio: marsEl,
      volume: 0.48,
      pauseAfterMs: 350,
      creditEl: creditMars
    },
    {
      audio: guitarEl,
      volume: 0.15,
      pauseAfterMs: 350,
      creditEl: creditGuitar
    }
  ];

  let currentIndex = 0;
  let openingTriggered = false;
  let userPaused = false;
  let revealTimer = null;
  let pauseTimer = null;

  const setDrawerOpen = (open) => {
    sliderEl.classList.toggle('is-open', open);
    if (drawerTab) {
      drawerTab.setAttribute('aria-expanded', String(open));
    }
  };

  const setActiveCredit = (idx, active = true) => {
    tracks.forEach((t, i) => {
      if (t.creditEl) {
        const isCurrentActive = active && i === idx;
        t.creditEl.classList.toggle('is-active', isCurrentActive);
        t.creditEl.setAttribute('aria-pressed', String(isCurrentActive));
      }
    });
  };

  const syncPausedUI = (paused) => {
    sliderEl.classList.toggle('is-paused', paused);
    toggleBtn.setAttribute('aria-pressed', String(paused));
    if (iconEl) iconEl.textContent = paused ? '▶' : '❚❚';
    if (labelEl) labelEl.textContent = paused ? 'Play' : 'Pause';
    setActiveCredit(currentIndex, !paused);
  };

  const playTrackDirect = (index, resetPosition = true) => {
    window.clearTimeout(pauseTimer);
    currentIndex = ((index % tracks.length) + tracks.length) % tracks.length;
    const target = tracks[currentIndex];

    // Hentikan trek lain segera tanpa memanggil .load() berulang pada trek target
    for (let i = 0; i < tracks.length; i += 1) {
      if (i !== currentIndex) {
        try {
          tracks[i].audio.pause();
          tracks[i].audio.currentTime = 0;
        } catch (_) {}
      }
    }

    target.audio.muted = false;
    target.audio.volume = target.volume;
    if (resetPosition) {
      try {
        target.audio.currentTime = 0;
      } catch (_) {}
    }

    userPaused = false;
    syncPausedUI(false);

    try {
      const playPromise = target.audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          userPaused = true;
          syncPausedUI(true);
        });
      }
    } catch (_) {
      userPaused = true;
      syncPausedUI(true);
    }
  };

  const pauseAll = () => {
    window.clearTimeout(revealTimer);
    window.clearTimeout(pauseTimer);
    userPaused = true;
    tracks.forEach((t) => {
      try {
        t.audio.pause();
      } catch (_) {}
    });
    syncPausedUI(true);
  };

  const resumeCurrent = () => {
    playTrackDirect(currentIndex, false);
  };

  if (drawerTab) {
    drawerTab.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextOpen = !sliderEl.classList.contains('is-open');
      setDrawerOpen(nextOpen);
    });
  }

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const activeAudio = tracks[currentIndex].audio;
    if (!activeAudio.paused && !userPaused) {
      pauseAll();
    } else {
      resumeCurrent();
    }
  });

  // Klik langsung pada baris Live Perform atau Solo Guitar -> langsung berpindah & tetap looping
  tracks.forEach((t, idx) => {
    if (t.creditEl) {
      t.creditEl.addEventListener('click', (e) => {
        e.stopPropagation();
        window.clearTimeout(revealTimer);
        sliderEl.classList.remove(
          'is-hidden-on-logo',
          'is-hidden-before-title-motion',
          'is-hidden-before-greeting'
        );
        playTrackDirect(idx, true);
      });
    }

    t.audio.addEventListener('ended', () => {
      if (userPaused) return;
      const nextIndex = (idx + 1) % tracks.length;
      pauseTimer = window.setTimeout(() => {
        if (!userPaused) {
          playTrackDirect(nextIndex, true);
        }
      }, t.pauseAfterMs);
    });
  });

  const scheduleAfterLogoOutro = () => {
    if (openingTriggered) return;
    openingTriggered = true;
    window.clearTimeout(revealTimer);

    revealTimer = window.setTimeout(() => {
      sliderEl.classList.remove(
        'is-hidden-on-logo',
        'is-hidden-before-title-motion',
        'is-hidden-before-greeting'
      );
      if (!userPaused) {
        playTrackDirect(0, true);
      }
    }, outroLogoDelayMs);
  };

  const handleOpeningGesture = (e) => {
    if (sliderEl.contains(e.target)) return;
    if (!openingTriggered) {
      scheduleAfterLogoOutro();
    }
  };

  document.addEventListener('pointerdown', handleOpeningGesture, { capture: true, passive: true });
  document.addEventListener('keydown', handleOpeningGesture, { capture: true, passive: true });

  if (openingPromptEl && 'MutationObserver' in window) {
    const logoObserver = new MutationObserver(() => {
      const style = window.getComputedStyle(openingPromptEl);
      const opacity = parseFloat(style.opacity || '1');
      if (
        !openingTriggered &&
        (style.display === 'none' || style.visibility === 'hidden' || opacity < 0.35)
      ) {
        scheduleAfterLogoOutro();
      }
    });
    logoObserver.observe(openingPromptEl, {
      attributes: true,
      attributeFilter: ['class', 'style', 'aria-hidden']
    });
  }

  setDrawerOpen(false);
  syncPausedUI(true);
})();


/* =====================================================================
   [BLOK AUDIO & VIDEO] VOLUME PORTAL OPENING + AUTO PAUSE/RESUME TAB
   - Meredam volume video pada area portal opening agar tidak terlalu bising,
     tanpa mengubah kode atau logika musik yang sudah ada.
   - Menjeda elemen <audio> yang sedang diputar saat tab tidak aktif/pindah tab,
     lalu melanjutkannya otomatis saat kembali ke tab tersebut.
   ===================================================================== */
(() => {
  const OPENING_VIDEO_VOLUME = 0.24; // Dinaikkan sedikit dari 0.12 agar lebih terdengar

  const getOpeningVideos = () => {
    const selectors = [
      '.portal-opening video',
      '[data-portal-opening] video',
      '#portal-opening video',
      '.opening-portal video',
      'main video'
    ];

    const found = new Set();
    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((vid) => {
        // Hindari menyentuh elemen audio musik latar jika berada di dalam selector umum
        if (vid.id !== 'audio-mars' && vid.id !== 'audio-guitar') {
          found.add(vid);
        }
      });
    });

    return Array.from(found);
  };

  const applyVolumeToVideos = () => {
    getOpeningVideos().forEach((vid) => {
      try {
        vid.volume = OPENING_VIDEO_VOLUME;
      } catch (_) {}
    });
  };

  applyVolumeToVideos();

  document.addEventListener(
    'play',
    (e) => {
      const target = e.target;
      if (
        target &&
        target.tagName === 'VIDEO' &&
        target.id !== 'audio-mars' &&
        target.id !== 'audio-guitar'
      ) {
        try {
          target.volume = OPENING_VIDEO_VOLUME;
        } catch (_) {}
      }
    },
    true
  );

  if ('MutationObserver' in window) {
    const obs = new MutationObserver(applyVolumeToVideos);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  // Menyimpan referensi <audio> yang sedang diputar sebelum tab ditinggalkan
  const audioSedangAktif = new WeakSet();

  const jedaAudioSaatKeluar = () => {
    document.querySelectorAll('audio').forEach((audio) => {
      if (!audio.paused) {
        audioSedangAktif.add(audio);
        audio.pause();
      }
    });
  };

  const lanjutkanAudioSaatKembali = () => {
    document.querySelectorAll('audio').forEach((audio) => {
      if (audioSedangAktif.has(audio) && audio.paused) {
        const janjiPutar = audio.play();
        if (janjiPutar && typeof janjiPutar.catch === 'function') {
          janjiPutar.catch(() => {});
        }
      }
      audioSedangAktif.delete(audio);
    });
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      jedaAudioSaatKeluar();
    } else {
      lanjutkanAudioSaatKembali();
    }
  });
})();