// ⚠️ CAMBIA ESTA URL por la de Render cuando publiques el backend
const API_URL = "https://TU-BACKEND.onrender.com";

// ========================
// MODAL
// ========================
const modal = document.getElementById("modalReserva");
const btnAbrir = document.getElementById("abrirModal");
const btnCerrar = document.querySelector(".cerrar");

btnAbrir.addEventListener("click", () => {
  modal.style.display = "flex";
});

btnCerrar.addEventListener("click", () => {
  modal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

// ========================
// FORMULARIO DE RESERVA
// ========================
document
  .getElementById("formReserva")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const email = document.getElementById("email").value.trim();
    const fecha = document.getElementById("fecha").value;
    const hora = document.getElementById("hora").value;
    const servicio = document.getElementById("servicio").value.trim();

    if (!nombre || !email || !fecha || !hora || !servicio) {
      alert("Por favor completa todos los campos");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/reservar`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre,
          email,
          fecha,
          hora,
          mensaje: servicio, // lo usamos como mensaje en backend
        }),
      });

      if (!res.ok) {
        throw new Error("Error en el servidor");
      }

      const data = await res.json();
      alert("Reserva enviada correctamente ✅");

      document.getElementById("formReserva").reset();
      modal.style.display = "none";
    } catch (error) {
      console.error(error);
      alert("Hubo un error al enviar la reserva ❌");
    }
  });

// ========================
// (OPCIONAL) CARGAR RESERVAS
// SOLO PARA USO INTERNO
// ========================
async function cargarReservas() {
  const lista = document.getElementById("listaReservas");
  if (!lista) return;

  try {
    const res = await fetch(`${API_URL}/reservas`);
    const reservas = await res.json();

    lista.innerHTML = "";
    reservas.forEach((r) => {
      const li = document.createElement("li");
      li.textContent = `${r.fecha} ${r.hora} — ${r.nombre} (${r.email})`;
      lista.appendChild(li);
    });
  } catch (err) {
    console.error("Error cargando reservas:", err);
  }
}

// Solo se ejecuta si existe el elemento
cargarReservas();
