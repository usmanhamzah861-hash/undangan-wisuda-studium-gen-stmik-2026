
// Mengambil elemen logo pembuka
const openingLogo = document.getElementById("opening-logo");

// Mengambil elemen video portal
const openingPortal = document.querySelector(".opening-portal");

// Menyiapkan suara klik mekanis untuk aktivasi logo
const openingClickSound = new Audio("assets/audio/logo-click.mp3");
openingClickSound.preload = "auto";

// Menjalankan transformasi ketika logo diklik atau disentuh
openingLogo.addEventListener("click", function (event) {
  // Mencegah tautan berpindah halaman
  event.preventDefault();

  // Memutar suara klik ketika logo ditekan
  openingClickSound.currentTime = 0;
  openingClickSound.play().catch(() => {});

  // Memulai transisi dari logo flat ke logo emboss
  openingLogo.classList.add("is-transforming");

  // Menghilangkan seluruh teks secara perlahan
  document.querySelector(".opening-text").classList.add("is-hidden");

// Mengatur video kembali ke awal
openingPortal.pause();
openingPortal.currentTime = 0;

// Memulai video langsung saat logo ditekan
openingPortal.play().catch((error) => {
  console.log("Video portal gagal diputar:", error);
});

  // Menampilkan portal setelah jeda transformasi logo
  setTimeout(() => {
    openingPortal.classList.add("is-visible");
  }, 1200);

}); // Menutup event klik logo