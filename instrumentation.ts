// 23-dic: el servidor (Vercel/Netlify) corre en hora UTC. Entre las 7 p. m. y la medianoche de Bogotá ya es "mañana" en UTC y la
// primera carga (dibujada en el servidor) mostraba otro día que el celular: React lanzaba errores de hidratación (#418/#425) y la
// pantalla parpadeaba. Los clientes y el coach son de Colombia: el servidor usa la hora de Bogotá. Las rutas que mandan avisos ya
// indican su zona horaria a mano, así que no cambian.
export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") process.env.TZ = "America/Bogota";
}
