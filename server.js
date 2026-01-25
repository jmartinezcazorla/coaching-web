require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());

/* =========================
   BASE DE DATOS SQLITE
========================= */
const dbPath = path.join(__dirname, "reservas.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Error al conectar con SQLite:", err);
  } else {
    console.log("✅ Base de datos SQLite conectada");
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS reservas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT NOT NULL,
    fecha TEXT NOT NULL,
    hora TEXT NOT NULL,
    mensaje TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

/* =========================
   EMAIL (NODEMAILER)
========================= */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* =========================
   RUTAS
========================= */

// Ruta de prueba
app.get("/", (req, res) => {
  res.send("Servidor de reservas funcionando ✅");
});

// Crear reserva
app.post("/reservar", (req, res) => {
  const { nombre, email, fecha, hora, mensaje } = req.body;

  if (!nombre || !email || !fecha || !hora) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  const query = `
    INSERT INTO reservas (nombre, email, fecha, hora, mensaje)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(query, [nombre, email, fecha, hora, mensaje || ""], function (err) {
    if (err) {
      console.error("❌ Error al guardar reserva:", err);
      return res.status(500).json({ error: "Error al guardar la reserva" });
    }

    /* ---------- EMAIL CLIENTE ---------- */
    const mailCliente = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Confirmación de tu sesión de coaching",
      text: `
Hola ${nombre},

Tu sesión de coaching ha sido reservada correctamente.

📅 Fecha: ${fecha}
⏰ Hora: ${hora}

Gracias por confiar en mí.
`,
    };

    /* ---------- EMAIL ADMIN ---------- */
    const mailAdmin = {
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: "Nueva reserva de coaching",
      text: `
Nueva reserva recibida:

Nombre: ${nombre}
Email: ${email}
Fecha: ${fecha}
Hora: ${hora}
Mensaje: ${mensaje || "Sin mensaje"}
`,
    };

    transporter.sendMail(mailCliente);
    transporter.sendMail(mailAdmin);

    res.status(200).json({
      message: "Reserva guardada correctamente",
      reservaId: this.lastID,
    });
  });
});

// Obtener todas las reservas (solo para admin)
app.get("/reservas", (req, res) => {
  db.all(
    "SELECT * FROM reservas ORDER BY created_at DESC",
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

/* =========================
   INICIAR SERVIDOR
========================= */
app.listen(PORT, () => {
  console.log(`🚀 Servidor escuchando en puerto ${PORT}`);
});
