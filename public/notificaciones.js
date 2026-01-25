let verArchivadas = false;

/* ================= CARGAR ================= */
async function cargarNotificaciones() {
  const res = await fetch(`/api/notificaciones?archivadas=${verArchivadas ? 1 : 0}`);
  const data = await res.json();

  const tbody = document.getElementById("tablaNotificaciones");
  tbody.innerHTML = "";

  data.forEach(n => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="checkbox" class="selNotif" value="${n.id}"></td>
      <td>${n.fecha}</td>
      <td class="notif ${n.tipo}">${n.tipo}</td>
      <td>${n.email}</td>
      <td>
        ${n.nombre || "-"}<br>
        ${n.fecha_reserva ? n.fecha_reserva + " " + n.hora : ""}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/* ================= ARCHIVAR ================= */
async function archivarSeleccionadas() {
  const ids = [...document.querySelectorAll(".selNotif:checked")]
    .map(c => Number(c.value));

  if (!ids.length) {
    alert("Selecciona al menos una notificación");
    return;
  }

  await fetch("/api/notificaciones/archivar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids })
  });

  cargarNotificaciones();
}

/* ================= CONTROLES ================= */
document.getElementById("verArchivadas").addEventListener("change", e => {
  verArchivadas = e.target.checked;
  cargarNotificaciones();
});

document.getElementById("selectAllNotif").addEventListener("change", e => {
  document.querySelectorAll(".selNotif")
    .forEach(c => c.checked = e.target.checked);
});

/* ================= INIT ================= */
cargarNotificaciones();
