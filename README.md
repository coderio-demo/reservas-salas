# Reserva de salas

Aplicación interna para reservar las salas de reuniones de las oficinas. Muestra la lista de salas de cada sede,
un calendario por día y permite crear y cancelar reservas.

- API: Express (TypeScript), datos en memoria con una semilla.
- Interfaz: React + Vite.
- Las fechas se guardan en UTC; cada sede tiene su zona horaria (Lima y Santiago) y su horario de oficina.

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
