function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) {
    console.error("Modal no encontrado:", id);
    return;
  }
  modal.style.display = "flex";
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.style.display = "none";
}
