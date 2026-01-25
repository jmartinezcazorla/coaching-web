document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formContacto");
  const msg = document.getElementById("contactoMsg");

  if (!form || !msg) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    msg.textContent = "Enviando mensaje...";
    msg.className = "form-msg";

    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const json = await res.json();

      if (!json.ok) {
        msg.textContent =
          json.message || "No se pudo enviar el mensaje. Inténtalo más tarde.";
        msg.classList.add("error");
        return;
      }

      msg.textContent =
        "Gracias por tu mensaje. Hemos recibido tu solicitud y te responderemos lo antes posible.";
      msg.classList.add("success");

      form.reset();

    } catch (err) {
      msg.textContent =
        "No se ha podido conectar con el servidor. Inténtalo de nuevo.";
      msg.classList.add("error");
    }
  });
});
