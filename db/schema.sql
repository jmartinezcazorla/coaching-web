-- ProteoCoach | PostgreSQL 18 | Solo en una base vacía.
-- Desde la raíz del proyecto, con una base nueva y sin iniciar el servidor:
-- psql -X -v ON_ERROR_STOP=1 -d proteocoach_prueba -f db/schema.sql
-- Actualizar este esquema junto con server.js al cambiar las tablas.
-- Para bases existentes, preparar una migración independiente en db/migrations/.
-- Guardar los respaldos con datos y las credenciales fuera de Git.
BEGIN;
SET LOCAL search_path = public;
CREATE TABLE reservas (
  id serial,
  nombre text NOT NULL,
  email text NOT NULL,
  fecha date NOT NULL,
  hora text NOT NULL,
  mensaje text,
  estado text DEFAULT 'pendiente'::text,
  created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE reservas ADD CONSTRAINT reservas_fecha_hora_key UNIQUE (fecha, hora);
ALTER TABLE reservas ADD CONSTRAINT reservas_pkey PRIMARY KEY (id);
CREATE TABLE notificaciones (
  id serial,
  reserva_id integer,
  email text NOT NULL,
  tipo text NOT NULL,
  archivada boolean DEFAULT false,
  enviado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE notificaciones ADD CONSTRAINT notificaciones_pkey PRIMARY KEY (id);
ALTER TABLE notificaciones ADD CONSTRAINT notificaciones_reserva_id_fkey FOREIGN KEY (reserva_id) REFERENCES reservas(id) ON DELETE CASCADE;
COMMIT;
