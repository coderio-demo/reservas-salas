// Las pruebas se ejecutan siempre con el reloj del sistema en UTC, igual que el servidor.
export default function setup() {
  process.env.TZ = 'UTC';
}
