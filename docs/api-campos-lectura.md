# Campos de lectura — API de la app

La app consume el servidor. Base de desarrollo: `http://localhost:4000`.

Auth de alumno: `Authorization: Bearer <jwt>`, salvo las rutas públicas.

## Auth

- `POST /api/mobile/auth/google` body `{ credential, acceptedTerms }`.
- `POST /api/mobile/auth/login` body `{ dni, password }`.
- `POST /api/mobile/auth/dev-login` solo en desarrollo.
- `GET /api/mobile/auth/me` perfil del alumno.
- `POST /api/mobile/auth/logout`.

## Cursada

- `GET /api/mobile/courses` inscripciones del alumno. Cada ítem trae `course.whatsappGroupUrl`, `course.resourcesUrl` y `course.cycleLabel`.
- `GET /api/mobile/courses/:id` el mismo detalle, con historial de asistencia.
- `GET /api/mobile/credential` incluye `attendanceToken` y `cycleLabel`. El documento visible es el DNI.

## Avisos

`GET /api/mobile/avisos` devuelve `{ avisos: [...] }`.

Cada ítem: `{ id, courseId, courseName, title, message, date, type }`.

Orden: primero los avisos publicados y vigentes (`academico`, `operativo`, `informativo`), después los derivados de faltas (`operativo`) y de cooperadora (`informativo`). Un borrador, un aviso archivado o uno fuera de fecha no aparece. Si el aviso tiene curso, solo lo ve quien ocupa cupo en ese curso.

## Contenido institucional

Autenticado:

- `GET /api/mobile/beneficios`
- `GET /api/mobile/contacto`
- `GET /api/mobile/ayuda`
- `GET /api/mobile/acerca`
- `GET /api/mobile/cooperadora` agrega las cuotas del alumno.

Público, el mismo contenido sin datos del alumno:

- `GET /api/mobile/beneficios-publicos`
- `GET /api/mobile/contacto-publico`
- `GET /api/mobile/ayuda-publica`
- `GET /api/mobile/cooperadora-publica` devuelve `monthlyAmount` y `bank` (`alias`, `cbu`, `cuit`, `banco`).

Esas claves viven en `setting`: `mobile.beneficios`, `mobile.contacto`, `mobile.ayuda`, `mobile.acerca`, `mobile.cooperadora`.
