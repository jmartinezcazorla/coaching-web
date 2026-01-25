require("dotenv").config();
const express = require("express");
const session = require("express-session");
const { Pool } = require("pg");
const nodemailer = require("nodemailer");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

/**
 * PROTEOCOACH – SERVER CONSOLIDADO
 * Incluye reservas, agenda, emails, notificaciones, contacto y admin.
 */

/* ================= MIDDLEWARE ================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || "proteocoach-secret",
  resave: false,
  saveUninitialized: false
}));

/* ================= POSTGRES ================= */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: false }
    : false
});

/* ================= EMAIL ================= */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/* ================= INIT DB ================= */
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reservas (
      id SERIAL PRIMARY KEY,
      nombre TEXT NOT NULL,
      email TEXT NOT NULL,
      fecha DATE NOT NULL,
      hora TEXT NOT NULL,
      mensaje TEXT,
      estado TEXT DEFAULT 'pendiente',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (fecha, hora)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notificaciones (
      id SERIAL PRIMARY KEY,
      reserva_id INTEGER REFERENCES reservas(id) ON DELETE CASCADE,
      email TEXT NOT NULL,
      tipo TEXT NOT NULL,
      archivada BOOLEAN DEFAULT FALSE,
      enviado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log("✅ Base de datos PostgreSQL lista");
}
initDB();

/* ================= UTILIDADES ================= */
function esFinDeSemana(fecha) {
  const d = new Date(fecha);
  return d.getDay() === 0 || d.getDay() === 6;
}

function esFechaPasada(fecha) {
  const hoy = new Date();
  hoy.setHours(0,0,0,0);
  return new Date(fecha) < hoy;
}

function formatearFechaES(fecha) {
  const d = new Date(fecha);
  return d.toLocaleDateString("es-ES");
}

const festivosMurcia2026 = [
  "2026-01-01","2026-01-06","2026-03-19","2026-04-02","2026-04-03",
  "2026-04-07","2026-05-01","2026-06-09","2026-08-15","2026-09-15",
  "2026-10-12","2026-12-07","2026-12-08","2026-12-25"
];

const HORARIOS = ["09:00","10:30","12:00","13:30","17:00","18:30"];

/* ================= AUTH ADMIN ================= */
app.post("/api/login", (req, res) => {
  const { user, pass } = req.body;
  if (user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASS) {
    req.session.admin = true;
    return res.json({ ok: true });
  }
  res.json({ ok: false });
});

function auth(req, res, next) {
  if (req.session.admin) return next();
  res.status(401).json({ ok: false });
}

/* ================= EMAIL HELPERS ================= */
function plantillaHTML({ titulo, cuerpo }) {
  return `
  <div style="background:#f4f6f8;padding:30px;font-family:Arial,sans-serif">
    <div style="max-width:600px;margin:auto;background:white;border-radius:14px;padding:30px">
      <h2>${titulo}</h2>
      <p>${cuerpo}</p>
      <hr>
      <p><strong>ProteoCoach</strong></p>
    </div>
  </div>`;
}

async function enviarCorreoHTML({ to, subject, html, text, reservaId, tipo }) {
  await transporter.sendMail({
    from: `ProteoCoach <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    text
  });

  if (reservaId && tipo) {
    await pool.query(
      "INSERT INTO notificaciones (reserva_id,email,tipo) VALUES ($1,$2,$3)",
      [reservaId, to, tipo]
    );
  }
}

/* ================= API CONTACTO (NUEVO) ================= */
app.post("/api/contacto", async (req, res) => {
  const { nombre, email, mensaje } = req.body;

  if (!nombre || !email || !mensaje) {
    return res.json({ ok: false, message: "Datos incompletos." });
  }

  try {
    await transporter.sendMail({
      from: `ProteoCoach <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER2,
      subject: "Nuevo mensaje de contacto – ProteoCoach",
      html: plantillaHTML({
        titulo: "Nuevo mensaje de contacto",
        cuerpo: `
          <strong>Nombre:</strong> ${nombre}<br>
          <strong>Email:</strong> ${email}<br><br>
          ${mensaje.replace(/\n/g,"<br>")}
        `
      }),
      text: `Nombre: ${nombre}\nEmail: ${email}\n\n${mensaje}`
    });

    res.json({ ok: true });

  } catch (err) {
    console.error("Error contacto:", err);
    res.json({ ok: false, message: "No se pudo enviar el mensaje." });
  }
});

