let reservas = [];

/* ================= ELEMENTOS ================= */
const loginBox = document.getElementById("login");
const panelBox = document.getElementById("panel");
const userInput = document.getElementById("user");
const passInput = document.getElementById("pass");
const tablaReservas = document.getElementById("tablaReservas");
const filtroTexto = document.getElementById("filtroTexto");
const filtroFecha = document.getElementById("filtroFecha");
const selectAll = document.getElementById("selectAll");

/* ================= LOGIN ================= */
async function login() {
  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user: userInput.value,
        pass: passInput.value
      })
    });

    const data = await res.json();

    if (data.ok) {
      loginBox.style.display = "none";
      panelBox.hidden = false;
      cargarReservas();
    } else {
      alert("Usuario o contraseña incorrectos");
    }
  } catch (err) {
    alert("Error de conexión con el servidor");
    console.error(err);
  }
}

/* ================= CARGAR RESERVAS ================= */
async function cargarReservas() {
  const res = await fetch("/api/reservas");
  reservas = await res.json();
  pintarTabla(reservas);
}

/* ================= TABLA ================= */
function pintarTabla(lista) {
  tablaReservas.innerHTML = "";

  lista.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="checkbox" class="sel" value="${r.id}"></td>
      <td>${r.nombre}</td>
      <td>${r.email}</td>
      <td>${r.fecha}</td>
      <td>${r.hora}</td>
      <td class="estado ${r.estado}">${r.estado}</td>
      <td>${r.mensaje || ""}</td>
    `;
    tablaReservas.appendChild(tr);
  });
}

/* ================= SELECCIÓN ================= */
selectAll.addEventListener("change", e => {
  document.querySelectorAll(".sel").forEach(c => {
    c.checked = e.target.checked;
  });
});

function idsSeleccionados() {
  return [...document.querySelectorAll(".sel:checked")].map(c => Number(c.value));
}

/* ================= ACCIONES ================= */
async function cambiarEstado(estado) {
  const ids = idsSeleccionados();
  if (!ids.length) {
    alert("Selecciona al menos una reserva");
    return;
  }

  await fetch("/api/reservas/estado", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids, estado })
  });

  cargarReservas();
}

async function borrarSeleccionadas() {
  const ids = idsSeleccionados();
  if (!ids.length) return;

  if (!confirm("¿Eliminar las reservas seleccionadas?")) return;

  await fetch("/api/reservas", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids })
  });

  cargarReservas();
}

/* ================= FILTROS ================= */
filtroTexto.addEventListener("input", filtrar);
filtroFecha.addEventListener("change", filtrar);

function filtrar() {
  const texto = filtroTexto.value.toLowerCase();
  const fecha = filtroFecha.value;

  const filtradas = reservas.filter(r =>
    (!texto || r.nombre.toLowerCase().includes(texto) || r.email.toLowerCase().includes(texto)) &&
    (!fecha || r.fecha === fecha)
  );

  pintarTabla(filtradas);
}

/* ================= CSV ================= */
function exportCSV() {
  let csv = "Nombre,Email,Fecha,Hora,Estado,Mensaje\n";
  reservas.forEach(r => {
    csv += `"${r.nombre}","${r.email}","${r.fecha}","${r.hora}","${r.estado}","${r.mensaje || ""}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "reservas.csv";
  a.click();
}
