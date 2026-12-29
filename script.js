/* ==========================================================
   KONFIGURASI UNDANGAN
   Ubah data di bawah ini sesuai informasi pernikahan.
   Tanggal countdown memakai format: YYYY-MM-DDTHH:MM:SS+07:00
   ========================================================== */
const CONFIG = {
  bride: "Syahda Tri Andika",
  groom: "Nur Afifah Hasanah",
  weddingDateLabel: "05 · 02 · 2027",
  countdownDate: "2027-02-05T09:00:00+07:00",
  guestDefault: "Bapak/Ibu/Saudara/i",
  accountNumber: "[Nomor Rekening]"
};

const $ = (selector) => document.querySelector(selector);

// Isi nama berdasarkan konfigurasi dan parameter tamu di URL.
const coupleNames = "Sada & Afifah";
["#coverNames", "#heroNames", "#closingNames"].forEach(sel => {
  const el = $(sel); if (el) el.textContent = coupleNames;
});
$("#brideName").textContent = CONFIG.groom;
$("#groomName").textContent = CONFIG.bride;
$("#coverDate").textContent = CONFIG.weddingDateLabel;
$("#accountNumber").textContent = CONFIG.accountNumber;
const params = new URLSearchParams(window.location.search);
$("#guestName").textContent = params.get("to") || CONFIG.guestDefault;

// Buka undangan dan coba mulai musik setelah interaksi pengguna.
const cover = $("#cover");
$("#openInvitation").addEventListener("click", async () => {
  cover.classList.add("closed");
  document.body.classList.remove("locked");
  $("#mainContent").setAttribute("aria-hidden", "false");
  const audio = $("#weddingMusic");
  try {
    await audio.play();
    $("#musicToggle").classList.add("playing");
    $("#musicToggle").setAttribute("aria-label", "Jeda musik");
  } catch (error) {
    // Musik tetap dapat diaktifkan manual jika file belum tersedia atau autoplay ditolak.
  }
});
document.body.classList.add("locked");

// Musik: letakkan file MP3 bernama music.mp3 di folder assets.
$("#musicToggle").addEventListener("click", async () => {
  const audio = $("#weddingMusic");
  if (audio.paused) {
    try { await audio.play(); $("#musicToggle").setAttribute("aria-label", "Jeda musik"); }
    catch { alert("Tambahkan file assets/music.mp3 terlebih dahulu untuk mengaktifkan musik."); }
  } else {
    audio.pause();
    $("#musicToggle").setAttribute("aria-label", "Putar musik");
  }
});

// Countdown menuju waktu akad nikah.
const targetTime = new Date(CONFIG.countdownDate).getTime();
function updateCountdown() {
  const remaining = targetTime - Date.now();
  if (remaining <= 0) {
    ["#days", "#hours", "#minutes", "#seconds"].forEach(sel => $(sel).textContent = "00");
    $("#countNote").textContent = "Hari istimewa kami telah tiba. Terima kasih atas doa Anda.";
    return;
  }
  const values = [
    Math.floor(remaining / 86400000),
    Math.floor((remaining % 86400000) / 3600000),
    Math.floor((remaining % 3600000) / 60000),
    Math.floor((remaining % 60000) / 1000)
  ];
  ["#days", "#hours", "#minutes", "#seconds"].forEach((sel, i) => {
    $(sel).textContent = String(values[i]).padStart(2, "0");
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Animasi elemen saat masuk ke area layar.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

// Tombol kembali ke atas.
const backTop = $("#backTop");
window.addEventListener("scroll", () => {
  backTop.classList.toggle("show", window.scrollY > 500);
}, { passive: true });
backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Galeri lightbox dengan tombol sebelumnya/berikutnya.
const galleryButtons = [...document.querySelectorAll(".gallery-item")];
const lightbox = $("#lightbox");
const lightboxImage = $("#lightboxImage");
let currentPhoto = 0;
function showPhoto(index) {
  currentPhoto = (index + galleryButtons.length) % galleryButtons.length;
  lightboxImage.src = galleryButtons[currentPhoto].dataset.full;
  lightboxImage.alt = galleryButtons[currentPhoto].querySelector("img").alt;
}
galleryButtons.forEach((button, index) => button.addEventListener("click", () => {
  showPhoto(index); lightbox.classList.add("open"); lightbox.setAttribute("aria-hidden", "false");
}));
function closeLightbox() { lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true"); }
$("#lightboxClose").addEventListener("click", closeLightbox);
$("#lightboxPrev").addEventListener("click", () => showPhoto(currentPhoto - 1));
$("#lightboxNext").addEventListener("click", () => showPhoto(currentPhoto + 1));
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showPhoto(currentPhoto - 1);
  if (e.key === "ArrowRight") showPhoto(currentPhoto + 1);
});

// Salin nomor rekening.
$("#copyAccount").addEventListener("click", async () => {
  const number = CONFIG.accountNumber;
  if (number.includes("[") || !number.trim()) {
    alert("Silakan isi nomor rekening pada CONFIG di script.js terlebih dahulu.");
    return;
  }
  try {
    await navigator.clipboard.writeText(number);
    $("#copyAccount").textContent = "Berhasil disalin ✓";
    setTimeout(() => $("#copyAccount").textContent = "Salin Nomor Rekening", 2200);
  } catch {
    alert("Browser tidak mengizinkan penyalinan otomatis. Silakan salin nomor rekening secara manual.");
  }
});

// RSVP dan ucapan: penyimpanan lokal browser, bukan database online.
const STORAGE_KEY = "wedding_guestbook_v1";
function getWishes() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function renderWishes() {
  const list = $("#wishList");
  list.innerHTML = "";
  getWishes().slice().reverse().forEach(item => {
    const article = document.createElement("article");
    article.className = "wish-entry";
    const name = document.createElement("strong");
    name.textContent = item.name;
    const meta = document.createElement("small");
    meta.textContent = `${item.attendance} · ${item.guests} tamu`;
    const message = document.createElement("p");
    message.textContent = item.message;
    article.append(name, meta, message);
    list.appendChild(article);
  });
}
renderWishes();
$("#wishForm").addEventListener("submit", event => {
  event.preventDefault();
  const item = {
    name: $("#wishName").value.trim(),
    attendance: $("#attendance").value,
    guests: $("#guestCount").value,
    message: $("#wishMessage").value.trim(),
    createdAt: new Date().toISOString()
  };
  if (!item.name || !item.attendance || !item.message) return;
  const wishes = getWishes();
  wishes.push(item);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    renderWishes();
    $("#wishForm").reset();
    alert("Terima kasih. Ucapan tersimpan di browser/perangkat ini.");
  } catch {
    alert("Penyimpanan lokal tidak tersedia atau penuh. Silakan coba browser lain.");
  }
});

// Tautan live streaming belum aktif sampai URL tersedia.
$("#liveLink").addEventListener("click", event => {
  if ($("#liveLink").getAttribute("aria-disabled") === "true") event.preventDefault();
});
