
/* =================================
   PENGATURAN DASAR HALAMAN
   ================================= */

/* Menghapus jarak bawaan browser */
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* Ukuran dasar dokumen */
html,
body {
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
}

/* Tampilan dasar seluruh halaman */
body {
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: hidden;
  color: #f1dfbd;
  font-family: Georgia, serif;
  background: #050505;
}

/* Pengunci tambahan agar tidak ada margin/border putih di tepi layar */
html,
body {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  outline: 0 !important;
}

/* ==========================================================================
   BLOKIR EFEK SOROTAN SENTUH (TAP HIGHLIGHT) PADA ELEMEN INTERAKTIF
   ========================================================================== */
a,
button,
input,
select,
textarea,
label,
[role="button"],
[tabindex],
.scroll-cue {
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
}

/* Hilangkan kotak sorot saat ditekan pointer/sentuh, jaga fokus keyboard */
a:active,
button:active,
[role="button"]:active,
.scroll-cue:active {
  outline: none;
}

a:focus:not(:focus-visible),
button:focus:not(:focus-visible),
[role="button"]:focus:not(:focus-visible),
.scroll-cue:focus:not(:focus-visible) {
  outline: none;
  box-shadow: none;
}


/* ==========================================================================
   PENGAMAN LATAR GELAP PENUH & PENGHILANG CELAH PUTIH ATAS
   ========================================================================== */
html,
body {
  margin: 0;
  padding: 0;
  background-color: #050505;
  color: #efe5cf;
}

#isi-undangan {
  position: relative;
  background-color: #050505;
  overflow-x: clip;
}

#isi-undangan > :first-child,
.invitation-container > :first-child {
  margin-top: 0;
}