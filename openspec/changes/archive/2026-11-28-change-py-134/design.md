## Context

PY-134 corrige tres reglas relacionadas: el rechazo de reservas que se cruzan en una misma sala, la fecha civil usada para consultar el calendario y la interpretación de los límites de atención. La propuesta conserva instantes ISO en UTC y los datos actuales; cada sede aporta su zona horaria y su horario configurado. La aplicación separa reglas de negocio puras en `src/server/booking/`, rutas HTTP en `src/server/routes/`, tipos y utilidades compartidos en `src/shared/`, y mantiene reservas en memoria (`README.md`, `src/server/store/memoryStore.ts`). No hay `AGENTS.md`, configuración OpenSpec ni ADR en este repositorio.

## Goals / Non-Goals

**Goals**
- Rechazar cualquier cruce temporal con una reserva existente de la misma sala, mostrar su horario local y mantener intactas las reservas ante el rechazo.
- Consultar y presentar el calendario por el día civil y la hora local de la sede, sin cambiar los instantes UTC de las respuestas.
- Validar las horas de oficina conforme a la zona horaria y los límites configurados para la sede.

**Non-Goals**
- Cambiar el formato de almacenamiento UTC, la duración mínima o máxima, las cancelaciones, la disponibilidad de otras sedes o añadir persistencia.

## Decisions

### 1. Detectar intersección de intervalos solo dentro de la misma sala

Contexto: `findConflict` actualmente solo detecta si el inicio nuevo cae dentro de una reserva; la ruta ya entrega las reservas de la sala seleccionada y solo escribe después de validar. La estructura de reglas puras, rutas y almacén en memoria sigue la organización descrita en `README.md` y usada por `src/server/booking/overlap.ts`, `src/server/booking/validation.ts` y `src/server/routes/bookings.ts`.

Decisión: evaluar intervalos semiabiertos con la condición `inicio_nuevo < fin_existente && inicio_existente < fin_nuevo`, conservando el filtro por `roomId`. Para cada uno de los cuatro casos de Andes existentes de 09:00 a 11:00 del 1 de diciembre de 2026 —nueva de 08:00 a 10:00, de 10:00 a 12:00, de 08:00 a 12:00 y de 09:30 a 10:30— responder 409, código `room_conflict` y mensaje exacto «La sala ya está reservada de 09:00 a 11:00.»; ninguno agrega la nueva reserva ni altera la existente. La reserva de 11:00 a 12:00 en Andes, contigua por el extremo, se crea con 201. Una reserva de 09:00 a 10:00 en Pacífico, aunque coincida en tiempo con Andes, también se crea con 201. Se mantiene el formato de error API ya establecido. Evidencia del comportamiento y convenciones: `src/server/booking/overlap.ts`, `src/server/booking/validation.ts`, `src/server/routes/bookings.ts`, `src/server/http/errors.ts`, `tests/overlap.test.ts`, `tests/validation.test.ts` y `tests/api.test.ts`.

Alternativa descartada: seguir comprobando solo el inicio de la nueva reserva, porque no detecta reservas que envuelven o comienzan antes del intervalo ocupado.

### 2. Agrupar el calendario por la fecha local de inicio de cada reserva

Contexto: el endpoint obtiene la sede y sus salas, pero `groupByDay` actualmente toma la fecha directamente del texto UTC. La respuesta incluye la zona de la sede y la interfaz ya formatea horas con esa zona. Esto respeta la división existente entre rutas, utilidades compartidas y componentes de interfaz (`README.md`, `src/server/routes/calendar.ts`, `src/client/components/DayCalendar.tsx`).

