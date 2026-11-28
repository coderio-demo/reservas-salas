# Reserva de salas

Aplicación interna para reservar las salas de reuniones de las oficinas. Muestra la lista de salas de cada sede,
un calendario por día y permite crear y cancelar reservas.

- API: Express (TypeScript), datos en memoria con una semilla.
- Interfaz: React + Vite.
- Las fechas se guardan en UTC; cada sede tiene su zona horaria (Lima y Santiago) y su horario de oficina.

## Reservas, calendario y horario local

- Una reserva se rechaza si se cruza en el tiempo con otra de la misma sala. Por ejemplo, si Andes
  tiene una reserva de 09:00 a 11:00 en Lima, una solicitud de 10:00 a 12:00 responde 409 con
  `room_conflict` y el horario ocupado. Los extremos contiguos son válidos y las reservas de otras
  salas no entran en conflicto.
- El calendario agrupa cada reserva por la fecha local de inicio en la zona de la sede. Los
  instantes `start` y `end` de la respuesta siguen expresados en UTC; la interfaz muestra la hora
  local. Así, una reserva de Titicaca entre `2026-12-02T00:30:00.000Z` y
  `2026-12-02T01:00:00.000Z` aparece el 1 de diciembre en Lima como 19:30–20:00, no el 2.
- La validación de reservas usa la zona horaria y los límites de atención configurados para la
  sede. En Lima, cuyo horario es 08:00–20:00, una reserva local de 16:00 a 17:00 se acepta y una
  de 03:00 a 04:00 responde 422 con `outside_office_hours`.

## Requisitos

Node 22 o superior.

## Cómo correrla

```
npm ci
npm run dev
```

La interfaz queda en http://localhost:5173 y la API en http://localhost:3001.

Variables opcionales:

- `PORT`: puerto de la API (por defecto 3001).
- `APP_NOW`: fecha y hora ISO que el servidor usa como "ahora" (útil para trabajar con los datos de ejemplo).

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | API y Vite en modo desarrollo |
| `npm start` | Solo la API (sirve `dist` si existe) |
| `npm run build` | Revisión de tipos y compilación de la interfaz |
| `npm run lint` | ESLint |
| `npm test` | Pruebas con Vitest |

## Estructura

```
src/shared/            tipos y utilidades de zona horaria usadas por API e interfaz
src/server/booking/    reglas de negocio puras (solapamientos, horario, calendario, cancelación)
src/server/routes/     rutas HTTP
src/server/store/      almacenamiento en memoria y semilla
src/client/            interfaz React
tests/                 pruebas
```
