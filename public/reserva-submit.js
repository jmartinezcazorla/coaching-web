document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formReserva");
  const msg = document.getElementById("reservaMsg");
  const horaSelect = document.getElementById("hora");

  if (!form || !msg || !horaSelect) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const selected = horaSelect.selectedOptions[0];

    // 🔒 Validación definitiva frontend
    if (!selected || selected.disabled) {
      msg.textContent = "Selecciona una hora disponible para continuar.";
      msg.className = "form-msg error";
      return;
    }

    msg.textContent = "Procesando reserva...";
    msg.className = "form-msg";

    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch("/api/reservar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const json = await res.json();

      if (!json.ok) {
        msg.textContent =
          json.message || "No se ha podido completar la reserva.";
        msg.className = "form-msg error";
        return;
      }

      msg.textContent =
        "Su reserva ha sido registrada con éxito. Recibirá un correo cuando haya sido confirmada.";
      msg.className = "form-msg success";

      setTimeout(() => {
        form.reset();
      }, 1500);

    } catch (err) {
      msg.textContent =
        "No se ha podido conectar con el servidor. Inténtalo de nuevo.";
      msg.className = "form-msg error";
    }
  });
});