Decisión: agrupar los instantes de inicio mediante la zona IANA de la sede usando la utilidad compartida de fechas civiles; ordenar por instante UTC y conservar sin transformación `start` y `end` UTC en la respuesta. La interfaz continúa presentando cada hora con la zona indicada por el calendario. Para Lima, la reserva Titicaca de `2026-12-02T00:30:00.000Z` a `2026-12-02T01:00:00.000Z` aparece al consultar el 1 de diciembre con esos instantes UTC y se presenta como 19:30–20:00 del 1 de diciembre; al consultar el 2 de diciembre no aparece. Evidencia: `src/server/booking/calendar.ts`, `src/server/routes/calendar.ts`, `src/shared/zone.ts`, `src/shared/types.ts`, `src/client/lib/format.ts`, `src/client/components/BookingItem.tsx`, `src/client/components/DayCalendar.tsx`, `tests/calendar.test.ts`, `tests/zone.test.ts` y `tests/api.test.ts`.

Alternativa descartada: cambiar el almacenamiento o la respuesta a horas locales, porque la propuesta conserva UTC y la interfaz ya convierte la presentación a la zona elegida.

### 3. Comprobar horario y límites usando la zona configurada de la sede

Contexto: la validación recibe la sede con `timeZone`, `openHour` y `closeHour`, pero `checkOfficeHours` usa la zona horaria local del proceso mediante `Date`. El formulario ya convierte la fecha y horas civiles de la sede a instantes UTC, y la entrada de la API normaliza esos instantes (`src/client/components/BookingForm.tsx`, `src/shared/zone.ts`, `src/server/booking/input.ts`).

Decisión: calcular fecha y hora civil del inicio y fin con las funciones compartidas y la zona de `site`; comparar las horas locales con `openHour` y `closeHour`, sin variar los demás límites de reserva. Para Lima, con horario 08:00–20:00 y sin otro conflicto, 16:00–17:00 local se acepta con 201 aunque sus instantes UTC sean posteriores; 03:00–04:00 local se rechaza con 422, código `outside_office_hours`, mensaje «La sede Lima atiende de 8:00 a 20:00.» y sin crear una reserva. Los valores configurados para Lima y Santiago permanecen como fuente de verdad. Evidencia: `src/server/booking/hours.ts`, `src/server/booking/validation.ts`, `src/shared/zone.ts`, `src/shared/types.ts`, `src/server/store/seed.ts`, `src/client/components/BookingForm.tsx`, `tests/hours.test.ts`, `tests/zone.test.ts`, `tests/validation.test.ts` y `tests/api.test.ts`.

Alternativa descartada: usar la zona horaria del proceso servidor, porque puede ser distinta de la zona configurada para la sede y produce decisiones diferentes para las mismas horas civiles.

## Risks / Trade-offs

- Si la zona IANA configurada para una sede es incorrecta, la fecha de calendario, el horario mostrado y la validación local también serán incorrectos. Mitigación: tomar la zona exclusivamente del registro de sede resuelto por la ruta, reutilizar las utilidades compartidas con esa zona explícita y mantener los valores configurados para cada sede como fuente de verdad; no aceptar una zona horaria enviada por quien crea la reserva (`src/server/routes/bookings.ts`, `src/server/routes/calendar.ts`, `src/server/store/seed.ts`, `src/shared/zone.ts`).
- Los datos siguen en el almacén en memoria y no sobreviven a un reinicio; este cambio no añade persistencia ni garantiza conservación más allá del funcionamiento actual. Mitigación: no cambiar el alcance del almacenamiento ni presentar la corrección temporal como persistencia; validar conflictos contra las reservas existentes del almacén de la misma sala antes de añadir la reserva (`src/server/store/memoryStore.ts`, `src/server/routes/bookings.ts`).

## Migration Plan

No hay migración de datos: no cambian tablas, formatos ni campos almacenados; las reservas existentes y nuevas conservan `start` y `end` como instantes UTC, y el almacén actual es en memoria (`src/shared/types.ts`, `src/server/store/memoryStore.ts`, `README.md`). Desplegar la actualización de reglas, calendario e interpretación local sin backfill. Para revertir, restaurar la versión anterior de la aplicación; no hace falta transformar datos ni ejecutar una migración inversa.
