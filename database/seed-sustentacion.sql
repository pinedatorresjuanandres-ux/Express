-- =========================================================================
-- DATOS DE DEMOSTRACIÓN PARA LA SUSTENTACIÓN • CONTROLLABS
-- Ejecutar DESPUÉS de database/controllabs.sql. Se puede correr varias veces:
-- no duplica registros ni sobrescribe contraseñas ya asignadas.
--
-- Contraseña de todos los usuarios de demostración: ControlLabs2026*
-- (hash bcrypt de 10 rondas guardado en users.password_hash)
-- =========================================================================

BEGIN;

-- -------------------------------------------------------------------------
-- 1. USUARIOS: 1 admin, 2 guardas, 3 instructores
-- -------------------------------------------------------------------------
INSERT INTO users (id, email, nombre, rol, activo) VALUES
  ('d3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44', 'guarda.noche@sena.edu.co',       'Marta Guarda Nocturna',    'GUARDA',     TRUE),
  ('e4eebc99-9c0b-4ef8-bb6d-6bb9bd380e55', 'instructor.redes@sena.edu.co',   'Luis Instructor Redes',    'INSTRUCTOR', TRUE),
  ('f5eebc99-9c0b-4ef8-bb6d-6bb9bd380f66', 'instructor.software@sena.edu.co','Paula Instructor Software','INSTRUCTOR', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Asigna la contraseña de demostración solo a quien todavía no tiene una.
UPDATE users
SET password_hash = '$2b$10$iQGUClGnS8YAJYY2BKhOqu4EqSNQHVT4G24xsq2RFg4AtBz2N09v6'
WHERE password_hash IS NULL
  AND email IN (
    'admin.sena@sena.edu.co',
    'guarda.seguridad@sena.edu.co',
    'guarda.noche@sena.edu.co',
    'instructor.ti@sena.edu.co',
    'instructor.redes@sena.edu.co',
    'instructor.software@sena.edu.co'
  );

-- -------------------------------------------------------------------------
-- 2. SALONES Y EQUIPOS preparados para demostrar las reglas de negocio
-- -------------------------------------------------------------------------
-- Sala 509: capacidad 31 con 30 PCs -> admite exactamente 1 computador más.
UPDATE rooms SET capacidad_pcs = 31 WHERE nombre = 'Sala 509' AND capacidad_pcs = 30;
-- Sala 510: en mantenimiento -> no admite equipos ni traslados.
UPDATE rooms SET estado = 'MANTENIMIENTO' WHERE nombre = 'Sala 510';

-- Equipos con estados distintos de OPERATIVO.
UPDATE equipment SET estado = 'MANTENIMIENTO'     WHERE placa_sena = 'SENA-PC-302-5';
UPDATE equipment SET estado = 'FUERA_DE_SERVICIO' WHERE placa_sena = 'SENA-PC-302-6';
UPDATE equipment SET estado = 'MANTENIMIENTO'     WHERE placa_sena = 'SENA-TV-303-1';

-- -------------------------------------------------------------------------
-- 3. PRÉSTAMOS en distintos estados (solo si aún no se cargaron)
-- -------------------------------------------------------------------------
DO $$
DECLARE
  g_dia   UUID := 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380b22'; -- guarda.seguridad
  g_noche UUID := 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44'; -- guarda.noche
  i_diana UUID := 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33'; -- instructor.ti
  i_luis  UUID := 'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380e55'; -- instructor.redes
  i_paula UUID := 'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380f66'; -- instructor.software
BEGIN
  IF EXISTS (SELECT 1 FROM loans WHERE guarda_id = g_noche) THEN
    RAISE NOTICE 'Préstamos de demostración ya cargados: se omiten.';
    RETURN;
  END IF;

  INSERT INTO loans (room_id, instructor_id, guarda_id, numero_pc, estado, created_at, accepted_at) VALUES
    ((SELECT id FROM rooms WHERE nombre = 'Sala 302'), i_diana, g_dia,   20, 'PENDIENTE_APROBACION', now() - interval '2 hours', NULL),
    ((SELECT id FROM rooms WHERE nombre = 'Sala 303'), i_diana, g_dia,   15, 'APROBADO_Y_FIRMADO',   now() - interval '1 day',   now() - interval '23 hours'),
    ((SELECT id FROM rooms WHERE nombre = 'Sala 304'), i_luis,  g_dia,   25, 'PENDIENTE_APROBACION', now() - interval '1 hour',  NULL),
    ((SELECT id FROM rooms WHERE nombre = 'Sala 305'), i_luis,  g_dia,   30, 'APROBADO_Y_FIRMADO',   now() - interval '2 days',  now() - interval '47 hours'),
    ((SELECT id FROM rooms WHERE nombre = 'Sala 401'), i_paula, g_noche, 18, 'PENDIENTE_APROBACION', now() - interval '30 minutes', NULL),
    ((SELECT id FROM rooms WHERE nombre = 'Sala 402'), i_paula, g_noche, 22, 'APROBADO_Y_FIRMADO',   now() - interval '3 days',  now() - interval '71 hours'),
    ((SELECT id FROM rooms WHERE nombre = 'Sala 403'), i_diana, g_noche, 10, 'PENDIENTE_APROBACION', now() - interval '15 minutes', NULL);
END $$;

-- -------------------------------------------------------------------------
-- 4. INCIDENTES (novedades) en distintos estados y prioridades
-- -------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM incidents WHERE descripcion = 'Pantalla del PC 5 parpadea constantemente.') THEN
    RAISE NOTICE 'Incidentes de demostración ya cargados: se omiten.';
    RETURN;
  END IF;

  INSERT INTO incidents (equipment_id, reported_by, descripcion, prioridad, estado, created_at) VALUES
    ((SELECT id FROM equipment WHERE placa_sena = 'SENA-PC-302-5'),  'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', 'Pantalla del PC 5 parpadea constantemente.',        'ALTA',  'EN_PROCESO', now() - interval '1 day'),
    ((SELECT id FROM equipment WHERE placa_sena = 'SENA-PC-302-6'),  'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'El PC 6 no enciende, posible falla de fuente.',     'ALTA',  'PENDIENTE',  now() - interval '5 hours'),
    ((SELECT id FROM equipment WHERE placa_sena = 'SENA-MS-302-1'),  'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', 'El mouse 1 tiene el clic derecho dañado.',          'BAJA',  'PENDIENTE',  now() - interval '3 hours'),
    ((SELECT id FROM equipment WHERE placa_sena = 'SENA-TV-303-1'),  'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380e55', 'El televisor 1 no reconoce la entrada HDMI.',       'MEDIA', 'EN_PROCESO', now() - interval '2 days'),
    ((SELECT id FROM equipment WHERE placa_sena = 'SENA-TC-304-3'),  'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380e55', 'Al teclado 3 le faltan las teclas F1 y F2.',        'BAJA',  'RESUELTA',   now() - interval '4 days'),
    ((SELECT id FROM equipment WHERE placa_sena = 'SENA-CR-401-7'),  'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380f66', 'El cargador 7 se calienta demasiado.',              'MEDIA', 'PENDIENTE',  now() - interval '1 hour'),
    ((SELECT id FROM equipment WHERE placa_sena = 'SENA-CTRL-402-1'),'d3eebc99-9c0b-4ef8-bb6d-6bb9bd380d44', 'Control del TV 1 reportado sin pilas al cierre.',   'BAJA',  'RESUELTA',   now() - interval '6 days'),
    ((SELECT id FROM equipment WHERE placa_sena = 'SENA-PC-401-12'), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'PC 12 con virus detectado en revisión de inventario.','ALTA',  'PENDIENTE',  now() - interval '20 minutes');
END $$;

COMMIT;

-- Resumen
SELECT rol, email, nombre FROM users ORDER BY rol, email;
