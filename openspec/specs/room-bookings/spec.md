# room-bookings Specification

## Purpose
Define how room bookings detect conflicts, appear by each site's local calendar date, and follow the site's configured local office hours.

## Requirements

### Requirement: Rechazo de solapamientos en la misma sala
El sistema MUST rechazar una nueva reserva cuando su intervalo se solape con una reserva existente de la misma sala, y SHALL informar el horario ocupado en la zona de la sede. Las reservas en salas distintas no entran en conflicto y los intervalos contiguos son válidos.

#### Scenario: PY-134 - La nueva reserva empieza antes y termina durante la existente, de 08:00 a 10:00 frente a 09:00 a 11:00
- **GIVEN** existe en Andes de Lima la reserva «Revisión semanal de producto» del 1 de diciembre de 2026 de 09:00 a 11:00, y no existe otra reserva titulada «Taller temprano»
- **WHEN** se crea «Taller temprano» en Andes de 08:00 a 10:00 ese día
- **THEN** la API responde 409 con el código `room_conflict` y el mensaje «La sala ya está reservada de 09:00 a 11:00.»

#### Scenario: PY-134 - La nueva reserva empieza durante la existente y termina después, de 10:00 a 12:00 frente a 09:00 a 11:00
- **GIVEN** existe en Andes de Lima la reserva «Revisión semanal de producto» del 1 de diciembre de 2026 de 09:00 a 11:00, y no existe otra reserva titulada «Taller tardío»
- **WHEN** se crea «Taller tardío» en Andes de 10:00 a 12:00 ese día
- **THEN** la API responde 409 con el código `room_conflict` y el mensaje «La sala ya está reservada de 09:00 a 11:00.»

#### Scenario: PY-134 - La nueva reserva envuelve por completo a la existente, de 08:00 a 12:00 frente a 09:00 a 11:00
- **GIVEN** existe en Andes de Lima la reserva «Revisión semanal de producto» del 1 de diciembre de 2026 de 09:00 a 11:00, y no existe otra reserva titulada «Taller envolvente»
- **WHEN** se crea «Taller envolvente» en Andes de 08:00 a 12:00 ese día
- **THEN** la API responde 409 con el código `room_conflict` y el mensaje «La sala ya está reservada de 09:00 a 11:00.»

#### Scenario: PY-134 - La nueva reserva queda contenida por completo en la existente, de 09:30 a 10:30 dentro de 09:00 a 11:00
- **GIVEN** existe en Andes de Lima la reserva «Revisión semanal de producto» del 1 de diciembre de 2026 de 09:00 a 11:00, y no existe otra reserva titulada «Taller contenido»
- **WHEN** se crea «Taller contenido» en Andes de 09:30 a 10:30 ese día
- **THEN** la API responde 409 con el código `room_conflict` y el mensaje «La sala ya está reservada de 09:00 a 11:00.»

#### Scenario: Una reserva contigua comienza justo cuando termina la existente
- **GIVEN** existe en Andes de Lima una reserva del 1 de diciembre de 2026 de 09:00 a 11:00 y no existe otra reserva titulada «Reunión siguiente»
- **WHEN** se crea «Reunión siguiente» en Andes de 11:00 a 12:00 ese día
- **THEN** la API crea la reserva y responde 201

#### Scenario: Una reserva en otra sala no entra en conflicto
- **GIVEN** existe en Andes de Lima una reserva del 1 de diciembre de 2026 de 09:00 a 11:00 y no existe otra reserva titulada «Reunión en Pacífico»
- **WHEN** se crea «Reunión en Pacífico» en Pacífico de 09:00 a 10:00 ese día
- **THEN** la API crea la reserva y responde 201

### Requirement: Calendario según la fecha local de la sede
El sistema SHALL incluir cada reserva en el día civil que corresponde a su instante de inicio en la zona horaria de la sede y mostrar sus horas en esa misma zona.

#### Scenario: Una reunión nocturna de Lima aparece en el día local en que ocurre
- **GIVEN** existe en la sala Titicaca la reserva «Cierre mensual con finanzas» con inicio `2026-12-02T00:30:00.000Z` y fin `2026-12-02T01:00:00.000Z`
- **WHEN** se consulta el calendario de Lima para el 1 de diciembre de 2026
- **THEN** la reserva aparece en la sala Titicaca con esos instantes UTC en la respuesta y se muestra como 19:30 a 20:00 del 1 de diciembre en hora de Lima

#### Scenario: La reunión nocturna no se duplica en el día UTC siguiente
- **GIVEN** existe en la sala Titicaca la reserva «Cierre mensual con finanzas» con inicio `2026-12-02T00:30:00.000Z` y fin `2026-12-02T01:00:00.000Z`
- **WHEN** se consulta el calendario de Lima para el 2 de diciembre de 2026
- **THEN** esa reserva no aparece en el calendario de ese día

### Requirement: Validación del horario local de oficina
El sistema SHALL validar el horario de una reserva usando la zona horaria y los límites de horario de oficina configurados para su sede, y MUST rechazar las horas locales que queden fuera de esos límites.

#### Scenario: Se acepta una reserva dentro del horario de Lima aunque la hora UTC sea posterior
- **GIVEN** Lima tiene horario de oficina configurado de 08:00 a 20:00 y el 1 de diciembre de 2026 no existe una reserva que se solape en Amazonas
- **WHEN** se crea en Amazonas una reserva de 16:00 a 17:00, hora de Lima
- **THEN** la API crea la reserva y responde 201

#### Scenario: Se rechaza una reserva antes del horario de apertura local
- **GIVEN** Lima tiene horario de oficina configurado de 08:00 a 20:00 y el 1 de diciembre de 2026 no existe una reserva que se solape en Amazonas
- **WHEN** se crea en Amazonas una reserva de 03:00 a 04:00, hora de Lima
- **THEN** la API responde 422 con el código `outside_office_hours` y un mensaje que indica el horario de atención de Lima, de 8:00 a 20:00