/* ================= API HORAS (AGENDA) ================= */
app.get("/api/horas-ocupadas", async (req, res) => {
  const { fecha } = req.query;

  if (
    !fecha ||
    esFechaPasada(fecha) ||
    esFinDeSemana(fecha) ||
    festivosMurcia2026.includes(fecha)
  ) {
    return res.json(HORARIOS);
  }

  const agenda = (process.env.AGENDA || "libre").toLowerCase();

  if (agenda === "total") {
    return res.json(HORARIOS);
  }

  if (agenda === "parcial") {
    return res.json(HORARIOS.filter(h => h !== "17:00"));
  }

  const { rows } = await pool.query(
    "SELECT hora FROM reservas WHERE fecha = $1",
    [fecha]
  );

  res.json(rows.map(r => r.hora));
});

/* ================= RESERVAR ================= */
app.post("/api/reservar", async (req, res) => {
  const { nombre, email, fecha, hora, mensaje } = req.body;

  if (!nombre || !email || !fecha || !hora) {
    return res.json({ ok: false });
  }

  try {
    const { rows } = await pool.query(
      "INSERT INTO reservas (nombre,email,fecha,hora,mensaje) VALUES ($1,$2,$3,$4,$5) RETURNING id",
      [nombre, email, fecha, hora, mensaje || ""]
    );

    const reservaId = rows[0].id;
    const fechaBonita = formatearFechaES(fecha);

    await enviarCorreoHTML({
      to: email,
      subject: "Solicitud recibida – ProteoCoach",
      reservaId,
      tipo: "solicitud",
      text: "Hemos recibido tu solicitud",
      html: plantillaHTML({
        titulo: "Solicitud recibida",
        cuerpo: `Fecha: ${fechaBonita}<br>Hora: ${hora}`
      })
    });

    if (process.env.EMAIL_USER2) {
      await transporter.sendMail({
        from: `ProteoCoach <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_USER2,
        subject: "Nueva solicitud de sesión",
        html: plantillaHTML({
          titulo: "Nueva reserva",
          cuerpo: `
            ${nombre}<br>
            ${email}<br>
            ${fechaBonita} ${hora}<br>
            <a href="${process.env.ADMIN_PANEL_URL}">Ver reservas</a>
          `
        })
      });
    }

    res.json({ ok: true });

  } catch (err) {
    res.json({ ok: false });
  }
});

/* ================= ADMIN ================= */
app.get("/api/reservas", auth, async (req, res) => {
  const { rows } = await pool.query(`
    SELECT id,nombre,email,
    TO_CHAR(fecha,'YYYY-MM-DD') AS fecha,
    hora,mensaje,estado
    FROM reservas
    ORDER BY fecha,hora
  `);
  res.json(rows);
});

app.get("/api/notificaciones", auth, async (req, res) => {
  const verArchivadas = req.query.archivadas === "1";
  const { rows } = await pool.query(`
    SELECT id,email,tipo,archivada,
    TO_CHAR(enviado_en,'DD/MM/YYYY HH24:MI') AS fecha
    FROM notificaciones
    WHERE ($1::boolean = TRUE OR archivada = FALSE)
    ORDER BY enviado_en DESC
  `,[verArchivadas]);
  res.json(rows);
});

app.post("/api/notificaciones/archivar", auth, async (req, res) => {
  const { ids } = req.body;
  await pool.query(
    "UPDATE notificaciones SET archivada = TRUE WHERE id = ANY($1::int[])",
    [ids]
  );
  res.json({ ok: true });
});

/* ================= FRONT ================= */
app.use(express.static(path.join(__dirname, "public")));

/* ================= START ================= */
app.listen(PORT, () => {
  console.log("ProteoCoach activo en puerto " + PORT);
});
