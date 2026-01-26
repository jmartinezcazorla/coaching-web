// ===== MODALS – VERSION ESTABLE =====

// Exponer funciones explícitamente en window
window.openModal = function (id) {
  const modal = document.getElementById(id);
  if (!modal) {
    console.error("Modal no encontrado:", id);
    return;
  }

  modal.style.display = "flex";
  document.body.style.overflow = "hidden";
};

window.closeModal = function (id) {
  const modal = document.getElementById(id);
  if (!modal) return;

  modal.style.display = "none";
  document.body.style.overflow = "";
};

// Cerrar al hacer clic fuera
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal")) {
    e.target.style.display = "none";
    document.body.style.overflow = "";
  }
});

// Cerrar con ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal").forEach(m => {
      m.style.display = "none";
    });
    document.body.style.overflow = "";
  }
});
