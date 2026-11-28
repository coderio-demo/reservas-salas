## Why
PY-134: En la sede de Lima se aceptan reservas que se cruzan con otras en la misma sala, algunas reuniones se agrupan en el día UTC en vez del día civil de la sede y la validación del horario de oficina no usa de forma consistente la zona horaria de esa sede. Esto puede impedir encontrar una reunión y asignar salas que ya están ocupadas.

## What Changes
- Rechazar las reservas que se solapan en la misma sala y permitir las que solo se tocan en un extremo.
- Agrupar y mostrar las reuniones del calendario según la fecha y hora local de la sede.
- Validar los límites del horario de oficina usando la zona horaria y el horario configurados para la sede.

## Capabilities
### New Capabilities
- `room-bookings`: Reglas de solapamiento, calendario local y horario de oficina para reservas.

### Modified Capabilities
- Ninguna.

## Impact
Incide en la validación de creación de reservas, la agrupación del calendario y la presentación de horas en la interfaz, usando la API existente de reservas y calendario. Se mantienen los campos y el almacenamiento UTC actuales; las horas civiles se interpretan y presentan en la zona horaria configurada para cada sede. Se asume que el horario de oficina configurado en la sede es la fuente de verdad (Lima: 08:00 a 20:00); no se modifican políticas de duración, cancelación ni disponibilidad de otras sedes.
