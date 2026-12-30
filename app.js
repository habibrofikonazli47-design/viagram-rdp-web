const toast = document.getElementById("toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}
document.getElementById("githubButton").addEventListener("click", () => {
  notify("GitHub OAuth belum dikonfigurasi. Tambahkan OAuth App dan server-side callback sebelum login diaktifkan.");
});
document.getElementById("refreshButton").addEventListener("click", () => {
  notify("Belum ada backend sesi yang terhubung. Status belum dapat diperbarui dari provider.");
});
document.getElementById("setupButton").addEventListener("click", () => {
  document.getElementById("guide").scrollIntoView({behavior:"smooth"});
});
document.getElementById("menuButton").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});
document.querySelectorAll(".nav-item").forEach(link => link.addEventListener("click", () => {
  document.getElementById("sidebar").classList.remove("open");
}));
