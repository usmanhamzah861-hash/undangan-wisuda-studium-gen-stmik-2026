/* ==========================================================================
   PENYESUAIAN LOGIKA & JARAK GERAK KHUSUS PONSEL
   ========================================================================== */
(function () {
  const MOBILE_BREAKPOINT = 600;

  function isMobileViewport() {
    return window.innerWidth <= MOBILE_BREAKPOINT;
  }

  // Mengekspos helper ringan agar modul lain bisa memakai batas gerak ponsel
  window.MobileAdapter = {
    isMobile: isMobileViewport,
    getNodeSpan(containerHeight) {
      const h = containerHeight || 520;
      if (isMobileViewport()) {
        return Math.max(85, Math.min(150, h * 0.28));
      }
      return Math.max(120, Math.min(240, h * 0.36));
    }
  };

  function syncMobileState() {
    document.documentElement.classList.toggle("is-mobile-view", isMobileViewport());
  }

  syncMobileState();
  window.addEventListener("resize", syncMobileState, { passive: true });
})();

/* ==========================================================================
   TES DIAGNOSTIK CEPAT RASI DI PONSEL
   ========================================================================== */
(function () {
  if (window.innerWidth > 900) return;

  const isiUndangan = document.getElementById("isi-undangan");
  if (!isiUndangan) return;

  document.documentElement.classList.remove("is-opening-locked");
  isiUndangan.style.display = "block";
  isiUndangan.style.visibility = "visible";
  isiUndangan.style.opacity = "1";

  const nodes = isiUndangan.querySelectorAll(".t-node");
  nodes.forEach(function (node) {
    node.style.zIndex = "10";
  });
})();