import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createApp } from './app';

const port = Number(process.env.PORT ?? 3001);
const fixedNow = process.env.APP_NOW ? new Date(process.env.APP_NOW) : null;
const distDir = resolve(process.cwd(), 'dist');

const app = createApp({
  clock: fixedNow ? () => fixedNow : undefined,
  staticDir: existsSync(distDir) ? distDir : undefined,
});

app.listen(port, () => {
  console.log(`API de reservas escuchando en el puerto ${port}`);
});
