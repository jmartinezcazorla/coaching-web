const fechaInput = document.getElementById("fecha");
const horaSelect = document.getElementById("hora");

// Horarios base (DEBEN coincidir con server.js)
const HORARIOS = ["09:00","10:30","12:00","13:30","17:00","18:30"];

function construirSelectHoras(ocupadas) {
  // Limpiar completamente el select
  horaSelect.innerHTML = "";

  // Opción placeholder
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Selecciona una hora";
  placeholder.disabled = true;
  placeholder.selected = true;
  horaSelect.appendChild(placeholder);

  HORARIOS.forEach(hora => {
    const opt = document.createElement("option");
    opt.value = hora;

    if (ocupadas.includes(hora)) {
      opt.disabled = true;
      opt.textContent = `${hora} – Hora no disponible`;
    } else {
      opt.disabled = false;
      opt.textContent = hora;
    }

    horaSelect.appendChild(opt);
  });
}

fechaInput.addEventListener("change", async () => {
  const fecha = fechaInput.value;
  if (!fecha) return;

  // Estado seguro inicial: todo ocupado
  construirSelectHoras(HORARIOS);

  try {
    const res = await fetch(`/api/horas-ocupadas?fecha=${fecha}`);
    const ocupadas = await res.json();

    construirSelectHoras(ocupadas);

  } catch (err) {
    console.error("Error cargando horas", err);
    // Si falla el servidor, dejamos todo bloqueado
    construirSelectHoras(HORARIOS);
  }
});
