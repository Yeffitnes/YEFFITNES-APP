# CHANGELOG
## 2026-12-31 (cierre) - Revisión completa de las cinco mejoras y arreglo 0076
- **`all.sh`: 54 pruebas, 0 fallas** (38 y 16 en dos tandas: el entorno se reinició a la mitad). Aparte, con claves de prueba: `push.js`, `push_coach.js`, `plan_cron.js`, `habits_cron.js`, bien.
- **Error encontrado y corregido (migración 0076):** responder una molestia solo con un mensaje, sin cambiar el ejercicio, fallaba en la base. Era intermitente (solo si era lo primero de esa conexión). Pruebas nuevas: `supabase/tests/rls_pain_msg.sql`, un paso en `duele.js` y otro en `push_coach.js` (avisos de "No puedo" y "Me duele").
- Un solo archivo para Cristian: `correr_0072_a_0076.sql` (probado en una base en la 0071 y en una que ya corrió la 0072 a la 0075).
Revertir: `git revert` de este commit.

## 2026-12-31 (5 de 5) - Control de pagos para Yeff
Pedido de Cristian. **Necesita la migración 0075** (sin ella la sección avisa que falta y todo lo demás sigue igual). La app NO cobra: solo lleva la cuenta.
- **Sección "Pagos"** (`/coach/pagos`, en el menú): recibido en el mes, por cobrar, vencen en 7 días, al día, y los pagos de cada mes. `components/coach/PaymentsView.tsx`, `PaymentModals.tsx`, `lib/billing.ts`.
- **Registrar un pago:** valor (recuerda el precio de cada cliente), medio, día, meses y nota; dice hasta cuándo queda el plan y lo renueva. Vencido cuenta desde hoy (regla del 12-nov); adelantado se suma al final y no pierde días. "Otra cosa" solo lo anota. Dos toques seguidos no crean dos pagos.
- **Deshacer** devuelve la fecha del plan solo si nada la cambió después.
- **Recordarle:** un mensaje de Yeff por el chat, ya escrito y editable, con cómo pagar (se guarda para la próxima).
- También desde "Planes mensuales" del panel ("Sí pagó: registrar"), la cabecera de la ficha y su pestaña Resumen. Sigue existiendo renovar sin anotar el pago.
- El cliente no ve nada de esto. Pruebas: `tests/e2e/pagos.js`, `supabase/tests/rls_pagos.sql`.
Revertir: `git revert` de este commit; en la base, la cabecera de la 0075.

## 2026-12-31 (4 de 5) - Compartir un logro
Pedido de Cristian. No necesita migración.
- **Desde dónde:** el resumen al terminar el entrenamiento, el aviso de récord y cada marca en Progreso ("Tus récords y logros").
- **La imagen** (`lib/sharecard.ts`) se dibuja en el teléfono, con la marca: Historia (1080×1920, sin nada donde Instagram tapa) o Publicación (1080×1350). El cliente puede poner su propia foto de fondo y ocultar los pesos (en un récord sale el porcentaje que mejoró). **Ni los datos ni la foto se suben a ningún lado.**
- `components/portal/ShareCard.tsx`: "Compartir" abre el menú del teléfono; "Guardar" la descarga. Donde no se puede compartir (computador) solo sale "Guardar imagen".
- Prueba: `tests/e2e/compartir.js`.
Revertir: `git revert` de este commit.

## 2026-12-31 (3 de 5) - "Me duele" en un ejercicio
Pedido de Cristian. **Necesita la migración 0074** (sin ella no sale el botón).
- **Cliente:** en cada ejercicio de hoy, "Me duele": zona, qué tanto y una nota. Queda marcado, lo puede corregir o retirar. Con molestia fuerte o en el pecho sale una advertencia de salud. `components/portal/Pain.tsx`, `lib/pain.ts`.
- **Yeff:** tarjeta "Molestias" en el panel (las más fuertes primero), campana, notificación y la historia en Entrenamiento de la ficha (`components/coach/PainCard.tsx`). "Atender" cambia el ejercicio en TODO el plan activo de ese cliente (primero los sustitutos aprobados, y buscador), le escribe, o solo lo marca atendido.
- **Al cambiar:** se conservan series, descanso, orden y biserie; el peso queda vacío; las series ya hechas siguen en el historial con el nombre del ejercicio anterior.
- Al cliente le sale la respuesta antes de su plan de hoy hasta que toca "Entendido".
- Pruebas: `tests/e2e/duele.js`, `supabase/tests/rls_pain.sql`.
Revertir: `git revert` de este commit; en la base, la cabecera de la 0074.

## 2026-12-31 (2 de 5) - "Entrar a la llamada"
Pedido de Cristian. **Necesita la migración 0073** (sin ella no aparece nada nuevo).
- **Yeff:** pega su enlace fijo una vez (Meet, Zoom, Teams…) desde el panel o la Agenda (`components/coach/CallLink.tsx`); acepta la invitación completa y se queda con el enlace. En sus sesiones le sale "Entrar" desde 15 min antes.
- **Cliente:** en la tarjeta de la sesión y en Agenda, antes dice por dónde va a entrar y desde 15 min antes el botón "Entrar a la llamada" (`JoinCall`).
- **Privacidad:** el enlace vive en `coach_settings`, que solo lee el coach; el cliente lo recibe de `my_call_url()` únicamente si está activo y tiene sesión en menos de 48 h.
- Pruebas: `tests/e2e/llamada.js`, `supabase/tests/rls_call.sql`.
Revertir: `git revert` de este commit; en la base, la cabecera de la 0073.

## 2026-12-31 (1 de 5) - El cliente confirma su sesión: "Ahí estaré" o "No puedo"
Pedido de Cristian. **Necesita la migración 0072** (sin ella todo sigue como antes: no salen los botones).
- **Cliente:** en la tarjeta de la sesión (Hoy) y en "Tus próximas sesiones" (Agenda). "No puedo" pide un motivo opcional. Se puede cambiar hasta que empiece. `components/portal/SessionSoon.tsx`, `useAnswerBooking` en `lib/sessions.ts`.
- **"No puedo" no cancela la sesión:** desde el 29-oct el cambio lo decide Yeff. Él la ve en rojo con el motivo y tiene "Cancelar y liberar" (con el aviso al cliente que ya existía).
- **Yeff:** quién confirmó en el panel, "Próximas sesiones", la semana y la ficha (`ReplyTag`); el "no puede" también en la campana y como notificación (`/api/push/booking-answer`). `CancelModal` pasó a su propio archivo.
- **Recordatorios:** a quien no ha respondido le piden confirmar; a quien no puede ya no se le recuerda; el resumen de Yeff dice cuántos confirmaron.
- Pruebas: `tests/e2e/confirmar.js`, `supabase/tests/rls_confirm.sql`.
Revertir: `git revert` de este commit; en la base, la cabecera de la 0072.

## 2026-12-31 - La sesión de mañana, lo primero de Hoy; landing revisada y al día
Pedido de Cristian.
- **Cliente:** si tiene sesión hoy o mañana, la tarjeta sale antes que todo en Hoy, más grande y con la fecha como hoja de calendario. Desde el 16-dic había quedado abajo, en "Para ti" (`HoyView.tsx`, `SessionSoon` en `HoySide.tsx`, final de `portal.css`).
- **Landing:** se quitó "Más de 140 ejercicios" (el catálogo real tiene 39) y se rehicieron las capturas con el diseño actual. `tools/landing/capture.*`: si a la clienta de ejemplo le toca descanso, le pasa una rutina a hoy; puntos del recorrido corregidos.
- Pruebas: `landing.js` (nueva, en `all.sh`) y un paso en `sessions_soon.js`. No necesita migración.
- **Falta en la landing:** `NEXT_PUBLIC_YEFF_WHATSAPP` (comprobado el 31-dic en Vercel: los botones salen sin número) y fotos de Yeff.
Revertir: `git revert` de este commit.

## 2026-12-30 (noche, 2) - Revisión completa antes de "fusiona"
- **`all.sh`: 48 pruebas, 0 fallas.** Aparte, con claves de prueba: `push.js`, `push_coach.js`, `plan_cron.js`, `habits_cron.js` e `install_gate.js`, bien.
- `push_coach.js` corregida: no contaba con la agenda guiada del 22-nov, que sale primero a quien no tiene sesiones. La app estaba bien.
- Copias `respaldo_20261210_*`: ya estaban cerradas antes de correr `proteger_respaldos.sql` (resultado de Cristian). La base real tiene 39 ejercicios.
Revertir: `git revert` de este commit.

## 2026-12-30 (noche) - Resultado de la revisión de migraciones: las 71 corridas; proteger las copias del 10-dic
- **Resultado en la base real (consulta de Cristian, 30-dic):** las 71 migraciones están corridas y completas, 0070 y 0071 incluidas. Los ejercicios precargados (0040, 0045, 0046) no están porque Cristian los borró a propósito el 10-dic: **no volver a correr esas tres**.
- **`supabase/proteger_respaldos.sql`** (nuevo, lo corre Cristian): cierra desde fuera las tablas `respaldo_20261210_*` sin tocar sus datos.
- `revisar_migraciones.sql`: "SIN DATOS" ya no cuenta como problema; de las tablas ajenas muestra solo el nombre y avisa "SIN PROTEGER" si se podrían leer desde fuera.
Revertir: `git revert` de este commit.

## 2026-12-30 - Revisión completa de migraciones; foto del cliente en negro en computador
Pedido de Cristian.
- **`supabase/revisar_migraciones.sql`** (rehecho, solo lectura): antes miraba 10 migraciones y solo si algo existía. Ahora compara la base real con las 71 migraciones, pieza por pieza, y dice por cada una SI, NO, INCOMPLETA o CUBIERTA (una posterior la reemplazó); también lista lo que haya en la base y no venga de una migración. Lo genera `supabase/generar_revision.py`: correrlo al crear una migración, no editar el `.sql` a mano.
- **Cliente (computador):** su foto del menú lateral, de rosado a negro con brillo rojo (`portal.css`). Paso nuevo en `encabezado.js`.
- No necesita migración.
Revertir: `git revert` de este commit.

## 2026-12-25 (tarde) - Encabezado del cliente en una sola fila; panel de Yeff sin rosado en computador
Pedido de Cristian ("Hazlo").
- **Cliente (celular y tablet):** mensajes y avisos pasan a la fila del logo, al lado de la foto (`.p-head` en `app/inicio/layout.tsx` y `portal.css`). La ventana de avisos se ancla al borde derecho y cabe desde 340 px. En computador queda como estaba.
- **Yeff (computador):** botones principales, su foto, la foto de la ficha, el día de hoy en la agenda, filtros y botones de reproducir pasan de rosado a negro con brillo rojo, como en el celular (bloque al final de `coach.css`). Siguen en rojo las señales (puntos, contadores, rayita de la pestaña) y "Eliminar".
- Prueba nueva: `tests/e2e/encabezado.js` (en `all.sh`). No necesita migración.
Revertir: `git revert` de este commit.

## 2026-12-25 - El teléfono no se suspende con un reloj andando; revisión de diseño de todas las pantallas
Pedido de Cristian.
- **Pantalla encendida** (`lib/wakelock.ts`, rehecho): con el cronómetro, el descanso (grande o pequeño) y el temporizador. Un solo permiso para toda la app; si el teléfono lo niega o lo suelta, se vuelve a pedir cada 4 s y con cada toque. Antes, el descanso pequeño no lo pedía y un "no" del teléfono era definitivo. **Límite de Apple:** con la app en la pantalla de inicio, funciona desde iOS 18.4; el botón de bloqueo siempre apaga la pantalla.
- **Cliente (celular):** los botones de esfuerzo del 1 al 10 van en dos filas y miden 44 px de alto (antes, 22-27 px de ancho); horarios de la agenda más altos; más área para tocar el círculo de las comidas y los enlaces; espacio entre "Reporte de hoy" y la tarjeta siguiente.
- **Yeff:** "Revisar y enviar" y "Enviarle el resumen" con el ícono en la misma línea; "Avisar" y "Escribir" con la misma forma; en el celular, el nombre del ejercicio usa todo el ancho en el editor de rutina; la pestaña activa de la ficha y la del menú de arriba siempre quedan a la vista (`lib/activeInView.ts`); textos secundarios (`.card-meta`) al tamaño que tienen en el portal; leyenda de Hábitos sin partirse; "Entrenamientos anteriores" en dos líneas; Logros le habla a Yeff de su cliente ("Le falta...").
- Prueba nueva: `tests/e2e/despierto.js` (en `all.sh`). No necesita migración.
Revertir: `git revert` de este commit.

## 2026-12-24 (noche) - Retomar el cronómetro, avisos en series largas y resumen al terminar el entrenamiento
Pedido de Cristian: las tres sugerencias.
- **Retomar el cronómetro** (`lib/livework.ts`, `ResumeAsk` en `FocusTimer.tsx`, `HoyView.tsx`): si la app se cierra a mitad de una serie por tiempo, al volver a Hoy sigue ahí. Menos de 1 minuto cerrada, o si estaba en pausa: sigue sin preguntar. Más tiempo: "¿Seguiste entrenando?" → "Sí, ya voy en 22:30" (o "Sí, completé la serie"), "No, retomar desde 12:30" (queda en pausa) o "Descartar esta serie". No aparece si es otro día, si la serie ya está guardada o si el entrenamiento ya se terminó. Se guarda solo en ese teléfono.
- **Avisos en series largas:** sonido, vibración (donde el teléfono la permite) y texto a la mitad (series desde 2 min) y cuando falta 1 minuto (desde 3 min).
- **Resumen al terminar** (`WorkoutRecap.tsx`): duración, series y ejercicios completos, peso movido (con el de la última vez que hizo ese día), tiempo entrenado y récords. Se vuelve a abrir con "Ver resumen" en la tarjeta plegada. La duración va desde la primera serie (o desde que inició su primer cronómetro) hasta "Terminar", medida en el teléfono; sin dato creíble no se muestra. Yeff no la ve.
- Pruebas: nueva `tests/e2e/cierre.js` (en `all.sh`); `flows.js` cierra el resumen. No necesita migración.
Revertir: `git revert` de este commit.

## 2026-12-24 (tarde) - Cronómetro continuo y final nuevo; un solo camino para las series por tiempo; el nombre del día sobre el vídeo; "Tiempo entrenado"
Pedido de Cristian, con capturas de su iPhone.
- **Cronómetro por tiempo** (`FocusTimer.tsx`, `Countdown.tsx` nuevo): el anillo se vacía sin saltos (antes, una vez por segundo), con un punto de luz en la punta y marcas finas; en los últimos 3 s el número late. **Final nuevo:** el chulo (antes salía corrido y encima del texto) se dibuja solo y centrado, "¡Listo!", el total de trabajo y las series, y el botón "Seguir con la rutina" a todo el ancho. Se cierra solo a los 3,6 s. Más aire arriba y fondo oscuro de página mientras está abierto, por la barra de la hora del iPhone. La barra del descanso también avanza sin saltos.
- **Un solo camino** (`TimedSets` en `HoyView.tsx`): se quitaron "Iniciar" en cada serie y el chulo a mano. Queda el botón grande; la serie se marca sola al terminar el cronómetro (o con "Terminar" / "Guardar y salir"). El chulo de una serie hecha solo sirve para deshacer.
- **Mi plan:** se quitó el nombre del día de la tarjeta negra. Ahora sale una sola vez, grande, sobre el vídeo de la rutina, con "Día 4 de 5 · Jueves" y sus datos (`RoutineVideo` con `title`).
- **Hoy:** el nombre del plan en blanco y más grande, con una barrita roja; el del día, un poco más grande. El vídeo ya no repite el nombre del día.
- **Resumen de la semana:** cuadro "Tiempo entrenado" (series por tiempo), aparte del peso movido, también en el resumen que envía Yeff, con el cambio frente a la semana anterior.
- **Arreglos de paso:** "1 día seguidos cumpliendo" → "1 día cumpliendo"; en la ficha, "Borrar plan" quedó aplastado a 30 px desde el cambio de agregar/quitar ejercicios (las dos usaban la clase `.tp-del`; la × ahora es `.tp-item-del`).
- Pruebas: pasos nuevos en `tests/e2e/tiempo2.js`; `tiempo.js` al día. No necesita migración.
Revertir: `git revert` de este commit.

## 2026-12-24 (mañana) - Revisión de lo hecho del 18 al 24-dic: diez arreglos (cronómetro, descanso, biseries, ficha y editor)
Pedido de Cristian: revisar a fondo lo hecho desde la 0068 y arreglar lo encontrado (aprobó del 1 al 10).
- **Cronómetro por tiempo** (`FocusTimer.tsx`, `HoyView.tsx`):
  1. Se salta las series que ya están guardadas. Antes las repetía y les cambiaba el tiempo.
  2. "−10 s" con menos de 10 s por delante guarda lo que de verdad entrenó (antes, de menos).
  3. Salir con la X (o Escape) a mitad de una serie la pausa y pregunta: Guardar y salir, Seguir con la serie o Salir sin guardar. Con menos de 3 s de serie, sale sin preguntar.
  7. En pausa, "Empezar ya" y "Saltar" siguen de una vez (antes se quedaba en 0).
- **Descanso** (`WorkoutExtras.tsx`): 6. "¡Listo!" se cierra solo a los 3,5 s. Fallaba también en producción: el reloj que sigue corriendo cancelaba el cierre. Además, al abrir ya no aparece por un instante un segundo de más (1:01).
- **Ficha y editor de rutina:**
  4. Pasar un ejercicio a Tiempo y volver a Repeticiones recupera las repeticiones y el peso (y al revés, el tiempo). En la ficha se recuerda en ese aparato (localStorage `yf.count.<ejercicio del plan>`); desde otro aparato vuelve a "15-20" sin peso, como antes.
  10. Al mover filas o cambiar de ejercicio, la unidad (min/s) se ajusta al valor (`DurationInput.tsx`).
- **Biseries:** 5. Eliminar un ejercicio que cierra una biserie suelta al de arriba (migración **0071**); lo mismo al guardar una rutina con una fila incompleta en medio (`RoutinesView.tsx`). La 0071 no corrige uniones que ya hubieran quedado mal.
- **Textos:** 8. Al revisar, Yeff ve "20 min" y no "1200 s". 9. Una serie hecha por repeticiones en un ejercicio que después pasó a tiempo muestra lo que hizo ("12 reps × 40 kg"), y al revés ("45 s"), y se puede deshacer.
- Pruebas: `tests/e2e/tiempo2.js` (nueva, en `all.sh`) y caso de la 0071 en `supabase/tests/rls_superset.sql`.
Revertir: `git revert` de este commit; en Supabase, volver a crear `delete_exercise` con el texto de la 0065.
## 2026-12-24 - Agregar y quitar ejercicios en el día de un cliente; editor de rutina más cómodo en el celular
Pedido de Cristian: (1) en el celular, el campo del tiempo en el editor de rutina quedaba muy angosto y no se entendían las flechas; (2) Yeff quiere agregar o quitar un ejercicio solo para un cliente, en su semana, sin tener que editar el programa.
- **Editor de rutina:** subir (↑), bajar (↓) y quitar (×) pasaron arriba, al lado del ejercicio (las flechas cambian el orden; ahora tienen texto de ayuda). La fila de abajo queda con Series, Tiempo/Reps y Descanso, y el tiempo tiene más ancho (unos 80 px para el número en un celular).
- **Día de un cliente (ficha → Entrenamiento):** cada ejercicio tiene × para quitarlo (pregunta "¿Quitar? Sí, quitar / No"; si era el último de una biserie, la biserie se suelta) y al final del día hay "+ Agregar ejercicio a este día": se elige del catálogo y se agrega al final con lo sugerido del ejercicio (series y reps, o tiempo si es por tiempo) y 120 s de descanso. Solo cambia el plan de ese cliente; la rutina del catálogo no cambia. Le llega el aviso de plan actualizado. Al quitar, las series que ya registró quedan en su historial. No necesita migración (la política `pi_coach` de la 0005 ya lo permite).
- Pruebas: nueva `tests/e2e/dia_cliente.js` (en `all.sh`): agrega, la clienta lo ve en Hoy, lo quita, la rutina del catálogo no cambia, y el campo de tiempo mide más de 70 px en celular.
Revertir: `git revert` de este commit.

## 2026-12-24 (madrugada) - Mi plan: el nombre del día dentro de la tarjeta negra
Pedido de Cristian: la cabecera del día en Mi plan (fondo rojo clarito) ocupaba mucho y no le gustó. Ahora el día elegido va en pequeño dentro de la tarjeta "Plan de entrenamiento", debajo de la semana: "JUEVES · DÍA 1 DE 2 · HOY", el nombre del día y "2 ejercicios · 50 min · Tren inferior" (en descanso: "Descanso"). Cambia al tocar otro día. Se quitó la cabecera `.dmini`; la tarjeta del día empieza directo con el vídeo y los ejercicios.
- Prueba: `tests/e2e/tiempo.js` (el nombre sale en la tarjeta negra, cambia a "Descanso" al tocar un día sin rutina, ya no está `.dmini`).
Revertir: `git revert` de este commit.

## 2026-12-24 - Cambio de chat: HANDOFF al día, consulta de migraciones y prueba de login
- `docs/HANDOFF.md` §8b nuevo bloque (23-dic): migraciones corridas hasta la 0069 (falta la 0070), pedido de Cristian de revisar a fondo lo hecho desde la 0068 con la lista de qué mirar, fallas conocidas y lo no probado en celular. §10 con el mensaje para el chat nuevo.
- `supabase/revisar_migraciones.sql`: consulta de solo lectura que dice "sí/NO" por migración desde la 0062 (la que Cristian corrió el 23-dic, más la 0070).
- `tests/e2e/login_brand.js`: el error de acceso se busca sin contar el anunciador de rutas de Next (también es `role=alert`; a veces salían dos).
- `all.sh` corrido completo antes del cambio de chat (resultado en §8b).
Revertir: `git revert` de este commit (solo documentos y una prueba).

## 2026-12-23 (noche, 3) - Tiempo en minutos o segundos (hasta 4 h, 0070); cuadros del programa en una fila; cabecera del día en Mi plan
Pedido de Cristian: el tiempo no puede ser solo en segundos (hay cardio de 30 min o 1 hora); Yeff lo debe poder ajustar por cliente como el peso; los cuadros de la tarjeta del programa en el cliente se ven grandes y en dos renglones; quitar "la misma semana se repite"; darle algo más de diseño a la cabecera del día en Mi plan.
- **Minutos o segundos** (`components/coach/DurationInput.tsx`, `lib/duration.ts`): el campo de tiempo tiene al lado un botón "min"/"s" que cambia la unidad (convierte el número: 30 s ↔ 0.5 min). Está en Nuevo/Editar ejercicio, en el editor de rutina y en el día de cada cliente (ahí ocupa dos columnas y ya no sale el peso, que no aplica). Se guarda en segundos; se muestra como "45 s", "30 min", "1:30 min", "1 h 15 min". El cronómetro del cliente muestra horas si hace falta (1:00:00, más pequeño para que quepa).
- **Ajuste por cliente:** ya existía desde la 0068 en la ficha (día del plan → el ejercicio → Tiempo); ahora también en minutos.
- **Hasta 4 horas** (migración **0070**): el límite pasa de 60 min a 4 h en rutinas, planes y catálogo (y lo que aguantó el cliente, hasta 5 h).
- **Tarjeta del programa (Mi plan):** los cuadros son pequeños y van en una sola fila (días, ejercicios, minutos y, si el plan tiene varias semanas, semanas) con "POR SEMANA" encima; se quitó "la misma semana se repite" (queda "Desde el 23 dic", y "semana 2 de 4 en curso" solo si el plan tiene varias semanas).
- **Cabecera del día (Mi plan):** fondo claro con una línea roja a la izquierda, el número del día grande en rojo, "DÍA 1 DE 2 · MIÉRCOLES", "HOY" y los datos; sigue siendo baja.
- Pruebas: `tests/e2e/tiempo.js` (en la ficha, "min" y 20 → 1200 s "20 min"; cuadros en una fila y sin "se repite") y `supabase/tests/rls_tiempo.sql` (acepta 2 h, rechaza 5 h).
Revertir: `git revert` de este commit; la 0070 se revierte volviendo a los límites anteriores (ver su encabezado).

## 2026-12-23 (noche, 2) - Mi plan: la tarjeta del programa igual a la del coach y el día sin la banda grande
Pedido de Yeff (por Cristian): le gusta la tarjeta "Plan de entrenamiento" de su panel y la quiere igual en el cliente; en Mi plan sobra la banda grande del día (la de "Hoy"), que ocupa espacio y aleja los ejercicios. En Hoy la banda se queda.
- **Tarjeta del programa (Mi plan):** ahora es la misma del panel del coach: "PLAN DE ENTRENAMIENTO", el nombre, "Desde el 24 dic · semana 1 de 4 en curso" (o "la misma semana se repite") y los cuatro datos en cuadros: días de entreno, ejercicios por semana, minutos por semana (95′) y semanas (2 × 2 en celular), con los mismos colores y tamaños (`.pgh-*` copia de `.tp-hero` de `coach.css`). Debajo sigue la semana para elegir el día. Reemplaza la línea única del cambio anterior.
- **Día en Mi plan:** en vez de la banda oscura (`DayTitle`), una cabecera sencilla de dos líneas (`.dmini`): "DÍA 1 DE 2 · MIÉRCOLES · HOY", el nombre del día y "2 ejercicios · 50 min · Tren inferior"; los ejercicios quedan más arriba. En Hoy no cambia.
- Pruebas: `tests/e2e/tiempo.js` (la tarjeta dice "Plan de entrenamiento" y tiene los 4 datos; Mi plan sin la banda; cabecera del día baja). `plan_weeks.js` busca "semana N de 3" sin importar mayúsculas.
Revertir: `git revert` de este commit.

## 2026-12-23 (noche) - Ejercicio por tiempo desde el catálogo (0069) y datos del programa en una línea
Pedido de Cristian: al crear un ejercicio (p. ej. plancha) Yeff no encontraba cómo ponerlo por tiempo; y en Mi plan los datos del programa ("días por semana", "ejercicios por semana", "por semana") hacían la tarjeta muy alta.
- **Catálogo** (migración **0069**, `exercises.sugg_seconds`): "Nuevo/Editar ejercicio" tiene "Cómo se cuenta: Repeticiones | Tiempo". Por tiempo pide "Series sugeridas" y "Tiempo por serie (s)" (en vez de repeticiones) y el ejercicio sale en el catálogo con la etiqueta "Por tiempo · 45 s". Al ponerlo en una rutina, la fila sale sola en "Tiempo" con esos segundos (si el coach no había cambiado los valores). Se sigue pudiendo cambiar por rutina o por cliente como desde la 0068. Sin la 0069, elegir Tiempo al guardar avisa que falta la actualización; lo demás funciona igual.
- **Mi plan:** los datos del programa van en una sola línea: "2 días · 3 ejercicios · 95 min · POR SEMANA".
- **De paso, errores de hidratación de noche** (`instrumentation.ts`, `instrumentationHook` en `next.config.mjs`): el servidor corre en UTC y entre las 7 p. m. y la medianoche de Bogotá ya es el día siguiente; la primera carga mostraba otro día que el celular (errores #418/#425 de React y parpadeo, visto en la ficha del coach). Ahora el servidor usa la hora de Bogotá. Las rutas de avisos ya ponían su zona horaria a mano y no cambian.
- Prueba: `tests/e2e/tiempo.js` (crear ejercicio por tiempo, etiqueta, la rutina lo toma; la línea de datos mide una sola línea). `plan_weeks.js` e `hydration.js` sin errores a las 10:25 p. m. de Bogotá.
Revertir: `git revert` de este commit; en Supabase `alter table public.exercises drop column sugg_seconds;`.

## 2026-12-23 - Descanso entre series en grande (distinto del cronómetro por tiempo), temporizador a mano, Ajustes del cliente y sin "Día completado"
Pedido de Cristian: el descanso entre series normales también grande, para verlo desde lejos y usarlo de temporizador sin salir de la app, pero que no sea igual al cronómetro de los ejercicios por tiempo; un ajuste en el perfil para elegir grande o pequeño (grande por defecto); y quitar la tarjeta "Día completado", que se veía pegada al reporte.
- **Descanso grande** (`RestTimer` en `WorkoutExtras.tsx`): por defecto, al guardar una serie sale un panel abajo (encima del menú) con el tiempo enorme, una barra que se vacía, "Sigue: Serie 2 de 4" (en biserie, la letra y el ejercicio), −15 s, +15 s, Saltar y "Volver a contar" con 30 s, 1 min, 1:30 y 2 min. La rutina sigue visible arriba y la página gana espacio abajo. Mantiene la pantalla encendida si el teléfono lo permite. La flecha lo hace pequeño (la barra de antes) y tocar la barra lo vuelve a abrir. Es a propósito distinto del cronómetro por tiempo (ese es pantalla completa negra con anillo); se quitó el descanso en pantalla completa del 22-dic para no confundirlos.
- **Temporizador a mano:** junto a "0 / 6 completados" hay un botón "Temporizador" que abre el mismo panel con 1 minuto.
- **Ajustes del cliente** (`components/portal/ClientSettings.tsx`, `lib/prefs.ts`): en el menú del perfil (celular) y junto a "Salir" (computador). "Descanso entre series: Grande (predeterminado) | Pequeño", con una vista previa. Se guarda en el celular.
- **Sin "Día completado"**: se quitó la tarjeta (`DayDone.tsx`) de Hoy; el día completo ya se ve arriba (Tu día y las pestañas del plan).
- `useWakeLock` pasó a `lib/wakelock.ts` (lo usan el cronómetro y el panel del descanso).
- Pruebas: `tests/e2e/tiempo.js` (panel, −15/+15, volver a contar, pequeño/grande, temporizador a mano, Ajustes guardado, sin "Día completado"). `extras.js`, `rest_end.js`, `biseries.js` y `swaps.js` aceptan la barra o el panel; `rest_end.js` hace pequeño el panel para tocar las series de abajo.
Revertir: `git revert` de este commit (no hay migración).

## 2026-12-22 - Programa y días diseñados en el cliente; ejercicios por tiempo con cronómetro en pantalla completa; descanso en grande
Pedido de Cristian: en el cliente el nombre del programa y de los días "se pierden" (algunos ni se ven completos), y los ejercicios de tiempo (plancha, saltar cuerda, escaleras) necesitan tiempo y no repeticiones ni peso, con un cronómetro que se vea desde lejos.
- **Programa y días (cliente):**
  - Mi plan: nueva cabecera del programa (`ProgramHero`): nombre grande, desde cuándo y la semana del ciclo, días/ejercicios/minutos por semana, y la semana para elegir el día con el número de cada día de entreno (01, 02…); en los días ya no va el nombre, así nunca queda cortado. "Tu semana" lista cada día con su número y su nombre completo y se puede tocar. La tarjeta "Sobre este plan" queda como "De tu coach" (nota, revisión y nivel; solo si hay algo).
  - Hoy y Mi plan: cada día lleva su cabecera (`components/portal/DayTitle.tsx`): banda negra con brillo rojo, el programa, "Hoy", el número del día grande, "Día 1 de 2 · Martes", el nombre completo (se parte en líneas si es largo) y sus datos.
- **Ejercicios por tiempo** (migración **0068**):
  - Base: `work_seconds` en `template_items` y `plan_items` (5 a 3600 s); `set_logs.seconds`. `log_set` acepta `p_seconds` (las llamadas de antes siguen sirviendo). `save_routine`, `assign_day`, `copy_plan_week` y `portal_boot` lo guardan, copian y envían. En `reps` se guarda el mismo tiempo como texto ("45 s") para que todo lo que muestra "3 × reps" se lea bien. Las series por tiempo van sin reps ni peso: no cuentan para récords, volumen ni sugerencias de subir peso.
  - Coach: en el editor de rutina y en el día de un cliente, cada ejercicio tiene "Se cuenta por: Repeticiones | Tiempo"; por tiempo, el campo es "Tiempo (s)" y el peso no aplica. En la lista de entrenamientos del cliente las series salen como "45 s".
  - Cliente (Hoy): el ejercicio muestra "Iniciar cronómetro" y cada serie con su tiempo, "Iniciar" y ✓ para marcarla a mano. El cronómetro (`components/portal/FocusTimer.tsx`) ocupa toda la pantalla: números enormes dentro de un anillo, nombre, imagen y serie; "Prepárate" 5 s con 3-2-1 sonoro, toque largo al arrancar, vibración al terminar. Hace solas las series que faltan con su descanso en medio (para dejar el celular en el suelo); cada serie terminada se guarda sola. Pausa, −10 s/+10 s, "Terminar" (guarda lo que aguantó), salir. Mantiene la pantalla encendida si el teléfono lo permite. Acostado (horizontal) se acomoda reloj a la izquierda y botones a la derecha. En una biserie hace una sola serie y sigue la biserie.
- **Descanso:** la barra es más grande (reloj de 30 px y botones más altos) y al tocarla se abre en pantalla completa con −15 s, +15 s y Saltar.
- Sin la 0068: todo se ve como antes; el cambio a tiempo en la ficha avisa que falta la actualización; las series por tiempo se guardan sin los segundos.
- Pruebas: `supabase/tests/rls_tiempo.sql` y `tests/e2e/tiempo.js` (en `all.sh`).
Revertir: `git revert` de este commit. En Supabase: `alter table template_items drop column work_seconds; alter table plan_items drop column work_seconds; alter table set_logs drop column seconds; drop function log_set(date, uuid, int, int, numeric, text, int);` y volver a crear `log_set` (0044), `save_routine`, `assign_day`, `copy_plan_week` y `portal_boot` (0067).

## 2026-12-19 - Celular: el vídeo viene al centro, el teclado devuelve la página y el menú no se sube encima del teclado
Pedido de Cristian: al tocar un vídeo había que moverse para centrarlo y al cerrarlo la página saltaba; con el teclado la página quedaba corrida al cerrarlo, y el menú de abajo (Hoy, Plan, Agenda…) se subía encima del teclado.
- **Vídeos y ventanas** (`components/ui/Overlay.tsx`, usado por `Modal` y `VideoModal`): causa encontrada: las ventanas se dibujaban dentro de la tarjeta donde se tocaba, y esas tarjetas tienen una animación de entrada; con eso la ventana quedaba pegada a la tarjeta y no a la pantalla. Ahora se dibujan directo en la página (portal a `<body>`), siempre centradas, sea el vídeo vertical u horizontal. Mientras están abiertas la página de atrás no se desplaza, y al cerrar queda donde estaba (el foco vuelve al botón sin mover la página). Sirve para todas las ventanas del cliente y del coach (vídeos, editar rutina, confirmaciones…).
- **Teclado** (`components/ui/KeyboardCare.tsx`, montado en `Providers`; solo en pantallas táctiles): al tocar un campo se recuerda dónde estaba la página; al cerrar el teclado vuelve ahí. Pasar de un campo a otro no cuenta como cerrar. Dentro de una ventana no se toca la página de atrás. Mientras se escribe, el menú de abajo se esconde (`html.kb-open .bottom-nav`).
- **De paso, error de hidratación en Hoy** (`DayHero`): el anillo "Tu día" contaba nutrición, hábitos y reporte con datos que el servidor no tiene y el celular sí (guardados), y salía "0/2" en el servidor y "0/4" en el celular (error #425 de React y un parpadeo). Ahora esas tareas se suman después de montar. El 18-dic lo atribuí a la hora UTC del servidor: no era eso.
- El tamaño del teclado y su barrita (flechas y chulito) los pone el sistema del celular: una página web no los puede cambiar ni esconder.
- Prueba: `tests/e2e/overlay_keyboard.js` (en `all.sh`): vídeo de técnica abierto desde abajo de la pantalla sale centrado y la página no se mueve al abrir, con la ventana abierta ni al cerrar; con el teclado el menú se esconde, pasar de campo no lo trae, y al cerrar la página vuelve a donde estaba; "Editar rutina" del coach igual. `hydration.js` sin errores.
Revertir: `git revert` de este commit.

## 2026-12-18 - Biseries en las rutinas (press plano + tríceps, alternados)
Pedido de Cristian: poder poner biseries en la rutina, fácil para el coach y que el cliente entienda cómo hacerla.
- **Base** (migración **0067**): columna `superset_next` en `template_items` (rutinas) y `plan_items` (planes): "este ejercicio va junto con el siguiente". Dos unidos son una biserie; si se une un tercero, triserie. `save_routine` la guarda (la del último siempre queda apagada), `assign_day` y `copy_plan_week` la copian al plan del cliente, y `portal_boot` la manda al primer dibujo de Hoy. De paso `portal_boot` ahora manda también la semana de cada día (`week`, `cycle_weeks`), que faltaba desde la 0056.
- **Coach:**
  - Editor de rutina: entre dos ejercicios hay un botón "Unir con el de abajo (biserie)". Al unirlos quedan en un marco con la etiqueta "Biserie" y la explicación; el descanso del primero queda en 0 (se pasa directo) y el del último se llama "Desc. ronda". "Separar" los suelta. Al mover o quitar un ejercicio se sueltan sus uniones para que no quede una biserie que no se armó.
  - Ficha del cliente, día del plan: el mismo botón une o separa ejercicios solo para ese cliente (la rutina del catálogo no cambia).
  - "Guardar este día como rutina" conserva las biseries. Las rutinas del catálogo muestran el grupo al desplegarlas.
- **Cliente:**
  - Hoy y Mi plan: los ejercicios de la biserie salen juntos en un marco negro fino con brillo rojo, con letras A y B y la frase "Haz 1 serie de A y B seguidas, sin pausa; descansa 2 min al terminar. 3 rondas."
  - Al guardar una serie de A se abre B sin descanso; al guardar la de B corre el descanso de la ronda ("Biserie · ronda lista") y se vuelve a abrir A. Si uno tiene más series, sigue solo con ese.
- Sin la 0067 la app funciona igual que antes (las lecturas reintentan sin la columna).
- Pruebas: `supabase/tests/rls_superset.sql` (guardar, copiar al asignar y al copiar semana, `portal_boot`, ni el cliente ni otro coach pueden cambiarla) y `tests/e2e/biseries.js` (editor, ficha, Hoy con la alternancia, Mi plan; en `all.sh`).
Revertir: `git revert` de este commit. En Supabase: `alter table template_items drop column superset_next; alter table plan_items drop column superset_next;` y volver a crear `save_routine` (0022), `assign_day` (0057), `copy_plan_week` (0056) y `portal_boot` (0042).

## 2026-12-18 - Cancelar o cambiar el plan de un cliente ya no "se guarda" sin guardarse
Reporte de Cristian: "No pagó: cancelar plan" → "Confirmar" mostraba "Plan actualizado", pero el aviso seguía en el panel y la ficha del cliente seguía con su plan y acceso a todo.
- **Causa encontrada:** asignar o quitar el plan escribía directo en la tabla `clients` desde el navegador y daba "Plan actualizado" con solo no recibir error. Si la base no guardaba la fila (por ejemplo, por sus reglas de acceso), no hay error y la pantalla celebraba igual. En la base de prueba sí se guarda, así que no pude ver el motivo exacto en la base real.
- **Arreglo** (migración **0066**, `set_client_plan`; `useSetPlan` en `lib/queries.ts`):
  - Ahora pasa por una función de la base que solo deja al coach de su espacio, activa o deja "pendiente" (todo bloqueado) y **confirma lo que quedó guardado o falla con un motivo**.
  - Sin la 0066 se escribe directo como antes, pero se revisa que de verdad quede una fila guardada; si no, sale "No pudimos guardar el plan" en vez del éxito falso.
  - Al cancelar, el mensaje dice "Plan cancelado: queda sin acceso hasta que le asignes otro".
  - Sirve igual para el panel (Planes mensuales) y para el selector de plan de la ficha.
- Pruebas:
  - `supabase/tests/rls_set_client_plan.sql`: el cliente y otro coach no pueden; un plan de otro espacio o un cliente inexistente fallan; al reactivar se reinicia la fecha del plan.
  - `tests/e2e/week_plan.js`: ahora confirma la cancelación de verdad y revisa que salga del panel, que no vuelva al recargar y que la ficha diga "Asignar plan". Antes la prueba nunca confirmaba. Probado con y sin la 0066.
Revertir: `git revert` de este commit. En Supabase: `drop function set_client_plan(uuid, uuid);`.

## 2026-12-18 - Celular: botones apretados (el "Aceptar" de las sugerencias y otros)
Pedido de Cristian: al revisar un entreno en el celular, el botón "Aceptar" de "Recomendado subir las repeticiones" se veía mal, con el texto corrido. Reproducido: el botón se encogía a 63 px (a 33 px en celulares de 360) porque tenía `flex:1` y podía bajar a cero.
- **Sugerencias** (`app/coach/coach.css`, `.wadv-edit`): ningún botón se encoge por debajo de su texto. En el celular, "Aceptar" y "Descartar" llenan la fila; si no caben al lado de la casilla, "Descartar" pasa abajo, a todo lo ancho.
- Con un escáner nuevo (`tests/e2e/cramped.js`, en `all.sh`) revisé las pantallas principales del coach y del cliente a 360 y 390 px. Arreglado:
  - **Agenda del cliente, "Tus próximas sesiones":** la hora salía en 4 renglones, "Calendario" se salía del botón y "Cancelar" se partía. Ahora la hora y el estado van arriba y los botones en su propio renglón (`.sess-acts`). El ícono de los botones pequeños va en la misma línea que el texto (`.mini-btn`).
  - **"Tu plan de hoy":** "Entrenamiento" se cortaba a 360 px. Ícono más pequeño, y sin ícono en los celulares más angostos.
  - **Pestañas del catálogo** (Ejercicios, Rutinas, Programas, Nutrición): no se encogen; si no caben, se deslizan de lado.
  - **"Entrenamientos anteriores · 1 sin revisar · Ver"** en la ficha: baja a dos renglones en vez de salirse.
- `tests/e2e/advice.js` revisa que ningún botón de la sugerencia quede más angosto que su texto a 390 y 360 px.
Revertir: `git revert` de este commit.

## 2026-12-16 - Hoy: "Tu plan de hoy" primero, con Entrenamiento y Nutrición en pestañas
Pedido de Cristian: que el cliente, al entrar, vea primero su entrenamiento y su nutrición (antes quedaban abajo, después de los avisos), en botones como en Mi plan, sin que se pierdan los avisos de Yeff.
- **Orden nuevo de Hoy** (`components/portal/HoyView.tsx`):
  1. Saludo (cabecera).
  2. Una línea "Tienes N avisos para ti · Ver" (solo si hay).
  3. **Tu plan de hoy.**
  4. "Para ti": la sesión de hoy o mañana, lo que Yeff te dejó, el resumen semanal, sus avisos, respuestas y cancelaciones, y los anuncios.
  5. Reporte, día completo, vídeo de la semana.
  6. Próxima sesión, objetivo, hábitos y progreso.
- **Tu plan de hoy** (`components/portal/TodayPlan.tsx`, estilos `.tdp-*` en `app/inicio/portal.css`):
  - Dos botones grandes, **Entrenamiento** y **Nutrición**, con su estado ("0 de 5 ejercicios", "1 de 5 comidas", "Completada", "Hoy descansas", "Yeff la está armando") y una barrita de avance. El elegido va oscuro con borde rojo fino.
  - Debajo, la misma rutina interactiva y la misma lista de comidas de siempre. Las dos quedan cargadas: al cambiar de pestaña no se pierde el ejercicio abierto, el descanso ni lo escrito.
  - Abre en Entrenamiento. Si el entreno ya está hecho o es día de descanso, abre en Nutrición.
  - Los chips de la cabecera, las notificaciones y los enlaces `#rutina` y `#nutricion` cambian a la pestaña que toca.
- **Avisos:** la línea de arriba cuenta lo que de verdad se muestra en "Para ti" y lleva ahí con un toque. "Para ti" no aparece si no hay avisos.
- En el celular, los 4 chips de la cabecera ("Tu día") quedan en una sola fila de 4 para que el plan se vea sin bajar.
- La tarjeta de comidas dice "Comidas de hoy" (antes repetía "Tu plan de hoy"). Ícono nuevo de plato (`food` en `components/ui/Icon.tsx`).
- Los estados y la pestaña inicial se deciden después de abrir: sin eso, React avisaba que el texto del servidor no coincidía y redibujaba la pantalla (lo detectó la prueba).
- La sección de avisos es `#para-ti` (`#avisos` ya era la fila de avisos de Yeff).
- Prueba nueva: `tests/e2e/today_plan.js` (en `all.sh`).
- Pruebas ajustadas:
  - `flows.js` y `offline2.js`: tocan la pestaña Nutrición antes de marcar una comida.
  - `plan_weeks.js`: compara con el catálogo de antes de editar, no con "3|10" fijo, que cambió con la 0064.
  - `ficha_design.js`: elige el día de descanso y el día con rutina según la base, que depende del día de hoy; fallaba los miércoles.
- Revisión completa (`all.sh`) pasada.
Revertir: `git revert` de este commit.

## 2026-12-10 - Borrar el plan de un cliente y eliminar ejercicios (en vez de archivar)
Pedido de Cristian.
- **Borrar plan** (`components/coach/TrainingTab.tsx`, `useDeletePlan` en `lib/queries.ts`):
  - En la cabecera del plan, en la ficha del cliente (Entrenamiento). Un toque muestra, en el mismo lugar, qué se borra (días y ejercicios, todas las semanas) y que el historial de entrenos no se pierde. "Sí, eliminar" lo borra y queda "todavía no tiene plan", listo para armar otro.
  - No necesita migración: el coach ya podía borrar `training_plans` y lo demás se va en cascada. `workout_logs` y `set_logs` se conservan, "sin día".
  - Los textos de "Plan vacío nuevo" y "Asignar programa" ahora aclaran que el plan anterior no se borra, solo pasa a "Planes anteriores".
- **Eliminar ejercicio** (migración **0065**: `exercise_usage` y `delete_exercise`; `components/coach/ExercisesView.tsx`):
  - "Eliminar ejercicio" reemplaza a "Archivar". Antes de confirmar dice en cuántas rutinas y en el plan de cuántos clientes está, porque se quita de ahí también. Lo borra de verdad.
  - El historial de series no se pierde: guarda el nombre del ejercicio.
  - Solo el coach de su espacio puede hacerlo.
- Control compartido `components/coach/DeleteConfirm.tsx` (botón discreto en rojo y confirmación en el mismo lugar, versión clara y oscura; estilos `.del-*` en `app/coach/coach.css`).
- Pruebas: `supabase/tests/rls_delete_exercise_plan.sql` (en `run_local.sh`) y `tests/e2e/delete_plan_exercise.js` (en `all.sh`).
Revertir: `git revert` de este commit. En Supabase: `drop function delete_exercise(uuid); drop function exercise_usage(uuid);`.

## 2026-11-23 - Landing: imagen propia al compartir el enlace
Pedido de Cristian: que el enlace de la landing no muestre la imagen de la app. Ahora la vista previa (WhatsApp, iMessage, Facebook, etc.) es `public/landing/og.jpg`: el titular "Entrena con plan. Mide cada serie. Mira cómo cambias." con el logo y la escena de Progreso del personaje. Va en `app/landing/page.tsx` (openGraph y twitter); la plantilla para regenerarla está en `tools/landing/og/`. El resto de la app sigue con su imagen de siempre.
Revertir: `git revert` de este commit.

## 2026-11-23 - Landing rehecha: portada impactante, los muñecos de los ejercicios, progreso y agenda con avisos
Pedido de Cristian: la landing es lo primero que ve quien llega desde el Instagram de Yeff; tiene que atrapar. Cambiar los muñequitos pequeños por los dibujos de los ejercicios (los "rudos"), mostrar el progreso con gráficas, el resumen y las agendas automáticas, y actualizar el celular si la app cambió.
- **Portada** (`components/landing/Landing.tsx`, `app/landing/landing.css`):
  - Titular grande en mayúsculas: "Entrena con plan. Mide cada serie. Mira cómo cambias.", con la última frase en rojo con brillo.
  - De fondo, el dibujo de la sentadilla con barra.
  - El llamado "Quiero entrenar con Yeff" (WhatsApp) queda en la primera pantalla del celular.
  - Al lado, el celular con Hoy (ya con "Mañana tienes sesión con Yeff" arriba), el aviso de la sesión cayendo y la gráfica real de "Semana a semana" (peso movido).
- **Desfile de ejercicios:** dos filas de dibujos de la app que corren en sentidos contrarios, con el título "Rutinas completas, a tu medida." (cambiado a pedido de Cristian; antes "Cada ejercicio, con su dibujo"). El texto menciona "más de 140 ejercicios" (hay 143 en `public/ex`).
- **Progreso ("Tu progreso no se adivina. Se ve."):**
  - Capturas reales de "Semana a semana" y del resumen semanal con el comentario de Yeff.
  - Récords, la curva de peso y medidas (se dibuja al llegar) y fotos de progreso ("Privadas: solo tú y Yeff las ven").
- **Agenda ("Tus sesiones con Yeff, sin olvidos"):** pantalla bloqueada donde van cayendo los avisos reales de la 0063 (día antes, esa mañana, 1 hora antes) y el evento en el calendario.
- **Ecosistema:** cada tarjeta lleva arriba la escena del personaje que hace eso (registro con cronómetro, reporte grabándose, progreso con la gráfica, resumen, agenda con la campana, rutina, nutrición, hábitos, material). Las hizo Cristian en ChatGPT (23-nov); recortadas en `public/landing/parts/*.webp`. En el celular, la escena va a la izquierda.
  - Nuevas: "Progreso semana a semana" y "Agenda con avisos".
  - El cierre lleva el dibujo de los burpees: "¿Empezamos hoy?".
- Paquetes (`lib/landing.ts`, PROPUESTA): "Progreso semana a semana, récords y resumen semanal" y "Llamadas con Yeff, con avisos y en tu calendario".
- **Celular interactivo actualizado:** capturas nuevas (`public/landing/shots/*`, `components/landing/screens.json`) con lo de esta semana.
  - Paradas nuevas: "Tu sesión, lo primero" en Hoy y "Semana a semana" en Progreso (27 paradas).
  - Recortes nuevos para la landing: `tendencias.webp` y `resumen_card.webp` (`tools/landing/capture.js`).
  - Arreglado: la parada del plan buscaba "Domingo · hoy" fijo y el ejercicio de Hoy buscaba "Sentadilla goblet" fijo.
- El pie aclara que pantallas, gráficas, récords y avisos usan datos de ejemplo.
- Con "reducir movimiento" no hay animaciones y todo se ve quieto.
- Prueba: `tests/e2e/landing.js` (portada, llamado en la primera pantalla, todas las imágenes cargan, sin muñequitos en el ecosistema).
Revertir: `git revert` de este commit.

## 2026-11-22 - Sesiones agendadas: recordatorios, lo primero del panel, calendario del celular y estándar en todas las rutinas
Pedido de Cristian (noche).
- **Recordatorios de sesión** (migración **0063**, `due_session_notices_cron`; `app/api/cron/reminders/route.ts`). Sin tareas programadas nuevas: van con los avisos que ya existen.
  - **Cliente:** el día anterior dos veces (con el aviso del mediodía, 12:30, y el de la noche, 8:00 p. m.): "Mañana tienes sesión con Yeff · A las 7:00 a. m.". El mismo día temprano (aviso de las 7:00 a. m.): "Hoy tienes sesión con Yeff". Y 1 hora antes (ya existía).
  - **Yeff:** al reservar un cliente (ya existía, 0060). Un resumen "Mañana: N sesiones agendadas" con nombres y horas (mediodía y noche) y "Hoy: N sesiones" (mañana). Y 1 hora antes (ya existía).
  - **Nuevo:** si Yeff agenda a un cliente, al cliente le llega "Yeff te agendó una sesión" (`/api/push/booking-client`, `booking_client_targets`).
  - Horas = PROPUESTA (las de los avisos que ya existen). Cada aviso sale una sola vez.
- **Panel de Yeff: "Sesiones agendadas" es lo primero** (`components/coach/SessionsSoonCard.tsx`, `lib/sessions.ts`, `app/coach/coach.css` bloque `.ss-*`): las sesiones de hoy y de mañana, cada una hasta que termina, con la hora grande, "En 40 min" o "En curso". Por sesión:
  - **Recordarle:** aviso al teléfono del cliente con día y hora (`/api/push/session-remind`, `session_remind_targets`, una vez al día; queda "Recordado").
  - **Escribirle** y **Calendario**.
  - Tocar el nombre abre la ficha. La notificación "Mañana: N sesiones" abre el panel en esta tarjeta.
- **Cliente: arriba de Hoy** (`SessionSoon` en `components/portal/HoySide.tsx`): "Mañana tienes sesión con Yeff · 07:00 · Seguimiento" (o "Hoy", "En 30 min", "Ahora") con Calendario y Ver, hasta que la sesión termina.
- **Agregar al calendario del celular** (`components/AddToCalendar.tsx`, `lib/ics.ts`, ruta nueva `/api/ics`):
  - **iPhone:** abre el archivo de calendario y el iPhone muestra "Agregar al calendario", con alarmas 1 día y 1 hora antes.
  - **Android:** abre Google Calendar con el evento escrito.
  - **Computador:** los dos.
  - Va en la confirmación de la primera llamada, la confirmación del calendario completo, "Tus próximas sesiones", la tarjeta de Hoy y el panel de Yeff.
  - La web no puede agregarlo sola: la persona toca "Guardar" en su calendario.
- **Estándar en lo que ya estaba armado** (migración **0064**, decisión de Cristian: "todo, sin excepción"): todos los ejercicios de las rutinas del catálogo y de los planes ACTIVOS de los clientes quedan en 3 × 15-20 con 2 min de descanso.
  - El peso no cambia. Los planes terminados (historial) no se tocan.
  - También cambian los ejercicios por tiempo o "por lado".
  - Copia de los valores viejos en `estandar_0064_backup`.
- Pruebas: `supabase/tests/rls_session_notices.sql` y `rls_estandar.sql` (en `run_local.sh`); `tests/e2e/sessions_soon.js` (en `all.sh`).
Revertir: `git revert` de este commit. En Supabase, lo que dicen las cabeceras de `0063_recordatorios_sesiones.sql` y `0064_estandar_en_rutinas.sql` (la 0064 trae el `update` para volver a los valores viejos).

## 2026-11-22 - Revisión completa antes de cambiar de chat; prueba de agenda estable de noche
- `tests/e2e/all.sh` (37 corridas, con red lenta): 36 OK a la primera. `agenda_fix.js` falló solo de noche: la semilla crea un horario 50 h después de "ahora", y a las 10 p. m. cae a la 01:00 del mismo día que la prueba revisa. La app estaba bien. La prueba ahora solo mira las horas que ella publica (08:00 a 09:00); vuelta a correr: 8 de 8 OK. Hoy y Progreso sin redibujar al abrir; sin errores de consola ni de red.
- Después llegó a `bloque-hoy` la revisión de otro chat (`05aed4e`: primera llamada, semana a semana, programa con duración); se puso encima y se volvieron a correr las pruebas que toca: `first_call`, `week_from_client`, `week_trends`, `agenda_fix` y Progreso sin redibujar: todo OK. Esa entrada estaba arriba del título del archivo; se movió debajo.
- 4 chequeos OK. Solo cambia la prueba, la app no.
Revertir: `git revert` de este commit.
## 2026-11-22 - Revisión de lo último: primera llamada rehecha, semana a semana y armar desde el cliente
Pedido de Cristian (chat nuevo): revisar lo del 22-nov, sobre todo "Armar desde el cliente" y "Progreso semana a semana", y rediseñar la primera llamada guiada ("todo grande", sin intención) y el error de "Ver el calendario completo" (quien entraba no podía volver).
- **Primera llamada guiada** (`components/portal/FirstCallPicker.tsx`, bloque `.fcp-*` en `app/inicio/portal.css`):
  - Cabecera oscura de la marca (brillo de tamaño fijo) con el personaje en su luz: "Conozcámonos, {nombre}", la duración de la llamada y una frase que cambia según el paso (buscar, elegir, confirmar, listo). Debajo, los 3 pasos a la vista: Elige la hora, Confírmala, Listo.
  - Cambio **"Horarios para ti" / "Calendario completo"** arriba. Se ve en las dos vistas: desde el calendario se vuelve a la lista con el mismo cambio. El calendario abre en la semana del día elegido (antes abría en la semana actual, que podía estar vacía). Desaparece cuando el cliente ya tiene una sesión.
  - Los días con horario en una fila compacta (como la semana del plan) y las horas de ese día agrupadas en Mañana, Tarde y Noche, más pequeñas que antes. Lo elegido: oscuro con borde rojo fino, no blanco. Si Yeff solo publicó seguimientos, lo dice.
  - Listo: tarjeta con día, hora, tipo y duración, "Ir a Hoy" y "Guardar en mi calendario".
  - `components/portal/AgendaClientView.tsx`: el cambio arriba del calendario completo y la semana inicial.
- **Semana a semana** (`components/WeekTrends.tsx`, `app/globals.css`, `lib/weektrends.ts`):
  - La línea del promedio quedaba más alta que la barra que le tocaba (se medía sobre todo el recuadro, con las cifras incluidas). Ahora barras, cifras y promedio se miden sobre la misma área.
  - El peso no se promedia (así lo decía la lista), pero la gráfica sí le dibujaba "prom.": quitado.
  - La cifra va encima de la barra, no encima del recuadro punteado de lo planeado.
  - En el celular, "+2 · más que la semana anterior" y el promedio se alinean a la izquierda (antes quedaban corridos a la derecha).
  - Si un cliente tuviera más de 1.000 entrenos, ahora se descartan los más viejos y no los de las semanas que se muestran.
- **Armar desde el cliente** (`components/coach/TrainingTab.tsx`): funciona bien (crear rutina desde un día, guardar el día como rutina, guardar la semana como programa). Corregido:
  - "Guardar la semana como programa" guardaba un programa de 1 semana si el plan repetía la misma semana, y al asignarlo la revisión del plan quedaba a los 7 días. Ahora Yeff elige la duración (4 semanas por defecto, como en el catálogo).
  - El título del modal se cortaba en el celular ("Guardar como programa").
  - "Guardar este día como rutina" decía "las series que tiene hoy"; ahora dice el día ("del miércoles de Camila").
- Borrado `tests/e2e/_tmp_ficha.js` (prueba temporal que quedó en el repo).
- Pruebas: `tests/e2e/first_call.js` (diseño nuevo, ir al calendario y volver, semana correcta), `tests/e2e/week_from_client.js` (duración del programa), `tests/e2e/week_trends.js`.
Revertir: `git revert` de este commit.
## 2026-11-22 - Tu plan: series y descanso en gris suave
Pedido de Cristian: debajo del nombre de cada ejercicio, "3 × 10 · 90 s desc. · 40 kg" va en gris suave, sin recuadros ni el primero en negro (menos ruido visual). Solo CSS: `.ex-chips` en `app/inicio/portal.css`.
Revertir: `git revert` de este commit.
## 2026-11-22 - Progreso: semana a semana (gráficas, comparación y promedio)
Pedido de Cristian: en el progreso del cliente, gráficas para comparar las semanas y ver el promedio de todo.
- Nueva tarjeta **"Semana a semana"** en Progreso, para el cliente (su Progreso) y para Yeff (ficha, pestaña Progreso). Usa los colores de Yeff (degradado oscuro con el brillo rojo de la esquina) y está pensada primero para el celular.
- Métricas: Entrenos (contra los planeados), Rutinas completas (logros), Esfuerzo, Peso movido, Récords (veces que superó el mejor peso de un ejercicio), Nutrición (días con todas las comidas), Reportes, cada hábito activo y Peso. Solo salen las que tienen algún dato.
- Gráfica de barras de las últimas 8 semanas del cliente (las mismas semanas del resumen: 7 días desde que empezó). Se ve en rojo la última semana completa, la semana en curso va rayada como "Ahora", y una línea marca el promedio.
- Arriba: el valor de la última semana completa, "+N · más que la semana anterior" o "menos", y el promedio por semana. Debajo: todas las métricas en una lista con la última semana, la diferencia con la anterior y el promedio. Tocar una fila cambia la gráfica.
- La comparación y el promedio usan solo semanas completas. El peso no se promedia: se muestra si subió o bajó.
- Sin migración: lee tablas que ya existen.
- Archivos: `lib/weektrends.ts` (nuevo), `components/WeekTrends.tsx` (nuevo), `components/portal/ProgressPanels.tsx`, `app/globals.css` (bloque `.wt-*`).
- Prueba: `tests/e2e/week_trends.js` (en `all.sh`).
Revertir: `git revert` de este commit.
## 2026-11-22 - Resúmenes por enviar (prioridad para Yeff)
Pedido de Cristian: cuando un cliente completa una semana, que a Yeff le salga como prioridad enviarle el resumen.
- **Panel del coach**: tarjeta "Resúmenes por enviar" (debajo de las solicitudes) con cada cliente que completó su semana y aún no tiene el resumen de esa semana enviado. "Revisar y enviar" abre su ficha en Resumen. Al enviarlo, sale de la lista.
- **Campana**: aviso prioritario "X completó su semana N: envíale el resumen" (o "N resúmenes de semana por enviar" si son varios).
- **Notificación**: en el aviso de la mañana (cron `kind=morning`), si hoy alguien completó su semana, a Yeff le llega un push "N resúmenes de semana por enviar" que abre el panel en esa tarjeta. Una vez por día.
- Migración `0062_resumenes_por_enviar.sql` (función `due_week_summary_cron`). Sin ella, la tarjeta y la campana funcionan (se calculan en la app); solo falta el push de la mañana.
- Archivos: `lib/weeksum.ts` (`usePendingWeekSums`), `components/coach/WeekSumsCard.tsx`, `components/coach/DashboardView.tsx`, `components/ActionsBar.tsx`, `app/api/cron/reminders/route.ts`.
- Pruebas: `supabase/tests/rls_weeksum_due.sql` (en `run_local.sh`), `tests/e2e/weeksum_pending.js` (en `all.sh`).
Revertir: `git revert` de este commit; en la base, `drop function public.due_week_summary_cron(text);`.
## 2026-11-22 - Armar desde el cliente y que quede guardado en el catálogo
Pedido de Cristian: que Yeff pueda trabajar de las dos formas, armando primero el catálogo o entrando a un cliente y armando desde cero, y que lo que arme desde el cliente quede guardado solo. El catálogo (Ejercicios, Rutinas, Programas) no cambia.
- **"+ Crear rutina nueva…"** en el selector de cada día de "Armar/Editar semana": abre el editor de rutinas de siempre; al guardar, la rutina queda en **Rutinas** y se asigna a ese día del cliente.
- **"Guardar este día como rutina"** en el día desplegado: guarda en Rutinas los ejercicios de ese día con las series, repeticiones y descansos que tiene ese cliente.
- **"Guardar la semana como programa"** en "Editar semana": guarda en **Programas** la semana (o las semanas distintas) del cliente, con las rutinas de cada día, para asignarla a otro con un toque. Avisa qué días no se pueden guardar (rutina eliminada del catálogo).
- Un plan nuevo sin días abre "Armar la semana" directamente.
- De paso: el editor de rutinas del catálogo ahora agrupa los ejercicios por músculo y usa lo sugerido de cada ejercicio (antes recibía solo el nombre y lo agrupaba todo como "Sin músculo").
- Archivos: `components/coach/TrainingTab.tsx`, `components/coach/RoutinesView.tsx` (`RoutineModal` exportado), `lib/queries.ts` (guardar rutina devuelve su id; `exerciseId` en los ejercicios del plan), `lib/fetchers.ts`, `app/coach/coach.css`.
- Prueba: `tests/e2e/week_from_client.js` (en `all.sh`).
Revertir: `git revert` de este commit.

## 2026-11-22 - Primera llamada guiada para clientes nuevos
Yeff: los clientes nuevos "se pierden" y no saben cómo agendar.
- **Al entrar a la app**, un cliente activo que nunca ha agendado (y al que Yeff aún no le armó rutina) va directo a la Agenda. Puede salir cuando quiera; en esa misma sesión no se le vuelve a llevar.
- **Agenda guiada** (`components/portal/FirstCallPicker.tsx`): el personaje dice en una frase qué hacer y cambia según el paso ("Toca la hora que te sirva…", "Ahora toca Confirmar mi llamada", "¡Listo!"). Los horarios de llamada inicial de las próximas 4 semanas en una lista grande por día ("Martes, 24 de noviembre" → "7:00 a. m.", "6:30 p. m."), sin calendario semanal ni filtros; si Yeff solo publicó seguimientos, salen esos. Barra fija con un botón grande "Confirmar mi llamada". Al terminar: la fecha, "Ir a Hoy" y "Guardar en mi calendario". "Ver el calendario completo" lleva a la agenda de siempre.
- **Sin horarios**: el cliente ve "Aún no hay horarios disponibles" y un botón para escribirle a Yeff. A Yeff le sale en su Agenda "Laura espera para agendar su llamada inicial" con "Publicar horarios" mientras no haya horarios de llamada inicial libres.
- Archivos: `FirstCallPicker.tsx` (nuevo), `AgendaClientView.tsx`, `LockedPanel.tsx` (`FirstCallRedirect`), `app/inicio/layout.tsx`, `components/coach/AgendaView.tsx`, `app/inicio/portal.css`, `app/coach/coach.css`.
- Pruebas: `tests/e2e/first_call.js` (en `all.sh`); `flows.js` ajustada (Andrés nunca agendó).
Revertir: `git revert` de este commit.

## 2026-11-22 - Cliente: nombres de ejercicio largos sin desordenar la fila
En "Tu plan" y en "Hoy", series, repeticiones, descanso y peso iban a la derecha del nombre; con un nombre largo se caían hacia abajo. Ahora van en una línea debajo del nombre (el nombre hasta 2 líneas). En "Tu plan", en etiquetas: 3 × 15-20 en negro, descanso ("2 min desc.") y peso.
Archivos: `components/portal/MiPlanView.tsx`, `components/portal/HoyView.tsx`, `app/inicio/portal.css`. Revertir: `git revert` de este commit.

## 2026-11-22 - Estándar de Yeff: 3 series de 15 a 20 repeticiones, 2 minutos de descanso
Pedido de Yeff vía Cristian.
- **Migración 0061**: todos los ejercicios del catálogo quedan con lo sugerido en 3 series y 15-20 repeticiones, y ese es el valor por defecto para los ejercicios nuevos. No toca rutinas ya armadas ni los planes de los clientes.
- Al armar una rutina, cada ejercicio nuevo arranca en 3 × 15-20 con 2 min (120 s) de descanso (antes 3 × 10 con 60 s). Al crear un ejercicio, el formulario ya trae 3 y 15-20. Todo se puede cambiar como siempre.
- Archivos: `supabase/migrations/0061_estandar_ejercicios.sql`, `components/coach/RoutineForm.tsx`, `components/coach/ExercisesView.tsx`.
Revertir: `git revert` de este commit y quitar los valores por defecto (cabecera de la 0061); los valores sugeridos anteriores no se guardan.

## 2026-11-22 - Semana del plan: el brillo ya no cambia según el día
Cristian: con un día de descanso el bloque se veía bien, pero al abrir un día con rutina "brillaba más". El brillo rojo estaba medido en porcentaje del bloque: con un día con rutina el bloque es más alto y el brillo crecía con él. Ahora tiene medidas fijas, las mismas que se ven con un día de descanso.
Archivo: `app/coach/coach.css`. Revertir: `git revert` de este commit.

## 2026-11-22 - Entrenamiento: el degradado de la marca en el plan y la semana
Cristian: "todo negro no es un color de Yeff". La cabecera del plan y el bloque de la semana usan ahora el mismo degradado de la cabecera del celular y de las tarjetas oscuras (brillo rojo en la esquina, un toque dorado y negro). Lo elegido sigue con borde rojo fino.
Archivo: `app/coach/coach.css` (bloque "cuarta vuelta"). Revertir: `git revert` de este commit.

## 2026-11-22 - Entrenamiento: vuelven los colores de antes; lo elegido con borde rojo
A Cristian no le gustó el vino tinto (muy brillante). Vuelven los colores de antes (negro con brillo rojo suave). Lo elegido (día, "Listo", pestaña de semana, día en "Editar semana") queda oscuro y se marca con un borde rojo fino y un brillo leve, sin blanco y sin otro color. Las celdas nuevas de series, reps, descanso y peso se quedan (a Cristian le gustaron), con el número del ejercicio en negro y el foco en rojo.
Archivos: `app/coach/coach.css` (bloque "tercera vuelta (corregida)"), `tests/e2e/ficha_design.js`.
Revertir: `git revert` de este commit.

## 2026-11-22 - Entrenamiento con detalle premium, "Editar semana" y YouTube dentro de la app
Cristian: le faltaba "un toque premium", lo elegido no debe ser blanco, el bloque se veía muy negro o rosado, y un enlace de YouTube lo sacaba de la app.
- **Colores**: cabecera del plan y bloque de la semana en vino tinto (degradado rojo oscuro a negro, borde vino y un brillo fino arriba) en vez de negro plano con rosado. **Lo elegido** (día, "Listo", pestaña de semana, número del ejercicio) en **rojo con negro degradado**, no blanco.
- **"Editar semana"** cuando la semana ya tiene rutinas; "Armar la semana" solo si está vacía.
- **Series, reps, descanso y peso**: celdas más finas con la etiqueta dentro y el número en tipografía fija (antes se veían grandes y sueltos); al editar, la celda se marca en vino.
- **YouTube dentro de la app**: el vídeo de catálogo de la rutina ya no abre YouTube afuera ("Abrir"); ahora "Ver" lo reproduce en la app. También se quitó "¿No carga? Ábrelo en YouTube" del reproductor (cliente y coach). El panel del coach no tenía los estilos del reproductor de YouTube (Material del coach lo usaba): ahora sí (`app/video-modal.css`).
- Archivos: `components/coach/TrainingTab.tsx`, `components/portal/VideoModal.tsx`, `app/video-modal.css` (nuevo), `app/coach/layout.tsx`, `app/coach/coach.css`. Pruebas: `ficha_design.js` (vídeo de YouTube en la app, "Editar semana"), `plan_weeks.js`.
Revertir: `git revert` de este commit.

## 2026-11-22 - Entrenamiento plegable en el celular, eliminar cliente en el menú del plan y vídeo que no cambiaba
Reporte de Cristian (sobre todo en el celular).
- **Vídeo viejo después de cambiarlo** (objetivo actual, y lo mismo podía pasar en el vídeo del día y en Material): la app guardaba 20 min el enlace de reproducción por "cliente" o "día", no por vídeo; al quitar uno y subir otro seguía abriendo el anterior. Ahora esas pistas llevan el id del vídeo (`&v=`), las que pueden cambiar se guardan solo 15 s y al cambiar el vídeo del objetivo se olvida la anterior (`components/ui/BunnyModal.tsx`, `ClientFicha.tsx`, `HoySide.tsx`, `HoyView.tsx`, `MiPlanView.tsx`, `lib/queries.ts`).
- **Entrenamiento** (`TrainingTab.tsx`): la semana como antes, 7 días en una fila (punto rojo = tiene rutina, el elegido en blanco); al tocar un día se despliega debajo con sus ejercicios y se pliega con la flecha o tocándolo otra vez. **"Armar la semana"** abre los 7 selectores (sigue funcionando igual: se guarda al elegir) y ahí están "+ Semanas distintas" y "Una rutina a varios días". Se quitaron los botones repetidos del día ("Asignar a varios días", "Dejar de descanso"). Día de descanso: muñeco y texto al lado, bien legible, y el botón "Ponerle rutina" debajo. Menos rosado: brillos rojos más suaves y acentos en blanco. Cifras del plan en una fila y ejercicios más compactos en el celular.
- **Eliminar cliente**: ya no es un botón al final de todas las pestañas; está en el menú del **plan** del cliente (arriba, "Plan ↓" → "Eliminar cliente").
- Pruebas: `ficha_design.js` (semana plegable, día desplegado, descanso, menú del plan), `plan_weeks.js` y `agenda_fix.js` ajustadas.
Revertir: `git revert` de este commit.

## 2026-11-22 - Ficha del cliente con diseño (Entrenamiento, Nutrición, Progreso), "Arma la semana" y avisos para Yeff
Pedido de Cristian mientras armaba el plan de un cliente.
- **Entrenamiento** (`components/coach/TrainingTab.tsx`):
  - Cabecera oscura con brillo rojo: nombre del plan y cifras (días de entreno, ejercicios y minutos por semana, semanas).
  - **"Arma la semana"**: los 7 días a la vista, cada uno con su selector de rutina; al elegir se asigna en el momento, sin salir ni abrir ventanas. Antes había que entrar a cada día y asignar en un modal. Poner "Descanso" pide confirmar (borra lo ajustado ese día).
  - Debajo, el día elegido con banda oscura y sus ejercicios para ajustar series, repeticiones, descanso y peso.
  - El personaje aparece donde ayuda: plan vacío (con planilla) y día de descanso (con su botella). "Asignar a varios días" reemplaza a "Cambiar rutina".
- **Nutrición**: cabecera oscura con las calorías y los macros en cifras; "Editar" y "Quitar" en su propia fila (antes se salían de la tarjeta en el celular); comidas en tarjetas numeradas e indicaciones aparte.
- **Progreso** (ficha): cabecera oscura con peso y cintura actuales y cuánto cambiaron desde la primera medición, número de mediciones y de fotos. El historial de mediciones en etiquetas legibles (antes se amontonaba). **Sin verde**: lo que quedaba verde (bajó en las medidas, la línea de "Brazo", la variable `--ok`) pasa a dorado o gris; también en el portal del cliente.
- **Avisos de Yeff**:
  - Franja oscura arriba del panel cuando el teléfono no tiene los avisos activos: "Activar avisos" (pide el permiso, registra el teléfono y manda una prueba). Si están bloqueados, los pasos exactos según el teléfono (Android: Chrome → Configuración de sitios → Notificaciones, y Ajustes → Apps → Chrome). En iPhone sin instalar, cómo instalarla. "Ahora no" la esconde hasta mañana. Una página web no puede abrir los ajustes del teléfono por sí sola: por eso los pasos.
  - **Nuevo: aviso a Yeff cuando un cliente reserva una sesión y cuando la cancela** (migración **0060**, `booking_coach_targets`; ruta `/api/push/booking-coach`). Ya le llegaban: mensajes, solicitudes de acceso y de funciones, y entrenamientos terminados.
- Archivos: `components/coach/TrainingTab.tsx`, `NutritionTab.tsx`, `CoachPushBanner.tsx` (nuevo), `components/portal/ProgressPanels.tsx`, `app/coach/layout.tsx` (franja y CSS del personaje), `lib/queries.ts`, `app/api/push/booking-coach/route.ts` (nuevo), `app/coach/coach.css`, `app/inicio/portal.css`.
- Pruebas: `tests/e2e/ficha_design.js` (en `all.sh`), `tests/e2e/push_coach.js` (con claves VAPID de prueba, fuera de `all.sh`), `supabase/tests/rls_booking_push.sql`; `plan_weeks.js` ajustada a "Arma la semana".
Revertir: `git revert` de este commit y en Supabase lo que dice la cabecera de `0060_avisos_reservas_coach.sql`.

## 2026-11-22 - Agenda: "Próximas sesiones" como botón y panel oscuro
Cristian: que la lista no vaya encima de la agenda. Ahora es un botón oscuro con brillo rojo junto a "Agendar cliente" y "Publicar disponibilidad", con el número de sesiones y la siguiente ("Martes 24 de noviembre 10:00 · Camila"). Al tocarlo se abre un panel oscuro (a la derecha en computador, desde abajo en el celular) con todas las sesiones por día, buscador desde 7 sesiones, enlace a la ficha y la × para cancelar (la confirmación sale encima y el panel sigue abierto). En el celular el botón ocupa todo el ancho y debajo van las otras dos acciones.
Archivos: `components/coach/AgendaView.tsx`, `app/coach/coach.css` (bloque "Próximas sesiones"), `tests/e2e/agenda_fix.js`.
Revertir: `git revert` de este commit (vuelve la tarjeta encima de la agenda).

## 2026-11-22 - Agenda: sesiones pendientes, publicar sin fallas y eliminar clientes
Reporte de Cristian y Yeff.
- **En el celular no se veían las sesiones reservadas.** La semana del celular muestra un día a la vez (el de hoy) y la semana va de lunes a domingo: un domingo, las reservas del martes estaban en la "semana siguiente". Nuevo bloque **"Sesiones pendientes"** arriba de la agenda (celular y computador): todas las reservas que vienen, de cualquier semana, por día ("Hoy", "Mañana", "Martes 24 de noviembre"), con hora, cliente (lleva a su ficha), tipo y botón para cancelar. Con muchas, muestra 8 y "Ver las N", y un buscador por nombre. Además, en las pestañas de los días, los que tienen reservas llevan el número en rojo.
- **"Disponibilidad publicada" sin publicar nada.** Causa: los horarios se guardaban con "si ya existe esa hora, ignóralo", y un horario quitado sigue guardado (como cancelado), así que volver a publicar esa hora no hacía nada y aun así decía "publicada". Ahora (0059, `publish_slots`) un horario quitado se vuelve a abrir, se crean los nuevos, se salta lo que choca con un horario que ya tienes (reservado o libre, también si se monta encima) y el aviso dice la verdad: "2 horarios publicados · 1 no, porque ya tenías un horario a esa hora" o "No se publicó nada: ya tienes horarios a esas horas (08:00, 08:30)". Después de publicar, la agenda salta a ese día.
- **Eliminar cliente** (abajo en su ficha): pide escribir ELIMINAR; borra su cuenta y todo lo suyo (entrenos, reportes, mensajes, medidas, hábitos, reservas, fotos de progreso) y sus vídeos van a la basura de Bunny. No se puede deshacer.
- Corregido de paso: "sesiónes" en el resumen de la agenda.
- Archivos: `components/coach/AgendaView.tsx`, `components/coach/ClientFicha.tsx`, `lib/queries.ts`, `lib/live.ts`, `app/api/clients/delete/route.ts` (nuevo), `app/coach/coach.css`. Base: **migración 0059** (`publish_slots`, `delete_client`, permiso del coach para borrar fotos de su espacio). Sin la 0059, publicar funciona como antes y eliminar avisa que falta la migración.
- Pruebas: `supabase/tests/rls_publish_delete.sql` y `tests/e2e/agenda_fix.js` (en `all.sh`).
Revertir: `git revert` de este commit y en Supabase lo que dice la cabecera de `0059_agenda_y_borrar_cliente.sql`.

## 2026-11-22 - Landing nueva: la app por dentro con un celular interactivo
Pedido de Cristian: el enlace de Instagram de Yeff. Reemplaza la landing estática del 25-oct (`public/landing/index.html`, con pantallas dibujadas a mano y marca vieja).
- **Dónde**: `/landing`, ahora como página de la app (`app/landing/page.tsx`, `components/landing/`). Sin sesión y sin pedir instalar (excluida del `middleware` y ahora también de `InstallGate`). No enlaza a la app ni al login.
- **Celular interactivo**: pantallas **reales** del portal del cliente (Hoy, un ejercicio con series anotadas, resumen semanal, mensajes, plan, nutrición, agenda, progreso y material) de una clienta de demostración con 12 semanas (Valentina Ríos, datos ficticios; la página lo dice). Puntos rojos sobre cada parte: al tocarlos se resalta la tarjeta y el personaje de Yeff explica para qué sirve, con una pose distinta en cada pantalla. Barra de abajo como la de la app para cambiar de pantalla, "Verlo en la app" para entrar (resumen, ejercicio, mensajes), Anterior / Siguiente y recorrido automático de 25 paradas (arranca solo al ver el celular; cualquier toque lo pausa; no arranca con "reducir movimiento").
- **Resto de la página**: portada con el personaje saludando, "Un ecosistema completo" (9 tarjetas que abren esa parte en el celular), "Cómo empiezas" (4 pasos), **Paquetes** Esencial y Completo **sin precio** ("Preguntar precio" abre WhatsApp con el paquete escrito) y cierre. Negro con brillo rojo; la sección del celular en claro como la app.
- **WhatsApp**: variable `NEXT_PUBLIC_YEFF_WHATSAPP` (falta el número). Paquetes: PROPUESTA en `lib/landing.ts`.
- **Capturas reproducibles**: `tools/landing/demo.sql` (datos de demostración) y `tools/landing/capture.sh` / `capture.js` (pantallas + posición de cada tarjeta en `components/landing/screens.json`).
- El CSS del personaje pasó de `app/inicio/portal.css` a `app/guide.css` (mismo contenido) para usarlo en la landing; el portal lo importa igual.
- Prueba: `tests/e2e/landing.js` (en `all.sh`): sin sesión, sin desbordes, capturas cargan, puntos, navegación, tarjetas del ecosistema, todos los contactos a WhatsApp, sin precios; también pasó con el build que exige instalar la app.
Revertir: `git revert` de este commit (vuelve la landing estática anterior y la regla de `next.config.mjs`). Sin SQL.

## 2026-11-22 - Solicitudes de clientes, prioritarias en el panel de Yeff
Yeff dijo que no le llegaban las solicitudes de acceso. La app sí las anotaba, pero solo avisaba con una notificación al teléfono, que puede no llegar (avisos sin activar, o activados en el otro sitio: Vercel y Netlify tienen claves distintas). Cristian pidió que salgan también en el panel y como prioritarias.
- **Panel (celular y computador)**: tarjeta **"Solicitudes de clientes"** arriba de todo (antes de "Revisar"), con borde y brillo rojo. Muestra a cada cliente nuevo que espera plan (con "Pidió acceso hace X" si tocó el botón, o "Cuenta creada hace X" si aún no lo toca) con "Activar plan", y lo que piden los clientes activos ("Pidió el plan de nutrición") con "Cambiar plan" y "Listo". Si no hay nada, no aparece.
- **Campana**: la solicitud sale primero, en rojo con punto (con una sola, con el nombre del cliente). Reemplaza al aviso "N clientes esperando plan".
- **Nuevo: pedir una función del plan**. Antes, un cliente activo con algo bloqueado (p. ej. Nutrición en el plan Esencial) solo tenía "Hablar con tu coach" (abría Mensajes). Ahora tiene **"Pedírselo a Yeff"** (un toque: le sale en el panel y le llega notificación) y debajo "o escríbele". Se cierra sola cuando Yeff le cambia a un plan que la incluye, o con "Listo".
- En vivo: el panel se actualiza al momento cuando un cliente se registra, pide acceso o pide algo (con la conexión en vivo; si no, en menos de 1 min o al volver a la app).
- Las notificaciones de solicitud ahora abren el panel en esa tarjeta (antes, la lista de clientes).
- Base de datos: **migración 0058** (tabla `feature_requests`, funciones `request_feature` y `resolve_feature_request`, cierre automático al cambiar de plan, `clients` y `feature_requests` en tiempo real). Sin la 0058, la tarjeta y la campana sí muestran a los clientes nuevos; el botón "Pedírselo a Yeff" responde "se activa en unos días".
- Archivos: `components/coach/RequestsCard.tsx` y `lib/requests.ts` (nuevos), `app/api/access/feature/route.ts` (nuevo), `components/coach/DashboardView.tsx`, `components/ActionsBar.tsx`, `lib/live.ts`, `components/portal/LockedPanel.tsx`, `components/FeatureGate.tsx`, `lib/features.ts`, `app/api/access/request/route.ts`, `app/coach/coach.css`, `app/inicio/portal.css`.
- Pruebas: `supabase/tests/rls_requests.sql` (avisa una vez cada 12 h; el cliente no inserta ni cierra ni ve las de otros; otro coach no las ve ni las cierra; un pendiente no puede pedir funciones; se cierra sola al cambiar el plan), `tests/e2e/requests.js` (en `all.sh`).
Revertir: `git revert` de este commit y en Supabase lo que dice la cabecera de `0058_solicitudes.sql`.

## 2026-11-21 - Rutinas y ejercicios: vídeo de YouTube o subido desde el celular
Pedido de Cristian: en rutinas y en ejercicios, Yeff elige **"Enlace de YouTube"** o **"Subir desde el celular"** (graba o elige de la galería, hasta 15 min, con el mismo recorte que los demás vídeos). Es uno u otro. El vídeo se sube en segundo plano al tocar Guardar (como en Material); mientras sube queda el vídeo anterior.
- **Rutinas**: la tarjeta muestra la portada difuminada del vídeo subido. Al asignar la rutina, el vídeo pasa al día del cliente. **Si Yeff cambia o quita el vídeo (o el enlace de YouTube) de una rutina, el cambio llega también a los planes activos que ya la tienen**, salvo los días donde grabó un vídeo personal para ese cliente. Al quitar un vídeo personal vuelve el de la rutina.
- **Ejercicios**: el cliente lo ve con "Ver técnica" en Hoy y en Mi plan, con el reproductor de Yeffitness (no YouTube).
- Ficha del cliente: el vídeo subido de la rutina sale como "Vídeo de catálogo" (con "Ver"), no como personal.
- Cliente: la etiqueta del vídeo de la rutina dice "Vídeo de Yeff" (antes "Grabado para ti", que ya no sería cierto cuando es el de catálogo).
- Arreglo de paso: con una ventana encima de otra (ver el vídeo dentro de "Editar rutina"), Escape cerraba las dos y se perdía lo editado; ahora cierra solo la de arriba (`components/ui/Modal.tsx`).
- Base de datos: **migración 0057** (`routine_templates.video_id/video_poster`; los ejercicios usan `video_provider='bunny'` que ya existía; solo se aceptan vídeos subidos por el coach de ese espacio; `assign_day`, `set_day_video` y `_video_in_use` actualizadas). **Correr la 0057 antes de subir vídeos**: sin ella la subida de rutinas falla al terminar y, peor, el vídeo de un ejercicio sí se guarda pero la limpieza automática lo borraría de Bunny a las 3 h. El enlace de YouTube funciona igual con o sin ella.
- Archivos: `components/coach/CatalogVideoField.tsx` (nuevo), `RoutinesView.tsx`, `RoutineCard.tsx`, `ExercisesView.tsx`, `TrainingTab.tsx`, `lib/queries.ts`, `lib/fetchers.ts`, `lib/video-poster.ts`, `app/api/video/play/route.ts` (`?exvideo=` y `?routine=`), `components/portal/HoyView.tsx`, `MiPlanView.tsx`, `RoutineVideo.tsx`, `app/coach/coach.css`.
- Pruebas: `supabase/tests/rls_catvideo.sql` (vídeo ajeno, de cliente o de otro espacio rechazado; el cliente y otro coach no pueden cambiarlo; llega al plan sin pisar el personal), `tests/e2e/cat_video.js` (Bunny simulado; en `all.sh`).
Revertir: `git revert` de este commit y en Supabase lo que dice la cabecera de `0057_video_catalogo.sql`.

## 2026-11-16 - Cabecera del coach en iPhone: un poco más abajo
Pegada a la hora, el logo quedaba dentro del difuminado automático de iOS y se veía borroso. Ahora empieza 10 pt por debajo de la zona de la hora (antes de esta mañana eran 14; en la versión de hace un rato, 4 pt dentro). Android sin cambios (12 px). El fondo negro detrás de la hora se mantiene. Solo `app/coach/coach.css` (`.m-top`).
Revertir: `git revert` de este commit.

## 2026-11-16 - Cabecera oscura del coach en iPhone: más arriba y sin degradado blanco
En iPhone el logo quedaba muy abajo y sobre la cabecera se veía un degradado blanco. La cabecera ahora empieza 4 pt dentro de la zona de la hora (en Android, 12 px desde arriba) y el fondo del documento es negro en el celular del coach, así lo que iOS pinta detrás de la hora (y al estirar la página) ya no es blanco; el contenido sigue sobre el gris claro (`.shell`). Solo `app/coach/coach.css`.
Revertir: `git revert` de este commit.

## 2026-11-16 - Panel del coach con la estética oscura del portal del cliente
A Yeff le gustó el Hoy oscuro del cliente; Cristian pidió llevarlo al panel del coach, con delicadeza.
- **Celular**: la cabecera (logo, menú y búsqueda) es una banda negra con brillo rojo y esquinas redondeadas abajo. El menú va en píldoras oscuras y **la sección elegida en blanco** (antes era al revés). Búsqueda y botones de mensajes y avisos en oscuro. Logo claro sobre negro.
- **Celular y computador**: los rótulos de las tarjetas ("Necesitan tu atención", "Mensajes", "Agenda"...) en píldora negra con brillo rojo, como en el portal del cliente; la primera cifra del inicio ("Clientes activos") en negro también en computador.
Archivos: `app/coach/layout.tsx` (envoltura `.m-top`; en computador no cambia nada porque es `display: contents`), `app/coach/coach.css` (bloque "16-nov").
Revertir: `git revert` de este commit.

## 2026-11-16 - Android: la pestaña de Chrome ya no queda usable después de instalar; aviso del acceso directo
Cristian probó en Android: (1) después de instalar, la app se podía seguir usando en Chrome; (2) el icono quedó con el logo de Chrome encima.
- (1) `components/InstallGate.tsx`: al terminar de instalar ("appinstalled"), la pestaña del navegador ya no deja pasar: muestra "Abre la app desde su icono" y lo recuerda en el teléfono (también al volver a abrir Chrome). Si Chrome vuelve a ofrecer instalar (la borraron), vuelve a guiar la instalación. Computador sin cambios.
- (2) El logo de Chrome encima sale cuando Android crea un **acceso directo** en vez de instalar la app ("Añadir a pantalla de inicio" → "Crear acceso directo"). El manifiesto cumple todo para instalarse como app (comprobado: Chrome no reporta errores de instalación). La guía ahora dice "Instalar app" y avisa que no se elija "Crear acceso directo". Para quitarlo en un teléfono que ya lo tiene: borrar ese icono e instalar con "Instalar app".
- Prueba: `tests/e2e/install_gate.js` (necesita el build con `NEXT_PUBLIC_REQUIRE_INSTALL=1`; no está en `all.sh`).
Revertir: `git revert` de este commit.

## 2026-11-16 - Rutinas: sin las etiquetas de músculos
Cristian no las quiere (agrandaban cada rutina). Se quitan de `RoutineCard.tsx` y `coach.css`; queda el cuadro de vídeo de la rutina, nombre y datos.
Revertir: `git revert` de este commit.

## 2026-11-15 - Rutinas y programas con más presencia
Cristian: la lista se veía "muy planita". Vuelve el cuadro de vídeo a la izquierda, pero ahora del **vídeo de la rutina** (no de los ejercicios): con vídeo, la miniatura de YouTube con el botón rojo; sin vídeo, un cuadro punteado "+ Vídeo" que abre la edición para ponérselo. Debajo del nombre, los músculos que trabaja (en rojo suave). Programas: cuadro negro con brillo rojo con las semanas ("4 SEMANAS") y una tira L M M J V S D con los días que entrena. Archivos: `RoutineCard.tsx`, `ProgramsView.tsx`, `lib/queries.ts` (la rutina trae imagen y músculo de cada ejercicio), `coach.css` (`.cat-vid`, `.cat-play`, `.cat-muscles`, `.cat-weeks`, `.cat-strip`).
Revertir: `git revert` de este commit.

## 2026-11-15 - Marca Yeffitness, "Yeff" en todo lo que ve el cliente y login nuevo
Cristian: el nombre oficial es **Yeffitness** (Y mayúscula, el resto en minúscula, doble s) y el coach se escribe **Yeff** (con Y) en todo lo que se ve.
- **Logo**: `public/brand/logo.svg` y `logo-claro.svg` con la palabra "Yeffitness" (trazada con Instrument Sans 700, misma fuente de títulos) y el emblema y "TRAINING" de siempre. Emblema suelto en `public/brand/emblema.webp` (para el login). Imágenes para compartir `public/og.png` y `og-test.png` rehechas con la marca nueva.
- **Textos**: "YEFFITNES"/"YEFFITNES TRAINING" pasa a "Yeffitness" (título, nombre de la app instalada, manifest, avisos push, calendario .ics, instrucciones de instalar). "Jeff" pasa a "Yeff" en todo lo que ve el cliente: pantallas, avisos (push y en la app), mensajes de error y ayudas. Los comentarios del código siguen diciendo Jeff (no se ven). El nombre del perfil del coach es un dato de la base (ver abajo).
- **Login nuevo** (`app/login/page.tsx`): fondo oscuro con brillo rojo suave, emblema, "Yeffitness", "Portal privado de clientes"; en computador, a la izquierda qué hay adentro. Formulario con pestañas Entrar / Crear cuenta, etiquetas, "Mostrar" contraseña y errores en recuadro. La lógica de entrar y registrarse no cambia.
- Pruebas: `tests/e2e/login_brand.js` (nueva, en `all.sh`); textos actualizados en `away.js`, `flows.js`, `tip_noweight.js`.
Falta en datos (no es código): el nombre del perfil del coach ("Jeff González") y la variable `NEXT_PUBLIC_APP_NAME` de Vercel ("YEFFITNES Test" → "Yeffitness Test").
Revertir: `git revert` de este commit.

## 2026-11-15 - Catálogo compacto, programas por semanas, series por cliente y editor de rutina ordenado (0056)
Pedido de Cristian después de la demo con Jeff.
- **Rutinas y programas compactos**: cada uno es una fila que se despliega; adentro salen los ejercicios (o las semanas) y Editar / Eliminar. En computador van en dos columnas. La etiqueta "Vídeo" sale solo si la rutina tiene su propio vídeo (antes la miniatura se encendía si algún ejercicio tenía vídeo, por eso unas salían con carátula y otras no). Archivos: `RoutineCard.tsx`, `RoutinesView.tsx`, `ProgramsView.tsx`, `coach.css` (`.cat-*`).
- **Error al editar un programa con una rutina eliminada**: el selector del día quedaba pegado a la rutina eliminada (no estaba entre las opciones), así que elegir "Descanso" no hacía nada y al guardar volvía. Ahora la muestra como "(eliminada)", la tarjeta avisa "tiene una rutina eliminada" y no deja guardar hasta cambiarla.
- **Programas por semanas (migración 0056)**: al crear o editar un programa de varias semanas se elige "La misma semana" (se repite) o "Distinta cada semana"; con la segunda, todas las semanas empiezan como copia de la semana 1 y se cambia solo lo que haga falta (pestañas Semana 1, 2... y "Copiar la semana anterior aquí"). Al asignarlo, el plan del cliente guarda todas las semanas y cada día muestra la de la semana que corre; al terminar la última vuelve a la 1. En la ficha (Entrenamiento) hay pestañas por semana, "+ Semana N (copia de la anterior)" y "Quitar semana N"; el cliente ve "Semana del plan: X de N" en Plan. Base de datos: `plan_days.week`, `program_days.week`, `training_plans.cycle_weeks`, `plan_week()`, `set_plan_weeks()`, `copy_plan_week()`; `assign_day`, `save_program`, `apply_program`, `portal_boot` y el recordatorio de la mañana usan la semana. Lo que ya existe queda en la semana 1: nada cambia para los planes actuales.
- **Ficha · Entrenamiento**: cada ejercicio del plan de un cliente se ajusta ahí mismo: series, repeticiones, descanso y peso (antes solo el peso). Es solo para ese cliente; el catálogo no cambia. Sin plan, la ficha ofrece dos caminos claros: "Usar un programa" o "Armar día por día". Botones y textos más claros ("Cambiar rutina", "Dejar de descanso", "Plan vacío nuevo").
- **Editor de rutina**: cada ejercicio en su bloque con el ejercicio arriba y Series / Reps / Desc. (s) con su nombre debajo, más flechas para ordenar y quitar. En el celular ya no se amontona.
- Pruebas: `tests/e2e/plan_weeks.js` (nueva, en `all.sh`), `catalog_del.js` y `extras.js` actualizadas; ataque `supabase/tests/rls_weeks.sql` (en `run_local.sh`).
**Hay que correr `0056_semanas.sql` en Supabase** (antes de usar semanas distintas; sin ella la app sigue funcionando como antes, pero guardar un programa con semanas distintas falla).
Revertir: `git revert` de este commit; la base, con las instrucciones al principio de `0056_semanas.sql` (solo si ningún plan usa semanas > 1).

## 2026-11-15 - Botones de rutinas y programas más pequeños; cuatro rutinas base (0055)
- Editar y Eliminar en rutinas y programas: más pequeños y discretos (Cristian: "innecesariamente grandes"). Solo `app/coach/coach.css` (`.cat-*`).
- **Migración 0055** (`supabase/migrations/0055_rutinas_base.sql`): crea 4 rutinas en el catálogo de Jeff con ejercicios que ya existen (los precargados con imagen): **Pecho y tríceps** (6 ejercicios), **Espalda y bíceps** (6), **Pierna completa** (7) y **Funcional** (7: burpees, swing con kettlebell, thruster, saltos al cajón, escaladores, giros rusos, saltos de tijera). Series, repeticiones y descansos son un punto de partida general (PROPUESTA): Jeff los edita o elimina. Se puede correr más de una vez (no duplica si ya hay una activa con ese nombre) y salta un ejercicio que no encuentre.
Revertir: la parte visual con `git revert`; las rutinas con `update routine_templates set active = false where name in ('Pecho y tríceps', 'Espalda y bíceps', 'Pierna completa', 'Funcional');`.

## 2026-11-15 - Tipografías guardadas en el repo (el build de Vercel fallaba en next/font)
El build de Vercel de "Editar y Eliminar" falló con `An error occurred in next/font` / `Cannot read properties of null (reading '1')` en el cargador de Google Fonts: Google respondió una dirección de fuente que `next/font/google` no entiende. No era del código (en local compilaba). Para no depender de Google al compilar, las tres fuentes (Instrument Sans 500/600/700, Manrope variable, IBM Plex Mono 400/500, subconjunto latín) quedan en `app/fonts/` (sacadas de los paquetes @fontsource, licencia OFL incluida) y `app/layout.tsx` usa `next/font/local` con las mismas variables CSS. Se ve igual (comprobado con capturas: mismas familias y pesos cargados).
Revertir: `git revert` de este commit (vuelve a `next/font/google`).

## 2026-11-15 - Rutinas y programas: Editar y Eliminar a la vista (pedido de Jeff en la demo)
Antes, en el celular el botón "Editar" de las rutinas estaba oculto (solo se abría la tarjeta) y "Archivar" solo aparecía al fondo de la ventana de edición, así que Jeff no encontraba cómo editar ni borrar. Ahora cada rutina y cada programa tiene **Editar** y **Eliminar** a la vista, en celular y computador. Eliminar pide confirmación y explica que los clientes que ya la tienen no pierden su plan.
Eliminar = archivar (`active = false`), como antes: sale del catálogo y no se puede asignar más; el plan de los clientes no cambia porque al asignar la rutina se copia. Se recupera con `update routine_templates set active = true where name = '...'` (o `program_templates`).
Archivos: `components/coach/CatalogActions.tsx` (nuevo), `RoutineCard.tsx`, `RoutinesView.tsx`, `ProgramsView.tsx`, `lib/queries.ts` y `lib/extras.ts` (textos de aviso), `app/coach/coach.css` (`.cat-*`). Prueba: `tests/e2e/catalog_del.js` (en `all.sh`).
Revertir: `git revert` de este commit.

## 2026-11-15 - PUBLICACIÓN A PRODUCCIÓN: `bloque-hoy` a `main` (Netlify)
Cristian dijo "fusiona" con las migraciones 0038 a 0054 corridas (confirmó 0050-0054 con la consulta de solo lectura). Entra todo lo hecho del 29-oct al 15-nov. Antes: 4 chequeos y `tests/e2e/all.sh` (todo OK tras arreglar la semilla de pruebas, abajo).
Prueba de punta a punta, semilla: `tests/e2e/seed.sql` escogía el entreno de "hace 3 días" con `order by weekday`; los domingos tomaba el día de mañana (lunes), que no tiene el ejercicio de 10 repeticiones, y `advice.js` y `extras.js` fallaban. Ahora escoge el día que tiene ese ejercicio. Solo pruebas, la app no cambia.
Revertir la publicación: en `main`, `git revert -m 1 <commit de fusión>` (Netlify vuelve a publicar lo anterior). La semilla: `git revert` de este commit.

## 2026-11-15 - Comprobación de vídeo: el 401 apunta primero al saldo
`/api/video/health`: con 401 ahora dice que revisen primero el saldo de Bunny (sin saldo, Bunny responde 401, no 403). Notas en `docs/PASO_A_PRODUCCION.md` §4 y `docs/HANDOFF.md`.
Revertir: `git revert` de este commit (solo cambia un texto y la documentación).

## 2026-11-15 - Menú inferior del portal más bajo en iPhone
En iPhone, la franja de la rayita de inicio (~34 pt) quedaba entera debajo de los iconos del menú inferior y lo hacía ocupar mucho. Ahora se quitan 16 pt de esa franja: los iconos son del mismo tamaño y bajan, y quedan ~18 pt de margen para no tocar la rayita y salir de la app sin querer. Barra de 89 a 73 pt de alto en un iPhone (simulado). En Android con botones el margen es 8 px (antes 10). El relleno bajo la barra (al estirar la página) ahora es oscuro como la barra, y la barra del descanso y el espacio al final de la página se ajustan al nuevo alto.
Archivo: `app/inicio/portal.css` (bloque "Barra inferior" y `.rest-bar`). Solo el portal del cliente; el de Jeff no cambia.
Revertir: `git revert` de este commit (vuelve a `padding-bottom:max(10px, env(safe-area-inset-bottom))`).

## 2026-11-15 - Vídeos: clave de Bunny sin espacios y comprobación más clara
La comprobación /api/video/health seguía dando 401 después de cambiar la clave en Vercel. Cambios:
- `lib/bunny.ts`: la clave y el número de biblioteca se usan sin espacios ni saltos de línea al principio o al final (`trim`). Una clave pegada con un salto de línea al final da 401 aunque sea la correcta.
- `/api/video/health` ahora muestra también `clave_termina_en` (últimos 4 caracteres, para compararla con Bunny sin mostrarla entera), `clave_largo`, `clave_tenia_espacios`, `entorno` (production/preview) y `version` (commit publicado), y responde con UTF-8 para que las tildes se vean bien.
Sigue sin permitir enviar el reporte sin vídeo (Cristian lo pidió así).
Revertir: `git revert` de este commit (vuelve a usar las variables tal cual y a la comprobación anterior).

## 2026-11-15 - Diagnóstico de vídeos: "El servicio de vídeo no responde"
Cristian no pudo enviar un reporte ("El servicio de vídeo no responde"). Ese mensaje sale cuando Bunny rechaza crear el vídeo. El código de vídeos no cambió desde el 30-oct y la API de Bunny estaba en línea (sin clave responde 401, lo normal), así que el rechazo es de la clave o de la cuenta (saldo, clave o biblioteca cambiada). Antes no quedaba registrado el motivo.
- `app/api/video/health` (nuevo, solo coach): abre `/api/video/health` con la sesión de Jeff y dice qué responde Bunny con la clave de ESE sitio (401 clave, 403 cuenta/saldo, 404 biblioteca). No muestra claves ni crea nada.
- `app/api/video/upload-url`: guarda en los registros del servidor qué respondió Bunny y lo devuelve (`detail`).
- NO verificado contra Bunny real (el asistente no tiene la clave). Revertir: borrar `app/api/video/health` y restaurar `upload-url/route.ts` del commit `68b1d7f`.

## 2026-11-14 (noche) - Hábitos como llamada a la acción (MIGRACIÓN 0054)
Pedido de Cristian: que los hábitos lleven a actuar, para el cliente y para Jeff.
- **Cliente, en la noche** (tarea `yeffitnes-noche`): si no anotó todos sus hábitos de hoy, "¿Ya anotaste tus hábitos de hoy? Te falta: pasos, sueño." Si también le falta el reporte, va en el mismo aviso ("Envía tu reporte y anota tus hábitos…"), no en dos.
- **Jeff, en la mañana** (tarea `yeffitnes-buenosdias`): "Hábitos de ayer: 2 clientes por debajo" con quién y en qué ("Camila: agua · Andrés: no anotó"); abre la página Hábitos.
- **Jeff, en el panel:** la campanita dice "N clientes por debajo en sus hábitos esta semana". En Hábitos, cada cliente por debajo o sin anotar tiene "Recordarle" (aviso rápido nuevo de hábitos; queda "Recordado hoy").
- **Cliente, en Hoy:** el aviso de Jeff con "Anotar mis hábitos" (lleva a la tarjeta); al anotarlos todos queda "Hábitos anotados". "Tu día" también lleva a los hábitos.
- `0054_habit_nudges.sql`, `app/api/cron/reminders`, `lib/nudges.ts`, `lib/focus.ts`, `lib/extras.ts` (`useHabitBoard`), `HabitsBoard.tsx`, `ActionsBar.tsx`, `HoyView.tsx`, `WorkoutExtras.tsx`, `app/api/push/nudge`, `coach.css`. Prueba de ataque `rls_habitnudge.sql`; pruebas `habits_cta.js` y `habits_cron.js`.
- NO verificado: iPhone real; avisos llegando a un teléfono (las tareas apuntan a Netlify: salen después de fusionar).
- Revertir: código, restaurar del commit `08ab070` y borrar las pruebas nuevas; base, cabecera de la 0054.

## 2026-11-14 - Hoy del cliente con la estética de la marca (para la demo con Jeff)
Cristian veía Hoy muy blanco y plano.
- Arriba, un panel oscuro con brillo rojo junta el saludo, "Tu día" y la racha. "Tu día" muestra lo que le toca hoy (Entrenar, Nutrición, Hábitos, Reporte, solo lo que aplica), se marca con el brillo rojo al cumplirlo, lleva a cada sección y tiene un círculo de avance ("2/4"). `components/portal/DayHero.tsx` (nuevo), `HoyView.tsx`.
- Barra de abajo (celular) oscura, como el menú de Jeff. Rótulos de las tarjetas en píldora oscura y acento superior más visible. Barra de progreso de la rutina y "Tu semana" de hábitos en oscuro; brillo suave en hábitos y nutrición. `app/inicio/portal.css` (al final).
- Sin cambios de datos ni de base. Revertir: restaurar `HoyView.tsx` y `portal.css` del commit `5ad523c` y borrar `DayHero.tsx`.

## 2026-11-13 (noche) - Resumen de la semana: algo que de verdad le sirva al cliente (MIGRACIÓN 0053)
Pedido de Cristian (17:53): el resumen enviado era una línea de texto; quiere estadísticas, comparación con la semana anterior y gráficas que motiven.
- **Jeff:** "Enviarle el resumen" ya no abre Mensajes: abre una vista previa de lo que verá el cliente, con una casilla para su comentario, y "Enviar resumen". Puede reenviarlo (actualiza el comentario). La ficha dice cuándo lo envió y si el cliente ya lo vio.
- **Lo que trae el resumen** (todo calculado con sus datos, nada inventado): lo más destacado (récords, cumplir todos los entrenamientos, más peso movido…), lo que mejoró frente a la semana anterior, el comentario de Jeff, números con su cambio (entrenamientos, peso movido = repeticiones × kilos, esfuerzo, nutrición, reportes, cada hábito y peso corporal), gráfica de peso movido por día comparando con la semana anterior, hábitos día a día con su meta, cuánto subió de peso en cada ejercicio, y "para la próxima semana" con los hábitos que quedaron por debajo. En la primera semana dice que la comparación llega desde la siguiente.
- **Cliente:** le llega una notificación ("Tu resumen de la semana") que abre el resumen; en Hoy le sale una tarjeta hasta que lo abre; queda guardado en Progreso ("Resúmenes de Jeff"). Al abrirlo queda visto y el mensaje en su chat queda leído. En Hoy no se repite como "Mensaje de tu coach".
- Archivos: `0053_week_summaries.sql`, `lib/weeksum.ts`, `components/WeekReport.tsx`, `components/portal/WeekReportPage.tsx`, `app/inicio/resumen/[id]`, `app/api/push/week`, `WeekSummary.tsx` (más datos en `useWeek`; ventana de 21 días), `HoyView.tsx`, `ProgressPanels.tsx`, `globals.css`. Prueba de ataque `rls_weeksum.sql`; prueba `week_send.js`; ajustadas `week_plan.js` y `extras.js`.
- NO verificado: iPhone real; la notificación llegando a un teléfono (se probó en local sin claves de notificación).
- Revertir: código, restaurar del commit `dedd086` y borrar los archivos nuevos; base, cabecera de la 0053.

## 2026-11-13 - La letra en Vercel salía con serifa: compilación limpia en cada despliegue
Cristian lo vio en el panel de Vercel (la de Netlify estaba bien). Causa: en Vercel la página pedía la letra con un código (`__variable_855f89`, Manrope; `__variable_30a8c4`, IBM Plex Mono) y su hoja de estilos traía otro (`f524cf`, `9f0762`). Sin esas variables, `var(--font-body)` y `var(--font-mono)` quedaban vacías y el navegador ponía su letra por defecto, con serifa. El código de la letra no cambió (`app/layout.tsx`, igual desde el 23-oct); compilando desde cero los códigos coinciden. Fue la memoria de compilación de Vercel (`.next/cache`), reutilizada a medias entre despliegues.
- `vercel.json` (nuevo): Vercel borra `.next/cache` antes de compilar. Despliegues un poco más lentos, pero sin mezclas. Netlify no lee este archivo.
- Verificado: build local limpio con códigos iguales en la página y en los estilos. Tras el despliegue, se comprueba en `https://yeffitnes.vercel.app` (página y CSS publicados).
- Error del asistente el 12-nov: dijo que la letra no había cambiado sin revisar el sitio publicado. Lección en `HANDOFF.md`.
- Revertir: borrar `vercel.json`.

## 2026-11-12 (noche) - Descanso, aviso 1 día antes, hábitos de Jeff y más cosas sin señal (MIGRACIONES 0051 y 0052)
Pedido de Cristian (20:05).
- **Cronómetro de descanso:** solo sale entre series del mismo ejercicio. Al completar un ejercicio (también marcando en desorden) o la rutina, no queda descanso. Antes contaba las series de toda la rutina. `HoyView.tsx`, `WorkoutExtras.tsx` (`Rest.itemId`). Prueba `rest_end.js`.
- **Plan mensual:** aviso a Jeff también 1 día antes ("Plan vence mañana"). Quedan 7, 2, 1 y el día. Renovar tarde sigue contando desde que Jeff acepta (confirmado). `0051_plan_notice_day_before.sql`, `app/api/cron/reminders`. Prueba de ataque `rls_planexpiry.sql` ampliada.
- **Hábitos que configura Jeff:** agua 6 vasos, pasos 3.000, sueño 6 h (confirmado) vienen de fábrica. En la nueva página **Hábitos** (`/coach/habitos`) Jeff ve, por cliente y contra SU meta, quién cumple, quién está por debajo y quién no anota en los últimos 7 días completos (filtro "Necesitan atención"). Debajo cambia las metas generales, apaga hábitos o agrega otros: de número ("Lectura, 20 min al día") o de sí/no ("Estiramiento, 5 días por semana"). En la ficha (Resumen), las metas de un cliente: otra meta o "No aplica". El cliente ve sus hábitos con su meta; avisos, resumen de la semana e historial usan esas metas. `0052_habit_settings.sql`, `lib/habits.ts`, `lib/extras.ts`, `HabitsBoard.tsx`, `ClientHabitGoals.tsx`, `WorkoutExtras.tsx`, `WeekSummary.tsx`, `CoachNav.tsx`, `ClientFicha.tsx`, `coach.css`, `portal.css`. Prueba de ataque `rls_habits.sql`; prueba `habits_cfg.js`.
- **Sin señal:** además de la rutina, ahora se guardan en el teléfono los hábitos, las comidas marcadas y el reporte de SOLO texto, y se envían solos al volver la señal ("Volvió la señal: tus hábitos, tu nutrición y tu reporte quedó enviado"). Reporte con vídeo: sin señal avisa que el vídeo necesita internet (antes fallaba al intentar). Arreglado de paso: anotar pasos sin señal borraba el agua anotada antes sin señal. `lib/offline.ts`, `lib/queries.ts`, `lib/extras.ts`, `ReportCard.tsx`, `HoyView.tsx`. Prueba `offline2.js`.
- **Tipografía:** revisado, no cambió (Instrument Sans, Manrope, IBM Plex Mono desde el 23-oct; igual en Netlify y Vercel). Sin cambios.
- NO verificado: iPhone real; base real; las notificaciones de plan salen solo después de fusionar (las tareas apuntan a Netlify).
- Revertir: código, restaurar del commit `afac7b1` y borrar `HabitsBoard.tsx`, `ClientHabitGoals.tsx`, `app/coach/habitos/` y las pruebas nuevas; base, cabeceras de la 0051 y la 0052.

## 2026-11-12 - Sugerencias en ejercicios sin peso: repeticiones (MIGRACIÓN 0050)
Aprobado por Cristian (12-nov) a partir de la propuesta del 4-nov.
- En un ejercicio sin peso (ni en el plan ni registrado por el cliente), la sugerencia ya no dice "subir el peso": dice "subir/bajar las repeticiones" y trae escritas las que de verdad hizo (la mediana de sus series): pidió 10 e hizo 14, 15, 14 → "14"; rango "8-12" e hizo 6, 6, 7 → "6-10" (conserva el ancho). Si subió solo por esfuerzo bajo, 2 más. Se respeta lo que Jeff había escrito ("10 por lado" → "14 por lado"). Aceptar cambia las repeticiones del plan y avisa al cliente; "Mejor ponerle peso" cambia la casilla a kg. Igual al revisar un entrenamiento. La tarjeta pasa a llamarse "Ajustes sugeridos". La notificación a Jeff también habla de repeticiones. `lib/progression.ts` (`nextReps`, `repsSuffix`, `setTip`), `AdviceEditor.tsx`, `WeightAdviceCard.tsx`, `RecentWorkouts.tsx`, `lib/queries.ts`, `app/api/push/activity/route.ts`, `coach.css`.
- Cliente: en ejercicios sin peso, el consejo al abrir y al guardar una serie habla de repeticiones, no de subir o bajar el peso. `HoyView.tsx`.
- Base: `0050_reps_advice.sql` (`decide_reps_advice`, columna `reps` en `weight_advice_decisions`; `decide_weight_advice` ahora limpia una decisión de repeticiones anterior). Prueba de ataque `rls_advice.sql` ampliada: ninguno.
- Pruebas: `advice.js` 20 de 20 (celular y computador), `tip_noweight.js` nueva. NO verificado: iPhone real.
- Límite conocido: si Jeff cambia las repeticiones desde la ficha, la sugerencia se recalcula contra las nuevas (no se guarda qué pedía el plan el día del entrenamiento); si quedan iguales a lo que hizo, desaparece.
- Revertir: código, restaurar del commit `d636986` y borrar `tests/e2e/tip_noweight.js`; base, cabecera de la 0050.

## 2026-11-04 (noche, 2) - Sugerencias de peso: se resuelven ahí mismo y no vuelven (MIGRACIÓN 0049)
Pedido de Cristian (20:19): "Ajustar en su plan" no llevaba al ejercicio, y quiere cambiar el peso, aceptar y que se quite.
- **Decisión de diseño:** en vez de llevar a Jeff a otra pantalla, el peso se cambia en la misma sugerencia: viene escrito, lo edita si quiere y toca Aceptar o Descartar. Se actualiza el plan, sale al momento y sigue con la siguiente. Se quitó "Ajustar en su plan" y "Subir/Bajar a X kg". Igual al revisar un entrenamiento (Revisar y ficha). `AdviceEditor.tsx` (nuevo), `WeightAdviceCard.tsx`, `RecentWorkouts.tsx`, `coach.css`.
- **Errores encontrados y arreglados:**
  - "Descartar" se guardaba solo en ese navegador: en otro aparato volvía. Ahora queda en la base (`weight_advice_decisions`, `decide_weight_advice`).
  - Resolver la sugerencia más nueva revivía una vieja del mismo ejercicio; y seguía saliendo una vieja aunque después lo hiciera bien. Ahora cada ejercicio se juzga solo por su entrenamiento más reciente (`pendingAdvice`, `lib/progression.ts`).
  - Elegir un peso distinto al sugerido no la quitaba (bajar a 38 cuando sugería 37,5).
  - Sin peso en el plan, ponerlo desde la ficha no la quitaba y luego sugería subir desde ese peso.
  - Salían sugerencias de planes ya terminados: aplicarlas no cambiaba nada para el cliente.
- Prueba de ataque `rls_advice.sql`: ninguno. Prueba nueva `tests/e2e/advice.js`, 18 de 18 en celular y computador. NO verificado: iPhone real. Sin cambio: un ejercicio sin peso (flexiones, por ejemplo) solo se puede descartar o ponerle peso; no se cambian repeticiones.
- Revertir: código, restaurar `WeightAdviceCard.tsx`, `RecentWorkouts.tsx`, `lib/progression.ts`, `lib/queries.ts` y `coach.css` del commit `d6af11b` y borrar `AdviceEditor.tsx` y `tests/e2e/advice.js`; base, cabecera de la 0049.

## 2026-11-04 (noche) - Revisar saca lo revisado, resumen por la semana real y avisos de plan por vencer (MIGRACIÓN 0048)
Correcciones de Cristian (19:31).
- **Revisar:** solo muestra lo que falta. Al responder un entrenamiento o marcar visto un reporte, también los de hoy, sale de la lista al momento; cuando a un cliente no le queda nada, pasa solo al siguiente ("Listo con Camila. Sigue Andrés."). Lo que aún no ha hecho hoy ya no ocupa secciones: va en una línea junto al nombre. Sin pendientes: "Todo revisado" y la pista de que lo revisado sigue en la ficha (pestaña Hoy). Lo nuevo que llega va al final, sin mover la tarjeta abierta. `ReviewQueue.tsx`, `DashboardView.tsx`, `useReviewReport`, `coach.css`.
- **Rutina que se recoge al marcar la última serie:** no se pudo reproducir en `bloque-hoy` (arreglado el 29-oct). Sigue en producción: `main` aún tiene `if (n === item.sets) onLast()`. Se corrige al fusionar. Sin cambios en la app; prueba nueva `tests/e2e/set_order.js` para que no vuelva.
- **Resumen de la semana:** ya no dice "Últimos 7 días". Es la semana del cliente, 7 días desde que se activó ("Semana 1 · día 3 de 7 · Se completa el lun 9 nov"); renovar el mes no la reinicia. Lo de la semana en curso se cuenta sobre los días que van (Reportes 1/3). "Enviarle el resumen" queda inactivo ("Faltan 5 días") y se activa al completarse la semana. Desde la semana 2, Jeff abre la última completa y puede ver la que está en curso; el cliente abre la que está en curso. Sin rutina esos días sale "–", no "0/0". `lib/clientweek.ts` (nuevo), `WeekSummary.tsx`, `globals.css`.
- **Plan mensual:** la ficha dice en qué día va ("día 3 de 30"). Aviso a Jeff 7 días antes, 2 días antes y el día que vence, una vez cada uno, en la tarea de la mañana; la tarjeta del panel aparece desde 7 días antes y la campanita desde 2. Antes de vencer solo informa, sin botones (renovar antes le quitaría días al cliente, porque el mes cuenta desde el día en que se renueva). El día que vence, Jeff decide: "Sí pagó: renovar 30 días" o "No pagó: cancelar plan", con confirmación. Si no decide, el cliente sigue con su plan. `0048_plan_expiry_notices.sql`, `app/api/cron/reminders`, `lib/planmonth.ts`, `PlansDueCard.tsx`, `ClientFicha.tsx`, `ActionsBar.tsx`. **PROPUESTA:** segundo aviso a 2 días (Cristian dijo "2 días antes" y "mañana"); renovar tarde cuenta 30 días desde el día en que Jeff acepta.
- **Avisos:** Cristian confirmó que "Avisar" y las notificaciones funcionan en Netlify.
- Prueba de ataque `rls_planexpiry.sql`: ninguno. Pruebas nuevas `set_order.js`, `week_plan.js`, `plan_cron.js`; ajustadas `review3.js`, `extras.js`, `away.js`.
- NO verificado: iPhone real; notificación de plan llegando a un teléfono (se probó la ruta con un teléfono falso; las tareas apuntan a Netlify, así que no sale hasta fusionar).
- Revertir: código, restaurar del commit `b8eea5d` y borrar `lib/clientweek.ts`, `tests/e2e/set_order.js`, `tests/e2e/week_plan.js` y `tests/e2e/plan_cron.js`; base, cabecera de la 0048 (si se revierte el código, puede quedarse corrida).

## 2026-11-04 - Migraciones al día y regla de borrado de vídeos aclarada en los documentos
Cristian confirmó que corrió todas las migraciones hasta la 0047 y que los vídeos de reporte se borran 32 h después de enviados si Jeff no los ve y 12 h después de verlos.
- `HANDOFF.md` §4, §8b y §9, y `PASO_A_PRODUCCION.md` §3b y §10: migraciones marcadas como corridas. No queda ninguna por correr; la próxima es la 0048.
- `HANDOFF.md` §5 y `BLUEPRINT_GAPS.md`: se quitó la regla vieja de 24 h y 7 días, y se anotó que la tarea de borrado ya está programada.
- Revisado en el código: la base (0033 y 0042), las rutas de borrado y los textos de la app ya usaban 32 h y 12 h; no hubo que cambiarlos. NO verificado: la base real (el asistente no tiene acceso; se anota lo que Cristian confirmó) ni el borrado de un vídeo real en Bunny.
- Solo documentos. Revertir: restaurar esos archivos y este `CHANGELOG.md` del commit `c5ed57b`.

## 2026-11-04 - Ritmo de trabajo escrito igual en todos los documentos
Cristian notó que el chat nuevo trabajaba más lento. Causa: los documentos se contradecían. `AGENT_PLAYBOOK.md` decía que el build "no corre en el sandbox" (sí corre: se usaba en cada subida desde el 29-oct), y el traspaso del 4-nov mostraba `tests/e2e/all.sh` (~20 min) sin decir cuándo usarlo, así que se podía correr en cada cambio.
- Nuevo `HANDOFF.md` §2b "Ritmo de trabajo": mientras se edita, solo `tsc`; antes de cada subida, los 4 chequeos (tsc, lint, build, `run_local.sh`); de `tests/e2e` solo lo que se tocó; `all.sh` solo antes de "fusiona" o de cambiar de chat.
- Lo mismo, en corto, en `CLAUDE.md`, `AGENTS.md`, `AGENT_PLAYBOOK.md` §3 y `tests/e2e/README.md`. El mensaje para arrancar chat (§10) ahora incluye §2b.
- Solo documentos. Revertir: restaurar esos 6 archivos del commit `e025bdc`.

## 2026-11-04 - Revisión completa antes de cambiar de chat y traspaso al día
Pedido de Cristian: dejar todo al día para migrar de chat y revisar la app de punta a punta.
- **Revisión:** `tsc`, `lint` (0 errores), build, `run_local.sh` (47 migraciones, 28 pruebas de ataque: ninguno) y 18 pruebas de punta a punta con red lenta: smoke (25 pantallas de Jeff y clientes, computador y celular), flows 27/27, extras 15/15, photos, offline, catalog, swaps, push, nudge_row, review2, review3, report_time, away, ficha, stuck (sin atascos), hydration (Hoy y Progreso sin redibujar). Todo OK. Sin errores de consola ni de red.
- **Arreglos en las pruebas (no en la app):** `report_time.js` buscaba el filtro "Reportes" que se quitó al rehacer Revisar; `smoke.js` ahora abre también Revisar, Programas y el panel de Jeff en celular, y avisa si algo se desborda a la derecha.
- **Nuevo:** `tests/e2e/all.sh` (corre todo en orden con la base que cada prueba necesita) y `tools/crop_grid.py` (recorte de cuadrículas de imágenes de ejercicios; antes vivía en una carpeta temporal que se perdía).
- **Traspaso:** `docs/HANDOFF.md` al día (§4 consulta única para saber qué migraciones faltan y regla "una migración entregada no se modifica"; §6 mapa del código nuevo; §7 lecciones del 31-oct al 4-nov; §8b dónde quedamos; §10 mensaje de arranque SIN el rol, que Cristian pega aparte). `PASO_A_PRODUCCION.md` §10 con la consulta y el orden de migraciones; `AGENTS.md` y `tests/e2e/README.md`.
- Sin cambios en la app. Revertir: no aplica (documentación y pruebas).

## 2026-11-02 (noche, 8) - Revisar rehecho: cliente por cliente, sencillo; tarjeta del panel legible
Corrección de Cristian (22:09): Revisar tenía demasiados botones (2 modos + 3 filtros), ocupaba toda la pantalla en el computador y separaba entrenamiento y reporte del mismo cliente; en el panel la tarjeta se veía "mal escrita".
- **Revisar = cliente por cliente:** una tarjeta por cliente con su **entrenamiento de hoy** (para responder ahí mismo, o "no ha terminado el entrenamiento de hoy"), su **reporte de hoy** con la hora (Marcar visto, o "no ha enviado el reporte de hoy") y, abajo, lo **pendiente de días anteriores** (cada uno se abre para revisarlo). Solo "← Anterior · Camila · 1 de 3 · Siguiente →". Primero los clientes con algo sin revisar, después los que están al día. Cuando un cliente queda al día sale "Siguiente cliente". Sin modos ni filtros (se quitaron "Pendientes / Todo lo de hoy" y "Todo / Entrenamientos / Reportes" de las entradas anteriores). En computador, ancho máximo de 820 px. `ReviewQueue.tsx` (reescrito), `coach.css`.
- **Tarjeta del panel:** usaba el estilo `card-dark`, que en computador es blanco: el texto blanco no se veía. Ahora tiene colores propios (negro con brillo rojo), una línea ("Revisar: 1 entrenamiento y 1 reporte") y un solo botón "Revisar". `DashboardView.tsx`.
- Verificado en local (computador y celular, red lenta): `tests/e2e/review3.js` (rehecho) 6/6, `review2.js`, `extras.js` 15/15 (ajustado al diseño por cliente), `flows.js` 27/27, `stuck.js` sin atascos. NO verificado: iPhone real.
- Sin migración. Revertir: restaurar `ReviewQueue.tsx`, `DashboardView.tsx` y `coach.css` del commit `aa8951f`.

## 2026-11-02 (noche, 7) - "Revisar": fácil de encontrar y con "Todo lo de hoy"
Reporte de Cristian: no encontraba la sección de revisar uno tras otro, y quiere pasar por TODOS los entrenamientos y reportes del día (no solo lo pendiente) con izquierda/derecha, comentando ahí mismo.
- **Dónde estaba:** `/coach/revisar` existía (menú "Operación" en computador, chip "Revisar" en sexto lugar en el celular y una tarjeta del panel que solo salía con pendientes y, en el celular, muy abajo). Ahora: tarjeta **"Revisar"** siempre arriba del panel con "Pendientes" y "Todo lo de hoy"; en el celular "Revisar" es el segundo del menú. `DashboardView.tsx`, `CoachNav.tsx`, `coach.css`.
- **Dos modos en Revisar:** "Pendientes" (como antes) y **"Todo lo de hoy"**: todos los entrenamientos terminados y reportes de hoy, revisados o no; "← Anterior" / "Siguiente →" pasa entre ellos; en lo ya revisado se puede editar la respuesta ("Actualizar") o seguir ("Ya lo viste · Siguiente"). Los filtros Todo / Entrenamientos / Reportes valen en los dos. `/coach/revisar?modo=hoy` abre directo en "Todo lo de hoy". `ReviewQueue.tsx`.
- Verificado en local (celular, red lenta): `tests/e2e/review3.js` (nuevo) 4/4; `review2.js` 4/4, `extras.js` 15/15, `flows.js` 27/27, `stuck.js` sin atascos. NO verificado: iPhone real. Sin gesto de deslizar con el dedo (se usan los botones; deslizar chocaría con escribir la respuesta).
- Sin migración. Revertir: restaurar `ReviewQueue.tsx`, `DashboardView.tsx`, `CoachNav.tsx` y `coach.css` del commit `c5eb024`.

## 2026-11-02 (noche, 6) - Hora de los reportes y "Ayer" falso desde las 7 p. m.
Pedido de Cristian: que se vea a qué hora se envió cada reporte, sin cambiar nada más.
- La hora de envío se ve en **Reportes** ("Camila · Hoy a las 20:42"), en la **ficha → Hoy → Reporte diario** ("enviado a las 20:42", a la derecha del título) y en **Revisar pendientes** ("Reporte de hoy · a las 20:42"). Es la hora del primer envío (una corrección no la cambia). `ReportsView.tsx`, `TodayCard.tsx`, `ReviewQueue.tsx`, `coach.css`.
- **Error encontrado al probar:** "Hoy / Ayer / Hace N días" leía las fechas en hora UTC, así que desde las 7 p. m. (hora Colombia) un reporte o entrenamiento de HOY salía como "Ayer" (Reportes, ficha, panel). Ahora compara días del calendario. `lib/format.ts` (`ago`).
- Verificado en local: `tests/e2e/report_time.js` (nuevo) en las tres pantallas, a las 21:46 dice "Hoy"; `flows.js` 27/27. Sin migración. Revertir: restaurar esos archivos del commit `0b4e64b`.

## 2026-11-02 (noche, 5) - "Jeff estuvo pendiente de ti" más compacto
Pedido de Cristian: ocupaba mucho espacio y los tres botones repetían lo que ya está abajo en Hoy.
- Ahora es una fila plegada como las demás de Hoy ("Te escribió mientras no entrabas (sáb 31, dom 1)", chip "2 días"). Al abrirla: una línea corta por día ("Sáb 31 · esperaba tu entrenamiento"), lo que quedó sin hacer en una frase y un solo botón, "Entendido". Se quitaron "Ir a mi rutina de hoy", "Escribirle a Jeff" y la frase "Hoy toca…" (ya están en la misma pantalla). `HoyView.tsx` (`WhileAway`), `portal.css`.
- Verificado: `tests/e2e/away.js` 5/5 (arranca cerrada, un solo botón, Entendido la quita). Sin migración. Revertir: restaurar esos dos archivos del commit `644a678`.

## 2026-11-02 (noche, 4) - Hábitos como dato: promedio de la semana y avisos cuando un día se queda corto (sin "Hoy | Ayer | Anteayer")
Corrección de Cristian (21:29): no quería anotar días pasados, sino que lo que se anota sirva de dato: cuánto toma, duerme y camina en promedio, y un aviso cuando un día no alcanza, para el cliente y para Jeff.
- **Se quitó "Hoy | Ayer | Anteayer"** (de la entrada anterior): se anota solo hoy, como antes.
- **Mínimos PROPUESTA** (Jeff no ha definido metas): 6 vasos de agua, 6 h de sueño, 3.000 pasos. Están en un solo lugar, `lib/habits.ts` (`HABIT_MIN`): cambiarlos ahí cambia toda la app.
- **Cliente (Hoy → Hábitos de hoy):** avisos arriba de la tarjeta: "Anoche dormiste 5 h…" (el sueño se juzga con lo de anoche), "Ayer tomaste 3 vasos. Intenta llegar a 6 hoy", "Ayer diste 1.200 pasos…" (agua y pasos se juzgan con AYER, que ya terminó: hoy todavía puede cumplir). Abajo, "Tu semana (promedio por día)": agua, sueño y pasos, con borde rojo si el promedio queda por debajo del mínimo. El récord de agua y pasos sigue igual.
- **Jeff (ficha → Resumen de la semana) y cliente (Progreso → Tu semana):** las tarjetas de agua, pasos y sueño se marcan si el promedio queda bajo, y una franja dice "Hábitos por debajo del mínimo: poco sueño 2 días (sáb, lun) · poca agua 1 día (dom)…". "Enviarle el resumen" incluye ahora sueño y agua. Historial de 30 días: barras rojas en los días bajo el mínimo y cuántos fueron.
- Verificado en local (red lenta): `tests/e2e/away.js` 5/5 (avisos de sueño y agua, sin aviso de pasos cuando ayer cumplió, promedios, franja de Jeff), `extras.js` 15/15, `hydration.js` y `stuck.js` sin fallos. NO verificado: iPhone real. No hay notificación al teléfono por hábitos (solo en la app); si se quiere, iría en el recordatorio de la noche.
- Sin migración. Revertir: restaurar `WorkoutExtras.tsx`, `WeekSummary.tsx`, `globals.css` y `portal.css` del commit `959b1cb` y borrar `lib/habits.ts`.

## 2026-11-02 (noche, 3) - Hábitos con historial y récords; "Jeff estuvo pendiente de ti" al volver
Preguntas de Cristian (19:59): cómo se cuentan y guardan agua, pasos y sueño, que tenga récords; y qué ve el cliente si no entra 3 días y Jeff le mandó avisos.
**Cómo se guardan los hábitos (sin cambios en la base):** una fila por cliente y por día (`habit_logs`: vasos de agua, pasos, horas de sueño). La base deja anotar hoy y hasta 2 días atrás. Jeff y el cliente leen la misma fila: lo que uno ve es lo que ve el otro.
- **Anotar ayer o anteayer:** en Hoy, la tarjeta de hábitos tiene "Hoy | Ayer | Anteayer" (antes solo hoy, aunque la base ya lo permitía). `WorkoutExtras.tsx` (`HabitsCard`).
- **Récord:** al superar su mejor día de agua o de pasos de los últimos 90 días sale "Nuevo récord de pasos: 8.000 en un día (antes 5.000)", una vez al cruzarlo. El sueño no tiene récord (más horas no es necesariamente mejor). El primer día anotado no cuenta como récord.
- **Historial de 30 días** en Progreso, igual para el cliente y para Jeff (ficha → Progreso): racha de días seguidos anotando y, por hábito, una barra por día, promedio, mejor día con fecha y días anotados. Sin metas (NO DEFINIDO por Jeff). `WeekSummary.tsx` (`HabitsHistory`), `ProgressPanels.tsx`, `globals.css`.
**Si el cliente no entra varios días:** antes solo veía los avisos de Jeff del día de hoy; los de días anteriores se perdían. Ahora, al volver, sale arriba en Hoy **"Jeff estuvo pendiente de ti"**: los avisos de los últimos 7 días por fecha, las rutinas que le tocaban y no hizo ("eso ya pasó y no se recupera: lo importante es seguir desde hoy"), qué le toca hoy y los botones "Ir a mi rutina de hoy", "Escribirle a Jeff" y "Entendido" (se recuerda en ese teléfono). Mensajes y respuestas a entrenamientos ya se veían (Mensajes y Hoy). `HoyView.tsx` (`WhileAway`), `useMyPastNudges`.
- Verificado en local (celular, red lenta): `tests/e2e/away.js` (nuevo) 5/5; `extras.js` 15/15, `flows.js` 27/27, `hydration.js` sin redibujar (con un aviso de ayer en pantalla), `stuck.js` sin atascos. NO verificado: iPhone real. Jeff NO ve si el cliente tocó "Entendido" (se guarda solo en el teléfono; si se quiere, necesita migración).
- Sin migración. Revertir: restaurar `HoyView.tsx`, `WorkoutExtras.tsx`, `WeekSummary.tsx`, `ProgressPanels.tsx`, `lib/queries.ts`, `globals.css` y `portal.css` del commit `93e62a5`.

## 2026-11-02 (noche, 2) - Revisar pendientes: botones en el celular y filtro; logros por rutinas completas
Pedido de Cristian (19:48).
- **Botones montados en el celular:** al revisar un entrenamiento, "Guardar y marcar revisado" se montaba sobre "Vídeo" y no se leía. Ahora Audio, Foto y Vídeo van en una fila y el botón de guardar ocupa toda la fila de abajo (en computador sigue todo en una fila). Vale en Revisar pendientes, en la ficha y en el panel. `RecentWorkouts.tsx` (`fb-acts`), `coach.css`. También "Ver ficha" ya no se parte en dos líneas.
- **Filtro en Revisar pendientes:** "Todo | Entrenamientos | Reportes", cada uno con cuántos quedan. Jeff puede pasar solo por los reportes o solo por los entrenamientos, uno tras otro. `ReviewQueue.tsx`.
- **Logros:** contaban cada vez que el cliente tocaba "Terminar entrenamiento", aunque hubiera hecho un solo ejercicio. Ahora cuentan **rutinas completas** (todos los ejercicios de esa rutina con todas sus series) y lo dicen así ("1 rutina completa", "Te faltan 4 rutinas completas para llegar a 5"). En la ficha, Jeff ve además cuántos terminó sin hacer la rutina completa. Si Jeff dejó libre después el día de esa rutina, ya no se puede comprobar y no cuenta. `lib/extras.ts` (`useWorkoutCount`, `isFullRoutine`), `WeekSummary.tsx`. Los récords (mejor peso por ejercicio) no cambian.
- Verificado en local (celular, red lenta): `tests/e2e/review2.js` (nuevo) 4/4: botones sin encimarse, filtro de entrenamientos y de reportes, logros 0 → 1 al completar la rutina; `flows.js` 27/27, `extras.js` 15/15, sin errores de consola ni de red. NO verificado: iPhone real.
- Sin migración. Revertir: restaurar `RecentWorkouts.tsx`, `ReviewQueue.tsx`, `WeekSummary.tsx`, `lib/extras.ts` y `coach.css` del commit `87a8d4e`.

## 2026-11-02 (noche) - "Jeff te está esperando" se abría vacío
Reporte de Cristian: "me sale Jeff te está esperando y cuando despliego no se despliega lo demás".
- Con el aviso "no ha registrado nada" (el de Avisar a un cliente sin actividad), la fila de Hoy se abría sin nada: el mensaje solo se veía cortado en la línea de arriba y no había botones (solo existían para rutina, nutrición o reporte).
- Ahora al abrirla sale el mensaje completo y un botón por cada cosa que le falta hoy y que su plan incluye: "Ir a mi rutina" (solo si hoy le toca), "Marcar mi nutrición", "Hacer mi reporte". En los otros avisos también se ve el mensaje completo. `HoyView.tsx` (`CoachNudges`), `portal.css`.
- Verificado en local (celular, red lenta): `tests/e2e/nudge_row.js` (nuevo) muestra texto y 3 botones, "Ir a mi rutina" baja a la rutina, cerrar y abrir de nuevo funciona; `flows.js` 27/27; `hydration.js` sin redibujar. NO verificado: iPhone real.
- Sin migración. Revertir: restaurar `HoyView.tsx` y `portal.css` del commit `ddc97c7`.

## 2026-11-02 - Avisos: por qué no llegan los de Jeff, botón "Probar avisos" y aviso al cambiar el plan (MIGRACIÓN 0047)
Reporte de Cristian: las notificaciones automáticas llegan desde las dos apps, pero "Avisar", los mensajes y los cambios de plan no; "Avisar" en Vercel dice siempre que el cliente "no ha activado los avisos en ningún teléfono".
- **Causa más probable (no se puede confirmar sin ver la base):** cada teléfono (cada app instalada) queda a nombre de la **última cuenta que entró en esa app** (`save_push_subscription`, desde el 21-oct, y `resyncPush` al abrir). Si en la misma app se entra como Jeff para probar, ese teléfono deja de ser del cliente de prueba y el cliente queda sin teléfonos: "Avisar" no tiene a quién enviar. Las automáticas sí llegan porque salen para la cuenta que tiene el teléfono en ese momento. Además, el mensaje "no ha activado los avisos" salía también si a ese sitio le faltaba la clave privada (VAPID): no distinguía.
- **"Avisar" ahora dice el motivo exacto:** sin claves en este sitio; el cliente no tiene ningún teléfono a su nombre (puede que en su teléfono haya entrado otra cuenta); activó los avisos con las claves del otro sitio; su teléfono ya no tiene la app. `app/api/push/nudge`, `lib/push.ts` (`failReason`), `useNudge`.
- **"Probar avisos en este teléfono"** (campanita, cuando los avisos están activos): vuelve a poner ESTE teléfono a nombre de la cuenta con sesión y le manda una notificación de prueba; dice si el sitio tiene las claves, cuántos teléfonos tiene la cuenta y si llegó. `app/api/push/test`, `lib/push-client.ts` (`testPush`), `ActionsBar.tsx`.
- **Aviso al cliente cuando Jeff cambia su plan** (antes NO existía): asignar o quitar la rutina de un día, cambiar un peso, aplicar una sugerencia de peso, asignar un programa → "Tu coach actualizó tu entrenamiento"; guardar o asignar su nutrición → "Tu coach actualizó tu nutrición". Una sola notificación por cliente y tipo cada 30 min (Jeff suele cambiar varias cosas seguidas). `0047_plan_change_push.sql`, `app/api/push/plan`, `notifyPlan` en `lib/queries.ts` y `lib/extras.ts`.
- Prueba de ataque `rls_plannotice.sql` (cliente, otro coach, cliente pendiente, tipo inválido, tope de 30 min): ninguno. Prueba `tests/e2e/push.js` con claves VAPID de prueba: los 4 casos OK; `stuck.js` sin atascos; `hydration.js` sin redibujar.
- **NO verificado:** que la notificación llegue a un teléfono real (en local no hay servicio de avisos); mensajes y respuestas a entrenamientos no se cambiaron (usan el mismo camino que "Avisar": si el teléfono no está a nombre del cliente, tampoco llegan).
- Revertir: código, restaurar del commit `9b1385e` y borrar `app/api/push/plan`, `app/api/push/test`, `tests/e2e/push.js`; base, cabecera de la 0047.

## 2026-10-31 (tarde, 4) - MIGRACIÓN 0046: imágenes de los ejercicios nuevos en la base real y quitar los 15 repetidos
- Cristian corrió la **primera versión** de la 0045 (sin imágenes y con los 15 repetidos), por eso en Vercel los nuevos salían sin imagen y aparecía, p. ej., "Aperturas inclinadas con mancuernas". Las imágenes ya estaban en la app (`public/ex/`), pero la base no las tenía asignadas.
- `0046_fix_preset_images.sql`: pone la imagen a los 89 nuevos (solo si no tienen; no pisa la de Jeff) y quita los 15 repetidos (los que ya estén en una rutina o un plan se **archivan**, no se borran). Solo toca ejercicios precargados.
- Verificado simulando la base real (todo hasta 0044 + la 0045 vieja + una rutina con "Remo Pendlay"): quedan 143 activos, todos con imagen; Remo Pendlay archivado; correrla dos veces no cambia nada; `run_local.sh` TODO OK.
- Los ejercicios que Jeff creó él mismo ("abdominales", "Abducción externos", "Abducción Internos", "abducción opcional"…) no se tocan.
- Revertir: ver la cabecera de la 0046.

## 2026-10-31 (tarde, 3) - Se quitan 15 ejercicios nuevos que repetían otros
Pedido de Cristian: "veo muchos repetidos que no tienen sentido; los que no son necesarios, quítalos".
- Revisada la lista completa (54 de la 0040 + 104 de la 0045). Ningún nombre estaba repetido (Extensión de cuádriceps está una sola vez, viene de las 54), pero sí había ejercicios casi iguales a otros. Se quitaron de la 0045 (aún sin correr) y se borraron sus imágenes:
  - Iguales a uno que ya existía: Zancadas caminando (= Zancadas con mancuernas), Puente de glúteo con barra (= Hip thrust / Puente de glúteo), Encogimientos con barra (= Encogimientos), Remo Pendlay y Remo con barra agarre supino (= Remo con barra), Prensa a una pierna (= Prensa de piernas), Press francés con mancuernas (= Press francés), Aperturas inclinadas con mancuernas (= Aperturas con mancuernas).
  - Solo cambia el agarre o el accesorio (Jeff lo indica en la nota): Extensión de tríceps con cuerda, Curl martillo con cuerda en polea, Flexiones de agarre cerrado.
  - Poco útiles y sin imagen buena: Cruce de poleas desde abajo, Press de pecho con banda, Elevación de talones en prensa. También Peso muerto con kettlebell (lo cubren Peso muerto, Swing y Sentadilla goblet).
- Se dejaron a propósito variantes en otra máquina o con otro equipo (p. ej. Press de hombro en máquina, Elevaciones laterales en polea, Jalón con agarre cerrado): sirven como **sustitutos** cuando la máquina está ocupada (0044) y para clientes que entrenan en casa (banda, peso corporal).
- Resultado: 89 nuevos, **todos con imagen**; el catálogo queda en 143. Verificado: `run_local.sh` TODO OK, cada imagen de la 0045 existe en `public/ex/`.
- Revertir: restaurar `0045_more_preset_exercises.sql`, `docs/EJERCICIOS_NUEVOS.md` y las imágenes borradas del commit `43bc22d`.

## 2026-10-31 (tarde, 2) - Imágenes de 101 de los 104 ejercicios nuevos
- Cristian generó las imágenes con el personaje (12 cuadrículas). Revisadas una por una: se rehicieron 56, 59, 63, 71, 122, 131, 136 y 153. **Sin imagen** (3 intentos fallidos, se ven con la portada de marca): 59 Cruce de poleas desde abajo, 63 Press de pecho con banda, 131 Elevación de talones en prensa.
- Recortadas a 360 × 360 WebP (unos 19 KB cada una, 1,9 MB en total) en `public/ex/55-…` a `158-…`. Las celdas no cuadradas (cuadrícula del 118 al 127 y la de rehechos) se rellenaron con el color del fondo en vez de cortarse.
- La **0045** (aún sin correr) ahora también pone la imagen: a los nuevos y a uno que Jeff ya tenga con el mismo nombre solo si no tenía imagen. El service worker ya guarda todo lo de `/ex/` en el teléfono (sin cambios).
- Verificado: hoja de contactos con número y nombre (cada imagen en su ejercicio, nada cortado); `run_local.sh` TODO OK; la 0045 se corre dos veces sin duplicar. NO verificado: verlas en el teléfono.
- Revertir: borrar `public/ex/` del 55 al 158 y restaurar `0045_more_preset_exercises.sql` del commit `5010ff8` (si ya se corrió: `update public.exercises set image = null where image like 'preset:%' and split_part(substr(image,8),'-',1)::int >= 55;`).

## 2026-10-31 (tarde) - Textos para las imágenes de los 104 ejercicios nuevos
- `docs/EJERCICIOS_NUEVOS.md`: los textos para Gemini/ChatGPT ahora siguen el mismo formato que los de las 54 (número 55 a 158, nombre en inglés y la pose del personaje). Solo documentación. Revertir: restaurar el archivo del commit `106f863`.

## 2026-10-31 - Ejercicios alternativos (MIGRACIÓN 0044) y 104 ejercicios precargados más (MIGRACIÓN 0045)
Pedido de Cristian (30-oct, 22:40): "seguimos con los ejercicios alternativos y con más ejercicios precargados".
**Ejercicios alternativos (0044)**
- **Jeff** (Catálogo → editar ejercicio): campo "Sustitutos si la máquina está ocupada (hasta 2)". Sugiere primero los del mismo músculo; elegidos quedan como chips negros con brillo rojo y una × para quitarlos. La tarjeta del ejercicio muestra "2 sustitutos". `ExercisesView.tsx` (`AltPicker`), `useSaveExercise`, `set_alternatives()`.
- **Cliente** (Hoy, al abrir un ejercicio): "¿Máquina ocupada? Cambiar ejercicio" muestra los sustitutos con su imagen; un toque lo cambia. La fila pasa a decir el sustituto "en lugar de" el original, con su imagen, técnica y vídeo; la casilla de peso queda vacía (el peso del plan era para el original). "Volver a …" deshace el cambio. Solo aparece si Jeff aprobó sustitutos para ese ejercicio. `HoyView.tsx` (`SwapBar`, `effective`), `useSwapOptions`, `useSwapExercise`, icono `swap`.
- **Reglas (las impone la base):** solo un sustituto aprobado; solo hoy; solo ANTES de registrar series de ese ejercicio (para volver hay que deshacer las series); nunca si el entrenamiento ya no se puede corregir (0042). Necesita señal (sin señal lo dice y no lo cambia).
- **Jeff ve el cambio:** en la revisión del entrenamiento (ficha → Hoy, Entrenamiento y Revisar pendientes) el ejercicio sale con su nombre real y la etiqueta "en lugar de Sentadilla con barra"; si aún no tiene series: "Cambió X por Y (aún sin series)". Las series se guardan con el nombre del sustituto (`log_set` lo hace), así los récords quedan bien.
- **Sugerencias de peso:** un ejercicio cambiado no se compara con el peso del original (ni en la ficha, ni en "Ajustes de peso sugeridos", ni en la notificación a Jeff).
- Prueba de ataque nueva `rls_swaps.sql` (otro cliente, otro coach, cliente pendiente, escritura directa, sustituto no aprobado, después de registrar series, después de la revisión de Jeff): ninguno.
**Ejercicios precargados (0045):** 104 nuevos (de 54 a 158): pecho, espalda, hombro, bíceps, tríceps, cuádriceps, femoral, glúteo, pantorrilla, core y cardio (máquinas de cardio, cuerda, rueda abdominal). Nombre, músculo, equipo, dificultad, series y repeticiones sugeridas (PROPUESTA: Jeff las ajusta) e indicación corta en español. **Sin imagen todavía:** se ven con la portada de marca. La lista, los nombres de archivo y los textos para generar las imágenes en tandas de 9 están en `docs/EJERCICIOS_NUEVOS.md`. No duplica nada y se puede correr dos veces.
**Verificado en local con red lenta (150 ms):** `tests/e2e/swaps.js` (nuevo) 5 de 5: Jeff aprueba 2 sustitutos → Camila cambia en el celular → registra una serie (queda con el nombre del sustituto) → ya no puede volver → al recargar sigue → Jeff ve "en lugar de" en la ficha; sin errores de consola ni de red. Además `flows.js` 27/27, `extras.js` 15/15, `offline.js`, `catalog.js` (158 ejercicios), `stuck.js` sin atascos, `hydration.js` sin redibujar. Pruebas de ataque: `TODO OK` con 45 migraciones.
**NO verificado:** iPhone real; con la 0044 sin correr, el campo de sustitutos y el botón de cambiar simplemente no aparecen (se programó así, no se probó contra la base real).
- Revertir: código, restaurar del commit `26bc74f` y borrar `tests/e2e/swaps.js`; base, pasos en la cabecera de `0044_exercise_alternatives.sql` y `0045_more_preset_exercises.sql`.
## 2026-10-30 (noche, 4) - Fotos de progreso que no subían y app que abre sin señal
Reporte de Cristian (22:13): "el antes y después no me deja subir ninguna foto"; y lo de la señal: "que entre o salga se quede guardado así no tenga señal".
- **Fotos (dos fallas, sobre todo en iPhone):**
  1. Al aceptar el permiso de fotos, la app abría el selector "por código" después de guardar el permiso; el iPhone lo bloquea (solo abre con un toque directo) y no pasaba nada. Ahora el botón "Acepto y elegir foto" ES el selector: el toque lo abre directo y el permiso se guarda a la vez.
  2. Safari ignora la opción de reducir la foto al leerla: la foto salía del tamaño original (4-5 MB) y Supabase la rechaza (máx. 5 MB). Ahora siempre se dibuja reducida (1400 px) y, si aun así pesa más de 4 MB, se comprime más. `lib/image.ts`.
  - El aviso de error ahora dice el motivo (formato, peso, permiso o conexión) en vez de siempre "revisa tu conexión".
- **Abrir la app sin señal:** antes solo funcionaba si la app ya estaba abierta. Ahora cada vez que el cliente abre sus pantallas con señal, el teléfono guarda una copia (solo `/inicio`, nunca las del coach). Sin señal (o si tarda más de 8 s y hay copia) se abre la copia con su rutina; puede registrar, cerrar la app, volver a entrar y lo registrado sigue ahí; al volver la señal se envía solo. Con señal siempre se usa lo nuevo, y los datos de la copia se marcan como viejos para pedirlos de nuevo. Al cerrar sesión se borran las copias. `public/sw.js`, `Providers.tsx`, `SignOutButton.tsx`, `app/inicio/layout.tsx`.
  - Límite: se necesita haber abierto la app con señal al menos una vez (después de esta versión). Sin señal funcionan rutina y registro; nutrición, mensajes y lo demás esperan a la señal.
- Pruebas nuevas: `tests/e2e/photos.js` (permiso + selector + 2 fotos + deslizar; el proxy de pruebas ahora tiene un Storage en memoria) y `tests/e2e/offline.js` (abre sin señal desde la copia, registra, cierra, vuelve a abrir, vuelve la señal y queda en la base).
- **Verificado en local con red lenta:** photos 4/4, offline 4/4, extras 15/15, flows sin fallos, sin atascos, Hoy y Progreso 20/20 sin redibujar, catálogo OK. **NO verificado:** iPhone real (el selector de fotos y la cámara solo se pueden probar en el teléfono) y señal real en un gimnasio.
- Sin migración. Revertir: restaurar del commit `fb65bd6`. Si se revierte `sw.js`, las copias guardadas quedan en los teléfonos hasta cerrar sesión (no se usan si `sw.js` ya no las pide).

## 2026-10-30 (noche, 3) - Programas, respuestas guardadas, revisar pendientes, resumen semanal, récords, descanso, sin señal, hábitos y antes/después (MIGRACIÓN 0043)
Pedido de Cristian (30-oct, 21:03): puntos 3 a 6 para Jeff y 1 a 5 para el cliente. Quedan para otra sesión: ejercicios alternativos y más ejercicios precargados.
**Jeff**
- **Programas** (Catálogo → Programas): una semana completa (qué rutina va cada día) con duración de 1 a 16 semanas. En la ficha → Entrenamiento → "Asignar programa": se crea el plan con toda la semana y la "próxima revisión" queda al final del programa (sale en "Planes por revisar"). El plan anterior pasa a finalizado con su historial. Es una semana que se repite; no cambia sola de semana a semana. `ProgramsView.tsx`, `TrainingTab.tsx`, `save_program`/`apply_program`.
- **Respuestas guardadas**: debajo de la respuesta a un entrenamiento y en Mensajes. "Guardar esta" guarda lo escrito; un toque la agrega; "Editar" para borrar. Solo las ve Jeff. `Snippets.tsx`, tabla `coach_snippets`.
- **Revisar pendientes** (menú y tarjeta en el panel): entrenamientos sin revisar y reportes sin ver, uno tras otro; al guardar o marcar visto pasa solo al siguiente. `ReviewQueue.tsx`, `/coach/revisar`.
- **Resumen de la semana** en la ficha (Resumen): entrenos hechos/planificados y esfuerzo, días de nutrición completos, reportes, agua, pasos, sueño, peso y récords. "Enviarle el resumen" abre Mensajes con el texto listo para que Jeff agregue su comentario. `WeekSummary.tsx`.
**Cliente**
- **Récords y logros**: al guardar una serie con más peso que su mejor marca anterior sale "Nuevo récord" con la cabecita del guía (la primera vez que hace un ejercicio no cuenta). En Progreso: su mejor marca por ejercicio y logros por entrenamientos completados (1, 5, 10, 25, 50, 100, 200). Jeff ve lo mismo en la ficha. `exercise_records()`.
- **Temporizador de descanso**: al guardar una serie arranca con el descanso que puso Jeff en la rutina (+15 s, Saltar); al terminar vibra y suena. Sigue bien con la pantalla bloqueada un rato (se calcula con la hora de fin). Sin descanso en la rutina, no aparece.
- **Entrenar sin señal**: si no hay señal, las series, deshacer y terminar se guardan en el teléfono, en orden, y se envían solas al volver la señal (aviso "Sin señal… N pendientes"). Lo que la base rechace al volver (p. ej. Jeff ya lo revisó) se descarta con aviso. **Límite:** funciona con la app ya abierta; si se cierra la app sin señal, no vuelve a abrir hasta tener señal (las pantallas siempre vienen de internet). `lib/offline.ts`.
- **Hábitos de hoy** en Hoy: vasos de agua, pasos y horas de sueño, con un toque. Se pueden registrar hoy y hasta 2 días atrás. Sin metas: las metas de Jeff están NO DEFINIDO. Tabla `habit_logs`, `log_habit()`.
- **Antes/después deslizable** en Progreso: "A la par" o "Deslizar" (una línea que se arrastra sobre las dos fotos). También en la ficha de Jeff.
- **Tu semana** en Progreso (el mismo resumen que ve Jeff).
**Arreglos encontrados al probar**
- La guía "Cómo registrar tu entrenamiento" leía el teléfono al dibujar por primera vez: a quien ya tocó "Entendido", React le redibujaba toda Hoy al abrir (error 418) durante sus 2 primeros entrenamientos. `TrainingGuide.tsx`.
- Temporizador y aviso de récord se dibujan sobre la página (no dentro de la tarjeta), si no quedaban pegados a la tarjeta y no a la pantalla.
**Verificado en local con red lenta (150 ms):** `tests/e2e/extras.js` 15 de 15 (incluye cortar la señal a mitad de rutina, recargar con cosas en espera sin error 418, y que Camila vea la respuesta que Jeff armó con una frase guardada), `flows.js` todo OK, `stuck.js` sin atascos, `hydration.js` 20 de 20 en Hoy y en Progreso, `catalog.js` OK, sin errores de consola ni de red. Pruebas de ataque `rls_programs`: ninguno (clientes y otro coach no ven ni tocan programas, respuestas ni hábitos ajenos; récords solo propios).
**NO verificado:** vibración y sonido en un teléfono real (en iPhone el navegador no vibra), señal real en un gimnasio, notificaciones.
- Revertir: código, restaurar del commit `d10865c`; base, pasos en la cabecera de `0043_programs_snippets_habits_records.sql` (el código viejo no usa nada de la 0043).

## 2026-10-30 (noche, 2) - La galería de ejercicios arranca Compacta
Pedido de Cristian: "preestablecido todas compactas". Cada filtro arranca en Compacta; si Jeff pone Normal en uno, se recuerda en ese navegador. Verificado con `tests/e2e/catalog.js` (celular y computador). Revertir: en `ExercisesView.tsx`, `views[f] ?? true` → `!!views[f]`.

## 2026-10-30 (noche) - Galería de ejercicios compacta, sin carita en "Reporte enviado" y avisos más claros
Pedido de Cristian (30-oct, 19:54).
- **Galería de ejercicios Normal / Compacta:** en el catálogo de Jeff hay un selector "Normal | Compacta". Compacta pone 2 ejercicios por fila en el celular (y más por fila en el computador) sin cortar el nombre ni quitar etiquetas, dificultad o uso. Se elige **por filtro** (Todos, Tren superior, Tren inferior…): siempre arranca Normal y lo que Jeff elija se recuerda en ese navegador. `ExercisesView.tsx`, `coach.css`, `Icon.tsx` (iconos `rows` y `grid`).
- **Se quitó la cabecita del guía en "Reporte enviado"** (no se veía bien). Sigue en el entreno y la nutrición completados. `ReportCard.tsx`.
- **"Avisar" ya no dice "no tiene avisos activos" cuando sí los tiene:** si el cliente tiene avisos pero la notificación no salió (caso típico: los activó en Netlify y Jeff avisa desde Vercel, que hoy tiene otras claves), ahora lo dice así. `lib/queries.ts` (`useNudge`).
- **Causa de las notificaciones que no llegan en las pruebas:** Netlify y Vercel tienen claves de avisos distintas (decisión del 28-oct). Recomendado: copiar las 3 claves VAPID de Netlify a Vercel (ver `PASO_A_PRODUCCION.md` §3). Lo hace Cristian en el panel de Vercel; no requiere código.
- Verificado en local (red lenta): la galería arranca Normal, compacta muestra 2 por fila en celular, ningún nombre cortado, sin desborde, otro filtro arranca Normal y la elección se recuerda al recargar (`tests/e2e/catalog.js`). NO verificado: notificaciones reales (no hay teléfonos ni claves en local).
- Sin migración. Revertir: restaurar del commit `08c0f87`.

## 2026-10-30 (tarde) - Corregir una sola vez, reporte visible en la ficha, vídeos horizontales y cabecita del guía
Pedido de Cristian (30-oct, 18:30).
- **Corregir lo terminado (MIGRACIÓN 0042, PROPUESTA por validar con Jeff):** al terminar el entrenamiento, el reporte del día o la nutrición del día, el cliente puede corregir **una sola vez**, y **nunca** después de que Jeff lo revisó. Lo impone la base de datos (no solo la pantalla): una segunda corrección o una después de la revisión se rechaza con un mensaje claro. Al corregir se actualiza la misma fila (no se crea un comentario nuevo), así que Jeff no recibe duplicados; en su panel sale "· corregido por el cliente". `0042_edit_once.sql`, `rls_editonce.sql`, `lib/queries.ts`, `HoyView.tsx`, `ReportCard.tsx`, `MealChecklist.tsx`, `RecentWorkouts.tsx`, `TodayCard.tsx`.
- **Ficha de Jeff → Hoy → Reporte diario solo mostraba "Marcar visto":** el texto era blanco sobre fondo blanco. Ahora la tarjeta es negra con brillo rojo y el comentario se lee. `coach.css`.
- **Vídeos horizontales se veían en cuadros verticales:** el reproductor usa la forma real del vídeo (Bunny dice ancho y alto): horizontal ocupa el ancho, vertical queda centrado. También el recorte de vídeo al enviar el reporte y la miniatura del vídeo elegido. `lib/bunny.ts`, `api/video/play`, `BunnyModal.tsx` (`VideoFrame`), `TodayCard.tsx`, `ReportsView.tsx`, `VideoTrimmer.tsx`, `ReportCard.tsx`, `portal.css`.
- **Cabecita del guía** a un lado cuando algo queda completado/plegado (entreno, nutrición, reporte). Revisada en captura: se ve pequeña y no tapa nada. Si no gusta, se quita la clase `fold-face` de `HoyView.tsx`, `QuickRow.tsx`, `ReportCard.tsx`, `HoySide.tsx`.
- **Lección del atasco anotada** en `HANDOFF.md` §7 y `AGENT_PLAYBOOK.md` §3 y §7: nunca pausar red/consultas/acciones de forma global; probar el arranque con red lenta (`LATENCY=150`).
- **Verificado en local con red lenta (150 ms):** todos los flujos OK (incluye: corregir una vez, que no deje una segunda, que no deje tras la revisión de Jeff), reporte visible en la ficha, 0 pantallas atascadas, aperturas sin redibujar, sin errores de consola. Pruebas de ataque: `TODO OK` con 42 migraciones.
- **NO verificado:** vídeos reales de Bunny (la forma horizontal/vertical depende de que Bunny devuelva ancho y alto; si no, se usa 16:9 como antes), celular real.
- Revertir: código, restaurar del commit `7a37a6c`. Base: los pasos están en la cabecera de `0042_edit_once.sql` (el código viejo funciona con la 0042 corrida).

## 2026-10-30 - URGENTE: la app se quedaba quieta (consultas y "Avisar" sin responder)
Reporte de Cristian tras correr la 0041: muchas cosas no cargaban, "Avisar" se quedaba quieto y al refrescar tardaba muchísimo.
- **Causa (error mío del 29-oct, noche 3):** para evitar que Hoy se redibujara al abrir, React Query arrancaba "sin red" y cada página daba la señal de seguir. Pero esa señal puede llegar ANTES de que React Query esté escuchando: entonces lo que ya estaba en espera se quedaba en pausa (unas cosas cargaban y otras no, y las acciones podían no salir). No tiene que ver con la 0041.
- **Arreglo:** se quitó ese mecanismo por completo (`components/PageReady.tsx` y su uso en las páginas). Para que Hoy no se redibuje al abrir se usa algo que no puede bloquear nada: la campanita espera un momento (`useAfterBoot`) y la precarga de medidas espera 1,5 s. Hoy y Progreso muestran "cargando" en vez de "no tienes plan / no registras medidas" mientras llegan los datos.
- **"Avisar" ya no espera indefinidamente la notificación del teléfono:** el aviso se guarda primero; la notificación se espera máx. 7 s (si tarda, dice que sigue enviándose) y el servidor corta a los 6 s a un teléfono que no responde (antes no tenía límite). `lib/push.ts`, `useNudge`.
- **Verificado en local con demora de red de 150 ms por consulta** (como la red real; la prueba de ayer fue sin demora y por eso no lo vio): todos los flujos OK, 20 de 20 aperturas sin redibujar y ninguna pantalla atascada a los 8 s (`tests/e2e/stuck.js`, `LATENCY=150`). La versión anterior NO se atascó en local, así que no pude reproducir exactamente lo que viste: si vuelve a pasar, dime en qué pantalla y qué hiciste.
- Revertir: restaurar del commit `f7f3ac5` (no recomendado: ahí está el fallo).

## 2026-10-29 (noche, 3) - Revisión de punta a punta con la app corriendo de verdad
Por primera vez se probó la app REAL en local contra una base con las 41 migraciones y datos de prueba, recorriéndola con un navegador automático como Jeff (escritorio y celular) y como clientes (celular y escritorio). Quedó guardado en `tests/e2e/` (ver su README) para repetirlo.
- **Arranque: React redibujaba Hoy entera al abrir (error 418).** Las consultas del marco (campanita, mensajes, precargas) traían datos antes de que el contenido de la página terminara de "despertar"; entonces no coincidía con lo que mandó el servidor y React lo tiraba y dibujaba todo de nuevo. Pasaba en ~1 de cada 2 aperturas en local. Ahora nada sale a la red hasta que la página despertó (`components/PageReady.tsx`, al final de cada página; con seguro a los 2,5 s) y la campanita espera un momento (`useAfterBoot`). Resultado: 40 de 40 aperturas sin redibujar.
- **"Día completado" falso y "Tu coach todavía no publica tu plan de nutrición" mientras cargaba:** Hoy daba el día por completado (solo con el entreno) antes de saber la nutrición, y la tarjeta de nutrición decía que no había plan aunque sí lo hubiera. Ahora espera a tener los datos (esqueleto mientras tanto). Se corrigió además "Tu entrenamiento de hoy están al día" → "está". `DayDone.tsx`, `HoySide.tsx`.
- **Consejo de repeticiones:** si ya estaba guardada la serie 3, guardar la serie 1 con menos repeticiones no mostraba el consejo (miraba la serie de número más alto, no la que se acababa de guardar). `HoyView.tsx`.
- **Revisión del entrenamiento (ficha):** los botones Audio, Foto y Vídeo tenían el icono arriba a la izquierda y el texto abajo; el botón "Bajar a 37.5 kg" salía sin estilo y con punto. `coach.css`, `RecentWorkouts.tsx`.
- **Accesibilidad:** 13 campos de formularios (medición, publicar horarios, agendar cliente, crear plan y rutina…) tenían la etiqueta sin ligar a la casilla: un lector de pantalla no sabía qué era cada una.
- Se quitó el último verde (texto "Activo" del plan en la pestaña Entrenamiento). Se revisó con un escaneo de colores en todas las pantallas.
- **Probado y funcionando:** todas las pantallas de Jeff y del cliente sin errores de consola ni de red; rutina (la serie 3 sola no avanza; con todas sí), terminar entrenamiento, reservar y cancelar en 10 min, mensajes, Avisar, Escribir con mensaje listo, revisar con comentario, cancelar desde la ficha con motivo, vídeo del día + semana a la vez, abrir vídeo de YouTube, eliminar material, filtros del catálogo, registrar medición, cliente nuevo (pide acceso → Jeff asigna plan → bienvenida completa), publicar horarios, panel de Jeff en celular sin desbordes, y que el cliente vea la respuesta, la cancelación y el aviso de Jeff.
- **No se pudo probar en local:** fotos y audios (Storage), tiempo real, avisos push y vídeos de Bunny.
- Sin migración. Revertir: restaurar los archivos del commit `11a20ed` y borrar `components/PageReady.tsx` (y quitar `<PageReady />` de las páginas).

## 2026-10-29 (noche, 2) - Material del coach: vídeos que no abrían y eliminar; sugerencias de peso más claras
Reporte de Cristian en escritorio.
- **Eliminar y editar no funcionaban:** los dos botones de la tarjeta quedaban DEBAJO de la miniatura (se veían al pasar el ratón, pero el clic caía en la imagen). Ahora van encima, y en celular y tableta se ven siempre. Al eliminar se confirma que de verdad se borró (antes, si la base no borraba nada, igual decía "eliminado") y desaparece al instante. `coach.css`, `useDeleteMaterial`.
- **"Unos vídeos abren y otros no":** los de YouTube no tenían botón (el círculo de reproducir era solo un dibujo) y en los privados solo respondía el círculo pequeño. Ahora toda la miniatura abre el vídeo, con su portada difuminada. Si un vídeo quedó sin subir ("Sin vídeo aún"), tocarlo abre la edición para subirlo. Si Bunny aún lo procesa, lo dice. `MaterialView.tsx`.
- **Sugerencias de peso:** agrupadas por entrenamiento (nombre del cliente una sola vez, día, rutina y esfuerzo); cada ejercicio dice lo que pediste y lo que hizo ("hizo 10, 9, 10 con 25 kg"). La flecha salía en una línea aparte: ya va junto al texto. Cuando no hay peso ni en el plan ni registrado, en vez de quedar solo "Descartar" sale "Ajustar en su plan" (abre la ficha en Entrenamiento). `WeightAdviceCard.tsx`, `coach.css`.
- Sin migración. Revertir: restaurar esos archivos del commit `22391fb`.

## 2026-10-29 (noche) - Pruebas de Cristian en Vercel: atención de clientes, tiempo real, respuestas con foto y vídeo, agenda, vídeos y más
Solo en `bloque-hoy` (Vercel); NO en `main`. **Migración `0041_live_feedback_media_agenda_attention.sql`: correrla en Supabase.** El código aguanta sin ella (lee sin las columnas nuevas), pero el panel "Necesitan tu atención", las respuestas con foto/vídeo, el motivo de cancelación y el vídeo del día + semana a la vez solo funcionan con la 0041. Prueba nueva: `rls_live.sql`; se ajustaron `rls_agenda.sql` (regla de 10 min) y `rls_matvideo.sql` (día y semana conviven).
- **Necesitan tu atención (panel del coach, arriba):** pestañas Urgentes (2 días o más sin ninguna actividad, o sin reporte), Falta configurar (plan con rutina o nutrición sin asignar, rutina sin días o con días vacíos), Llamada del mes (desde el día 15 del mes de plan sin llamada hecha ni agendada; sin ninguna llamada: a los 3 días, PROPUESTA) y Plan por revisar (fecha de revisión que Jeff marca en el plan). Botones: Avisar, Escribir (deja un mensaje listo para editar), Asignar rutina/nutrición (abre la ficha en esa pestaña), Agendar. También en la campanita. Datos: `coach_attention()`; reglas en `lib/attention.ts` (`needs`). Archivos: `AttentionCard.tsx`, `DashboardView.tsx`, `ActionsBar.tsx`, `InboxView.tsx` (`?t=`), `ClientFicha.tsx` y su página (`?tab=`).
- **Tiempo real:** avisos de Jeff, respuestas a entrenamientos, sesiones canceladas, reportes, actividad y reservas llegan sin salir y volver a entrar (Supabase Realtime; la 0041 agrega esas tablas a la publicación). Al volver a la app se relee todo lo que cambia seguido. Archivo: `lib/live.ts` (montado en `ActionsBar`).
- **Notificaciones que no llegaban:** si la suscripción del teléfono se hizo con otra clave VAPID (Netlify y Vercel tienen claves distintas desde el 28-oct), parecía activa pero el servidor no podía enviarle nada. Ahora la app lo detecta y la rehace sola (o pide activarlas otra vez). El servidor cuenta de verdad cuántas llegaron (401/403 ya no cuentan como enviadas) y lo anota en los registros de la función. Archivos: `lib/push-client.ts`, `lib/push.ts`, rutas `push/nudge` y `push/booking-cancel`.
- **Rutina de hoy:** el ejercicio solo se pliega y pasa al siguiente cuando TODAS sus series están marcadas (antes bastaba marcar la última por error). `HoyView.tsx`.
- **Repeticiones fijas ("10") igual que rango ("8-12"):** consejo al cliente al guardar una serie y al abrir el ejercicio; sugerencia en la revisión de Jeff; **notificación a Jeff al terminar** ("Sugerencia de peso: Camila… bajar el peso en Sentadilla (a 57,5 kg)") y tarjeta **"Ajustes de peso sugeridos"** en el panel con "Subir/Bajar a X kg" (cambia el peso del plan) o "Descartar". Reglas PROPUESTA en `lib/progression.ts` (`repTarget`, `workoutAdvice`). Archivos: `WeightAdviceCard.tsx`, `RecentWorkouts.tsx`, `api/push/activity`.
- **Respuestas de Jeff con foto o vídeo** (además de texto y audio): en la revisión del entrenamiento, botones Audio, Foto y Vídeo. El vídeo sube en segundo plano y la notificación al cliente sale cuando termina. El cliente lo ve en Hoy, en Mensajes ("Respuestas de Jeff", 7 días) y en "Lo que te dijo Jeff la última vez". **La foto, el vídeo y el audio se borran 7 días después de responder** (al abrir Mensajes el coach); el texto queda en la ficha. Archivos: `RecentWorkouts.tsx` (`Detail`), `FeedbackHistory.tsx` (`FeedbackBody`), `HoyView.tsx`, `api/video/play` (`?feedback=`).
- **Agenda:**
  - El cliente solo puede cancelar en los **10 minutos siguientes a reservar** (y solo lo que reservó él; lo validan la base y la pantalla, con cuenta regresiva). Después: "Pedir cambio a Jeff".
  - Jeff cancela desde la Agenda **o desde la ficha del cliente** (pestaña Agenda), con motivo opcional que queda guardado.
  - Al cliente le llega la notificación (solo si la sesión aún no pasó) y además ve "Jeff canceló tu sesión" en Hoy con el motivo, hasta tocar "Entendido".
  - Lo que ya terminó deja de salir como próxima sesión (Hoy del cliente, campanita, agenda del cliente) y en el panel del coach pasa a "Ya pasaron"; en la Agenda del coach sale "Ya pasó" y no se puede cancelar. En la ficha, las pasadas salen "Realizada" (y se quitó el verde que tenían).
  - Archivos: `AgendaView.tsx` (`CancelModal` reutilizable), `AgendaClientView.tsx`, `HoySide.tsx`, `ClientFicha.tsx`, `DashboardView.tsx`, `lib/use-now.ts`.
- **Vídeo del día y de la semana:**
  - Pueden estar **los dos a la vez** (antes el segundo quitaba al primero: por eso no salía el de la semana). Hoy muestra los dos, primero el del día.
  - En Material, el panel ahora son **dos espacios** (día y semana), cada uno con Subir/Cambiar y Quitar; en el celular los botones ya no montan las letras.
  - **Vista previa** del vídeo antes de subirlo (y miniatura del enlace de YouTube).
  - **Portada difuminada** en negro y rojo: en el vídeo destacado, en el vídeo de la rutina (Hoy y Mi plan) y en Material. Para vídeos privados la app toma un cuadro diminuto del vídeo al subirlo (`lib/video-poster.ts`); para YouTube usa su miniatura. Los vídeos subidos antes no tienen portada: se ven con el fondo de marca.
  - **Más rápido:** el vídeo destacado abre sin esperar al servidor; el enlace del reproductor se pide al empezar a tocar; el reproductor arranca solo; los vídeos grandes de Jeff suben en trozos de 25 MB (antes 5). Si Bunny aún está procesando un vídeo recién subido, se dice ("se está procesando, X %") en vez de quedarse cargando.
  - Archivos: `MaterialView.tsx`, `HoySide.tsx` (`FeaturedVideo`), `MaterialClientView.tsx`, `RoutineVideo.tsx`, `TrainingTab.tsx`, `BunnyModal.tsx`, `lib/bunny.ts`, `lib/upload-video.ts`.
- **Bienvenida:** el gesto principal dura 4 s y señalar (o quieto) 2 s, y vuelve al gesto. `Onboarding.tsx` (`usePoseCycle`).
- **Catálogo:** los filtros de Músculo y Equipo ya no son selectores del sistema: son botones como los chips; abren las opciones con su conteo y, elegido, queda en negro con brillo rojo y una × para quitarlo. `ExercisesView.tsx` (`FilterDrop`).
- **Arranque:**
  - El portal se arma con **un solo viaje a la base** (`portal_boot()`), antes eran tres seguidos. Sin la 0041 hace lo de antes.
  - El middleware ya no consulta al servidor de autenticación en cada pantalla: solo lee la cookie (y la renueva si venció); la verificación real la siguen haciendo la base (RLS) y las páginas.
  - El portal del cliente dejaba de pedir 3 consultas del coach (y repetirlas cada minuto).
  - No medido en Netlify/Vercel reales.
- Se quitó un verde de los avatares (`lib/format.ts`).
- **Cómo probar el plan mensual sin esperar 30 días** (solo con el cliente de prueba, en el SQL Editor): `update public.clients set plan_since = current_date - 28 where id = 'ID-DEL-CLIENTE-DE-PRUEBA';` (sale "por vencer"); con `- 31`, vencido. Para devolverlo: `= current_date`.
- Revertir: ver la cabecera de la 0041; restaurar los archivos del commit `6c9705d` y borrar `AttentionCard.tsx`, `WeightAdviceCard.tsx`, `lib/live.ts`, `lib/use-now.ts`, `lib/video-poster.ts` y `rls_live.sql` (y sacarla de `run_local.sh`).

## 2026-10-28 (noche) - Imágenes de ejercicios aprobadas
- Cristian confirma que **se aprobaron las 54 imágenes** tal como están (incluidas 01, 09, 10, 49 y 53, que estaban en revisión). 0039 y 0040 corridas: los ejercicios ya están en el catálogo de Jeff con su imagen.
- Solo documentación. Revertir: no aplica.

## 2026-10-28 (noche) - Mi plan: tocar el ejercicio abre su imagen
- **Pedido de Cristian:** en el portal → Mi plan, tocar cualquier parte de la fila del ejercicio abre la imagen con el personaje, el nombre y la indicación de técnica. Antes solo reaccionaba el botón de vídeo. El botón de vídeo sigue abriendo el vídeo.
- Si un ejercicio no tiene imagen pero sí indicación, se abre solo con el texto. Si no tiene ninguna de las dos, la fila no hace nada.
- Archivos: `MiPlanView.tsx` y `ExPic.tsx`. Revertir: restaurar del commit `12ee25f`.

## 2026-10-28 (noche) - Rutina de hoy: ejercicios cerrados al entrar
- **Pedido de Cristian:** al abrir Hoy ya no aparece desplegado el primer ejercicio. Todos salen cerrados y el cliente abre el que va a hacer. Al guardar la última serie de un ejercicio, se sigue abriendo el siguiente, igual que antes.
- Archivo: `HoyView.tsx` (`Routine`). Revertir: restaurar del commit `684204c`.

## 2026-10-28 (noche) - Imagen de cada ejercicio con el personaje y 54 ejercicios precargados
- **Pedido de Cristian:** cada ejercicio tiene una imagen fija con el personaje en vez de una animación, porque una animación con técnica imperfecta confunde. Las imágenes las generó Cristian con Gemini; Claude las recortó a 360 × 360 en WebP (unos 15 KB cada una, 54 imágenes = 0,8 MB).
- **Dónde se ven:**
  - **Mi plan:** en lugar de las letras.
  - **Hoy:** junto al nombre de cada ejercicio de la rutina.
  - **Catálogo de Jeff:** en la tarjeta del ejercicio.
  - Al tocar la miniatura se abre en grande, con el nombre y la indicación de técnica.
- **Las 54 imágenes base viven dentro de la app** (`public/ex/`), no en Supabase. El service worker las guarda en el teléfono.
- **Imágenes propias de Jeff:** puede subir una imagen a cualquier ejercicio, en el catálogo, con "Subir imagen". La app la recorta y la reduce a 360 px antes de subirla (unos 20-40 KB) al bucket público `exercise-images`; solo el coach puede escribir en su carpeta.
- **Series y repeticiones sugeridas por ejercicio:** al armar una rutina, la fila se rellena sola con ellas.
- **Migraciones:**
  - **`0039_exercise_images.sql`:** columnas `image`, `sugg_sets` y `sugg_reps`, y el bucket. **Correrla ANTES**, porque el catálogo y la rutina las leen.
  - **`0040_preset_exercises.sql`:** carga los 54 ejercicios con nombre, músculo, equipo, dificultad, series, repeticiones, indicación e imagen. No duplica: si Jeff ya tiene uno con el mismo nombre, solo le pone la imagen y las sugerencias. **Correrla cuando Jeff apruebe las imágenes.**
  - Prueba nueva: `rls_eximg.sql`.
- Pendiente de revisión de Jeff: 01 (barra cerca del cuello), 09 (jalón tras nuca, se dejó por decisión de Cristian), 10 (torso poco inclinado), 49 (dos personajes, se dejó por decisión de Cristian) y 53.
- Archivos: `public/ex/*.webp`, `components/ExPic.tsx`, `lib/exercise-image.ts`, `lib/exmeta.ts`, `MiPlanView.tsx`, `HoyView.tsx`, `ExercisesView.tsx`, `RoutineForm.tsx`, `lib/fetchers.ts`, `lib/queries.ts`, `public/sw.js` y los estilos.
- Revertir: ver las cabeceras de 0039 y 0040, borrar `public/ex` y restaurar esos archivos del commit `f342201`.

## 2026-10-28 (noche) - Catálogo de ejercicios: filtros por músculo y equipo
- **Pedido de Cristian:** Jeff filtra sus ejercicios según lo que trabajan, para saber rápido qué tiene al armar rutinas.
- **Filtros:** a la zona (superior, inferior, core, cardio, con vídeo) se suman **Músculo** y **Equipo**, combinables, cada uno con su conteo, más "N de M" y "Quitar filtros". La búsqueda también encuentra por músculo.
- **Normalización:** el músculo y el equipo se normalizan, así "pecho", "Pecho" y "pectorales" cuentan como Pecho, y "Espalda, bíceps" cuenta como Espalda.
- **Al crear o editar un ejercicio,** los campos sugieren la lista estándar.
- **Al armar una rutina,** el selector agrupa los ejercicios por músculo.
- Archivos: `lib/exmeta.ts` (nuevo), `ExercisesView.tsx`, `RoutineForm.tsx` y `coach.css`. Sin migración.
- La propuesta del personaje animado por ejercicio y los 50 ejercicios precargados quedan **pendientes de aprobación de Cristian**: no se subió nada de eso.
- Revertir: restaurar esos archivos del commit `84aac89` y borrar `lib/exmeta.ts`.

## 2026-10-28 (noche) - Respuestas de Jeff guardadas y campanita al día
- **Campanita:** "Activar avisos" seguía saliendo después de activarlos en la pantalla obligatoria, porque el estado se leía una sola vez al abrir la app. Ahora se revisa otra vez al abrir la campanita y al volver a la app. Si ya están activos, no sale nada. Además el botón ya no parece un interruptor: es un botón con campana. Archivo: `ActionsBar.tsx`.
- **Las respuestas de Jeff a los entrenamientos quedan guardadas.** Pedido de Cristian: si las marca como vistas, no las debe perder.
  - **Mensajes:** "Respuestas de Jeff a tus entrenamientos" con las de los últimos 7 días (texto y audio), y "Marcar como visto" en las nuevas. No se responden.
  - **Rutina de hoy:** cuando vuelve a tocar esa misma rutina, sale "Lo que te dijo Jeff la última vez" (desplegable, hasta 3 semanas atrás).
  - En la tarjeta de Hoy, el texto avisa que queda guardada en Mensajes.
  - Los datos no se borran; solo se dejan de mostrar pasados 7 días (o 3 semanas en la rutina), porque Jeff los sigue teniendo en su ficha.
  - Archivos: `FeedbackHistory.tsx` (nuevo), `HoyView.tsx`, `MessagesClientView.tsx`, `lib/fetchers.ts` (`plan_day_id`) y `portal.css`. Sin migración.
- Revertir: restaurar esos archivos del commit `9fb7c88` y borrar `FeedbackHistory.tsx`.

## 2026-10-28 (noche) - Sin botón de desactivar avisos
- **Pedido de Cristian:** en la campanita ya no aparece "desactivar avisos" ni el interruptor de "Avisos activados", ni para el cliente ni para el coach. Solo sale **"Activar avisos"** cuando están apagados, y una nota si el navegador los bloqueó. Quien los quiera quitar lo hace en los ajustes del teléfono o del navegador.
- **Si el cliente los apaga desde los ajustes,** al volver a la app o abrirla le aparece otra vez la pantalla obligatoria de activar. Eso ya lo hacía `FirstRun`: revisa al abrir y cada vez que la app vuelve a primer plano.
- Archivo: `ActionsBar.tsx`. Revertir: restaurar del commit `7bdfbcd`.

## 2026-10-28 (noche) - Agenda por días, avisos que se cumplen, vídeo destacado, plan mensual, bienvenida obligatoria, respuestas de Jeff y avisos en computador
Pedidos de Cristian tras probar producción. Solo en `bloque-hoy` (Vercel); NO en `main`.
- **Agenda del coach (celular/tableta):** no se podía cambiar de día; se quedaba en el día actual. Había dos fallos de CSS: la clase del día elegido no coincidía y la regla general `.today{display:grid}` dejaba siempre visible el día de hoy. Ahora cada pestaña muestra su día y lleva el número de horarios publicados. Archivos: `coach.css` y `AgendaView.tsx`.
- **"Jeff te está esperando" en Hoy:** cada aviso se marca solo como hecho ("Reporte enviado", "Rutina hecha", "Nutrición marcada"). Cuando el cliente cumple todo, la fila pasa a "Listo: cumpliste lo que Jeff te pidió" y se pliega. Archivo: `HoyView.tsx`.
- **Vídeo del día / de la semana:** en Material del coach hay un panel arriba con "Subir vídeo del día", "Subir vídeo de la semana" y "Quitar", y muestra cuál está activo. El vídeo queda destacado en Hoy apenas termina de subir. Antes solo se podía con la estrella de cada vídeo y no se encontraba. Archivos: `MaterialView.tsx`, `useSaveMaterial` y `coach.css`.
- **Plan mensual (30 días):**
  - `clients.plan_since` se pone solo al asignar o cambiar el plan.
  - Al vencer, el plan no se quita solo.
  - El panel de Jeff muestra la tarjeta "Planes mensuales" (vencidos y los que vencen en 3 días o menos) con "Renovar 30 días" y "Quitar plan".
  - En Avisos sale "N planes mensuales vencidos".
  - En la ficha se ve cuándo vence el plan.
  - La tarea de la mañana le manda a Jeff una notificación por cada vencimiento; esto solo funciona en Netlify, porque el cron apunta allí.
  - Los clientes que ya tenían plan empiezan a contar desde su activación o desde hoy.
  - Archivos: `PlansDueCard.tsx`, `lib/planmonth.ts` y `api/cron/reminders`.
- **Bienvenida:**
  - Ya no hay botón "Saltar".
  - El personaje alterna gestos cada 2,5 s: en los paneles, gesto del tema y señalar en bucle; saludo y quieto; músculo y quieto; celebra, quieto y celular.
  - "Tu punto de partida" pide peso (kg) y estatura (acepta 1,70 o 170), es obligatorio y sale para todos; se quitó la cintura.
  - Se guarda en la ficha y Jeff lo ve junto al nombre. Si el plan incluye Progreso, también queda como medición del día.
  - Archivos: `Onboarding.tsx` y `portal.css` (`.gd-swap`).
- **Respuestas de Jeff a un entrenamiento:**
  - Salen en Hoy como aviso aparte: "Jeff respondió a tu entrenamiento de torso y brazos · martes 27", con el texto y el audio. Aparecen aunque Jeff responda al día siguiente.
  - No se responden: el cliente toca "Marcar como visto". Se muestran las de las últimas 2 semanas.
  - Al cliente le llega una notificación cuando Jeff responde.
  - En la revisión, Jeff ve "El cliente ya lo vio / aún no lo ve".
  - Archivos: `HoyView.tsx`, `lib/fetchers.ts`, `RecentWorkouts.tsx` y `api/push/feedback`.
- **Jeff cancela una sesión:** ya podía hacerlo con la ×. Ahora puede escribir un motivo opcional y al cliente le llega una notificación ("Jeff canceló tu sesión… Reserva otro horario"). El horario queda libre para agendar a alguien más. Archivos: `AgendaView.tsx` y `api/push/booking-cancel`.
- **Notificaciones en computador:**
  - En el computador ya no bloquean la app: sale "Seguir sin avisos en este computador", que se recuerda en ese navegador. En el celular siguen siendo obligatorias.
  - Si fallan, se explica por qué y salen los pasos para Chrome o Safari en Mac.
  - `enablePush` tiene límite de tiempo y, si había una suscripción vieja hecha con otra clave, la rehace.
  - Archivos: `FirstRun.tsx`, `lib/push-client.ts` y `ActionsBar.tsx`.
- **Migración `0038_start_point_feedback_plan_month.sql` (CORRERLA ANTES; sin ella fallan Hoy y Clientes en Vercel).** Prueba nueva: `rls_month.sql`.
- Revertir: ver la cabecera de la migración y restaurar los archivos del commit `8377db1`.

## 2026-10-28 (tarde) - PUBLICACIÓN A PRODUCCIÓN (Netlify): `bloque-hoy` → `main` en un solo bloque
- Autorizado por Cristian ("fusiona"). `main` estaba en `2f2f1d8` (25-oct, migración 0027). Entran 65 cambios: las migraciones 0028-0037 ya estaban corridas en la base compartida y todo se probó antes en Vercel.
- Antes de fusionar se confirmaron:
  - Variables de Netlify: Bunny, `NEXT_PUBLIC_REQUIRE_INSTALL=1`, VAPID propias de Netlify, sin `NEXT_PUBLIC_APP_NAME`.
  - `0037` (`send_nudge`) presente.
  - Las 4 tareas de recordatorios apuntan a Netlify.
  - Los 4 chequeos OK.
- Después de fusionar, programar en Supabase `yeffitnes-videos` (§2) y `yeffitnes-despierta` (§3c) de `docs/PASO_A_PRODUCCION.md`.
- Revertir: en Netlify → Deploys, publicar de nuevo el deploy anterior ("Publish deploy", sin compilar ni gastar créditos). En git, `main` puede volver a `2f2f1d8`.

## 2026-10-28 (tarde) - Activar avisos desde la pantalla, salir rápido, consejo de repeticiones y avisos que llevan al sitio
Pedidos de Cristian.
- **Pantalla de notificaciones obligatorias:**
  - El botón **"Activar notificaciones"** aparece siempre, también si el teléfono las tenía bloqueadas, y el personaje también las activa al tocarlo.
  - Si el teléfono ya no deja preguntar, salen los pasos para Ajustes y "Ya las activé en Ajustes" queda como opción secundaria.
  - Archivos: `FirstRun.tsx` y `portal.css` (`.nf-guide`, `.nf-again`).
- **Cerrar sesión rápido:**
  - Se cierra desde el teléfono, ya no pasa por el servidor de la app: espera máx. 1,2 s a Supabase, borra la sesión y va a la entrada.
  - Componente nuevo `SignOutButton.tsx`, usado en `ProfileMenu`, `PortalNav`, el layout del coach y `FirstRun`.
- **Rango de repeticiones:**
  - Se quitó el texto fijo bajo las series, que en el teléfono se veía montado porque cada palabra en negrilla quedaba como una columna.
  - Ahora es un aviso corto que se va solo y se cierra con un toque. Al abrir el ejercicio (una vez al día) dice: "Haz tus 4 series con 60 kg buscando entre 10 y 12 repeticiones… si tienes dudas, pregúntale a Jeff" (9 s).
  - Después de guardar una serie fuera del rango, sale el consejo de subir o bajar el peso (7 s).
  - Archivos: `HoyView.tsx` (`RepTip`), `lib/progression.ts` y `portal.css` (`.rep-pop`).
- **Avisos y notificaciones que llevan al sitio:**
  - "Aún no envías tu reporte de hoy" abre y despliega el reporte en Hoy.
  - Las notificaciones del teléfono van a `/inicio#reporte`, `#rutina` o `#nutricion` según el caso: Jeff te espera, recordatorio del reporte, "hoy toca entrenar".
  - En "Jeff te está esperando" hay botones: "Hacer mi reporte", "Ir a mi rutina", "Marcar mi nutrición".
  - Archivos: `lib/focus.ts` (nuevo), `QuickRow` (`anchor`), `ReportCard`, `HoySide`, `ActionsBar`, `api/push/nudge` y `api/cron/reminders`.
- Sin migración.
- Revertir: restaurar esos archivos del commit `bc6f359` y borrar `SignOutButton.tsx` y `lib/focus.ts`.

## 2026-10-28 - Primera apertura: servidor despierto y menos llamadas al servidor
- **Pedido de Cristian:** la segunda apertura ya es inmediata, pero la primera seguía tardando cerca de 10 s, sobre todo pensando en Netlify. Medido: en Netlify, despertar el servidor tarda unos 3,3 s, frente a 0,25 s cuando ya está despierto.
- **Mantener despierto:** ruta nueva `/api/ping`, que no toca la base y queda fuera del middleware. Una tarea de Supabase (pg_cron) la llama cada 5 min de 5 a. m. a medianoche, hora de Colombia. Costo estimado en Netlify: unos 3 créditos al mes. El SQL está en `docs/PASO_A_PRODUCCION.md` §3c; no se activa solo.
- **Menos llamadas al servidor en cada apertura:**
  - `/api/video/config` ahora es fija al publicar y sale del CDN. Si cambian las claves de Bunny, hay que volver a publicar.
  - El reenlace de avisos del teléfono (`resyncPush`) se hace solo si cambió la cuenta o el dispositivo, o una vez al día. Antes eran dos llamadas en cada apertura.
- **Panel de Jeff:** el perfil y el conteo de clientes se piden a la vez (`app/coach/layout.tsx`).
- Revertir:
  - Borrar `app/api/ping` y quitar `api/ping|` del matcher de `middleware.ts`.
  - Volver a `force-dynamic` en `app/api/video/config/route.ts`.
  - Restaurar `lib/push-client.ts`, `ActionsBar.tsx`, `FirstRun.tsx` y `app/coach/layout.tsx` del commit `6b5d5a8`.
  - Detener la tarea: `select cron.unschedule('yeffitnes-despierta');`.

## 2026-10-28 - La app abre más rápido
- **Pedido de Cristian:** la app tardaba unos 10 s en abrir.
- **Causas y cambios:**
  - **Pantalla vacía hasta cargar todo el código:** con "obligar a instalar" activo, la app mostraba una pantalla vacía hasta que el teléfono descargaba y arrancaba todo el código. Ahora se ve de una y el aviso de instalar sale encima solo si hace falta (`InstallGate.tsx`).
  - **Hoy llega ya dibujado:** el servidor lee la rutina y los registros al abrir y "Hoy" llega listo, sin esperar los viajes del teléfono a la base. El perfil y la ficha se piden a la vez (`app/inicio/layout.tsx`, `lib/session.ts`, `lib/fetchers.ts` nuevo, `Providers.tsx`).
  - **Hora de Colombia en el servidor:** el servidor usa la hora de Colombia para que la fecha coincida con la del teléfono (`app/layout.tsx`).
  - **Conexión anticipada:** la conexión con la base se abre desde el primer instante (`preconnect`).
  - **Archivos guardados en el teléfono:** los archivos fijos de la app (código con versión en el nombre, logos e iconos) quedan en el teléfono, así la segunda apertura no los descarga otra vez. Las pantallas y los datos siempre vienen de internet (`public/sw.js`).
- Sin migración.
- Revertir: restaurar esos archivos del commit anterior a este; en `sw.js`, quitar el bloque `fetch` y las cachés se borran solas al publicar.

## 2026-10-27 (noche) - "Avisar" arreglado: el aviso queda guardado y el cliente lo ve en Hoy
- **Problema que reportó Cristian:** tocaba "Avisar" y al cliente no le llegaba nada; al volver a entrar aparecían otra vez todos los botones. Causa: el aviso solo existía como notificación del teléfono (si el cliente no tenía avisos activos en esa dirección, no llegaba a ningún lado) y dependía de una llamada al servidor; si esa llamada fallaba, no quedaba guardado y el botón volvía.
- **Ahora:**
  - El aviso se guarda primero en la base desde el navegador de Jeff (`send_nudge`). La notificación del teléfono va después y, si falla, el aviso igual queda.
  - El cliente ve sus avisos de hoy en su pantalla **Hoy** como "Jeff te está esperando" con el texto del aviso, tenga o no notificaciones activas.
  - El mensaje de confirmación de Jeff dice si le llegó al teléfono o solo quedó en la app.
- **Migración `0037_nudges_in_app.sql` (correrla ANTES de probar; sin ella "Avisar" dice "No pudimos guardar el aviso").** Prueba ampliada en `rls_nudges.sql`.
- Archivos: `lib/nudges.ts` (nuevo, textos), `lib/queries.ts`, `app/api/push/nudge/route.ts`, `HoyView.tsx`.
- Revertir: cabecera de la migración y restaurar esos archivos del commit `a0c1214`.

## 2026-10-27 (noche) - Avisar desde Seguimiento, actividad solo de hoy y vídeo en el objetivo
- **Seguimiento de hoy:** en los filtros "Sin nada hoy", "Sin reporte", "Sin entrenar" y "Sin nutrición" aparece el botón **"Avisar"** junto a Escribir. Un toque le envía al cliente un aviso automático según el filtro; por ejemplo: "Jeff está esperando tu reporte de hoy…". Es una vez por tipo y día, y luego sale "Avisado". En "Por escribir" solo queda Escribir.
- **Actividad:**
  - "Tiempo real" muestra solo lo de hoy, y la actividad de más de 24 h se borra sola.
  - La tarjeta "Reciente" pasa a ser **"Actividad de tus clientes" de hoy**: una fila por cliente que se despliega con lo que hizo (entrenamiento con esfuerzo, nutrición, reporte) y la hora.
- **Objetivo actual:** Jeff puede subir un vídeo junto al objetivo, en la ficha → Resumen, y verlo, cambiarlo o quitarlo. El cliente lo ve con "Ver el vídeo de tu coach" en Hoy y en Objetivos.
- **Migración `0036_nudges_activity_objective_video.sql` (correrla ANTES; sin ella fallan Clientes y el portal en Vercel).** Incluye la tabla `nudges`, `nudge_targets()`, el nuevo `activity_feed` y la columna `clients.objective_video_id`; ese vídeo solo puede ser de ese cliente. Prueba nueva: `rls_nudges.sql`. Ruta nueva: `/api/push/nudge`.
- Revertir: ver la cabecera de la migración; restaurar `FollowUp.tsx`, `DashboardView.tsx`, `ClientFicha.tsx`, `HoySide.tsx`, `lib/queries.ts`, `app/inicio/layout.tsx` y `app/api/video/play` del commit `34ba461`.

## 2026-10-27 (noche) - Seguimiento de hoy: lo pendiente en gris
- Pedido de Cristian: en "Seguimiento de hoy" lo que el cliente aún no hace (Entreno, Nutrición, Reporte) ya no va en rojo, que confundía con "hecho". Ahora va en gris suave; lo hecho sigue en negro con chulito.
- Archivo: `coach.css` (`.fu-pill.missing`). Revertir: color `var(--accent)` y borde `rgba(212,26,64,.4)`.

## 2026-10-27 (noche) - Recorrido: primero el gesto, después señala
- Pedido de Cristian: en cada panel el personaje primero hace el gesto del tema (mancuerna, sentadilla, planilla, cronómetro, libro, celular) y a los 2,6 s señala el panel en el menú, que es lo que queda si el cliente se demora leyendo.
- Archivo: `Onboarding.tsx`. Revertir: restaurar del commit `e1c412d`.

## 2026-10-27 (noche) - Recorrido con un gesto distinto en cada panel
- **Poses nuevas del personaje:**
  - Planilla (`clipboard`): la sostiene y mira.
  - Cronómetro (`stopwatch`): lo levanta y la aguja gira.
  - Celular (`phone`).
  - Libro (`study`): lee con la cabeza inclinada.
  - Señalar abajo con la mano izquierda (`down-left`).
- **Recorrido (pedido de Cristian):**
  - En cada panel primero señala y a los 2 segundos cambia al gesto del tema.
  - Hoy: curl con mancuerna. Mi plan: sentadilla. Agenda: planilla. Progreso: cronómetro. Material: libro. Mensajes: celular.
  - En el celular, para los paneles de la izquierda (Hoy, Plan, Agenda) el personaje va a la izquierda y señala con la mano derecha. Para los de la derecha (Progreso, Material) se pasa al otro lado y señala con la izquierda.
  - Bienvenida: saluda. Punto de partida: saca músculo. Llamada: celebra.
- **Error corregido:** si el panel a señalar no se encontraba (por ejemplo, Mensajes), la burbuja del recorrido quedaba fuera de la pantalla y no se podía tocar "Siguiente". Ahora se centra bien.
- Probado en un celular simulado (390 px) recorriendo los 6 paneles.
- Archivos: `Guide.tsx`, `Onboarding.tsx`, `portal.css`. Revertir: restaurar del commit `b1adc17`.

## 2026-10-27 (noche) - Personaje sin saturar
- Pedido de Cristian: dentro de los paneles vuelve **solo la carita** ("Falta poco" y "Día completado").
- El cuerpo completo queda para:
  - La bienvenida y el recorrido, que cambian de pose en cada paso.
  - El aviso "Primer paso: agenda tu llamada".
  - La pantalla de notificaciones.
- **Nuevo:**
  - En la tarjeta "Próxima sesión" de Hoy, el personaje saluda pequeño en la esquina cuando hay una sesión reservada.
  - Al confirmar una reserva en Agenda, celebra junto al mensaje "Reservaste el…".
- Archivos: `LockedPanel.tsx`, `DayDone.tsx`, `HoySide.tsx`, `AgendaClientView.tsx`, `portal.css`. Revertir: restaurar del commit `aaaaca2`.

## 2026-10-27 (noche) - El personaje reacciona a lo que muestra
- Pedido de Cristian: que el personaje use el gesto que va con cada momento.
- **Bienvenida:**
  - Saluda al entrar, saca músculo en "Tu punto de partida" y celebra en "Agenda tu llamada".
- **Recorrido:**
  - En cada panel primero señala el menú y, a los 2 segundos, hace el gesto del tema.
  - Hoy: curl con mancuerna. Mi plan: saca músculo. Agenda: saluda. Progreso: sentadilla. Material: sigue señalando. Mensajes: saluda.
- **Resto de la app:**
  - Paneles "Falta poco": rutina con mancuerna, nutrición tomando agua y reporte señalando el botón.
  - "Día completado": el personaje celebra.
- Archivos: `Onboarding.tsx`, `LockedPanel.tsx`, `DayDone.tsx`, bloque "Día completado con el personaje" en `portal.css`. Revertir: restaurar esos archivos del commit `0932f4d`.

## 2026-10-27 (noche) - Personaje v3: ropa estilo ilustración
- Siguiendo la imagen de referencia de Cristian:
  - Contorno negro en toda la ropa.
  - **Chaqueta** abierta con capucha (forro rojo), franjas rojas técnicas, cordones de capucha con puntas rojas, mangas con franja y puños y borde acanalados.
  - **Camiseta** interior de malla con escudo "Y" y cuello rojo.
  - **Pantalón** deportivo ancho y recto, con doble franja roja, pliegues y pretina acanalada con cordón.
  - **Tenis** más robustos: suela blanca gruesa, capellada roja y cordones.
  - Reloj rojo.
- La cabeza y la cara no cambian; todas las poses y animaciones siguen funcionando.
- Archivo: `components/portal/Guide.tsx` (`Torso`, `Arm`, `Leg`, `Hips`, `Shoe`). Revertir: restaurar `Guide.tsx` del commit `4b0ab93`.

## 2026-10-27 (noche) - Personaje: jogger holgado
- Pedido de Cristian: un jogger con más estilo y algo holgado.
  - Muslo ancho que se angosta hacia el tobillo, con tiro un poco bajo.
  - Puño elástico acanalado recogido sobre el tenis.
  - Pliegues en muslo y pantorrilla, franja roja lateral, bolsillos.
  - Pretina con cordón blanco de puntas rojas.
- Color gris carbón (antes casi negro, se perdía contra la camiseta).
- La sentadilla y el salto siguen funcionando: el jogger se dobla con la rodilla.
- Archivo: `components/portal/Guide.tsx` (`Leg`, `Hips`). Revertir: restaurar `Guide.tsx` del commit `b6d5f54`.

## 2026-10-27 (noche) - Personaje guía v2
- Mezcla del primer personaje con la propuesta de Cristian.
  - **Se conserva del primero:** la cabeza con solo la cinta, los ojos blancos, las mejillas y la sonrisa fija; al hablar la sonrisa solo se mueve un poco, no se abre.
  - **Se toma de la propuesta:** ropa deportiva (camiseta con cuello en V, franjas y escudo "Y", jogger con franja), codos y rodillas articulados, tenis blancos y rojos, reloj y accesorios.
  - **Se quitó:** que siga el ratón, la boca que se abre, el moño de la cinta y los colores fuera de la marca (cian y verde).
- Poses nuevas además de las anteriores: saca músculo (`flex`), curl con mancuerna (`workout`), toma agua (`hydrate`) y sentadilla (`squat`, con los tenis fijos en el piso). El saludo ahora mueve el antebrazo, y los brazos levantados ya no se esconden detrás de la cabeza.
- Archivos: `components/portal/Guide.tsx` (reescrito, misma forma de uso) y el bloque "Personaje guía v2" de `portal.css`.
- Revertir: restaurar ambos del commit `3021d90`.

## 2026-10-27 (noche) - Tarjetas que se pliegan, plan junto al nombre y SQL de cuentas de prueba
- **Hoy (cliente):** al terminar el entrenamiento, la tarjeta se pliega en un resumen: rutina completada, series, esfuerzo y el comentario de Jeff si hay. "Ver detalle" la despliega y "Editar" la abre para cambiarla; "Plegar" la vuelve a cerrar. Lo mismo con la nutrición de hoy cuando todas las comidas están marcadas.
- **Ficha del cliente (Jeff):** el plan ya no está escondido en Resumen. Sale arriba, junto al nombre: un botón "Plan Esencial ▾" que se cambia con dos toques. Si el cliente no tiene plan, el botón sale resaltado como "Asignar plan" y dice cuándo pidió acceso. Resumen queda más corto.
- **`docs/SQL_CUENTAS.md`:** SQL para **reiniciar** una cuenta como recién registrada y para **borrar** una cuenta. Probados en la base local; no tocan la cuenta del coach.
- Archivos: `HoyView.tsx`, `HoySide.tsx`, `ClientFicha.tsx`, bloques nuevos al final de `portal.css` y `coach.css`. Sin migración.
- Revertir: restaurar esos archivos del commit `1d73c83`.

## 2026-10-27 (noche) - Rango de repeticiones con sugerencia de peso
- Decisión de Cristian: las series son fijas y las repeticiones pueden ser un **rango**. Jeff lo escribe en la rutina como "8-12" (o "8 a 12"). Sin migración: la app entiende el texto.
- **Cliente:**
  - En cada ejercicio con rango ve la regla: "Rango 8 a 12. Si pasas de 12, sube el peso; si no llegas a 8, bájalo".
  - Al guardar una serie fuera del rango le sale un consejo una sola vez (el de la última serie), sin bloquear nada.
  - Con rango, la casilla de repeticiones ya no viene llena: escribe lo que hizo de verdad.
- **Jeff:** en la revisión del entrenamiento (pestaña Hoy de la ficha e historial), bajo cada ejercicio sale "Recomendado: subir el peso" o "bajar", con el motivo y un botón "Subir a 62,5 kg" que cambia el peso del plan del cliente. Él decide.
- **Reglas (PROPUESTA, en `lib/progression.ts`):**
  - Subir: la mitad o más de las series pasaron del máximo, o todas llegaron al máximo, o el esfuerzo fue 4/10 o menos sin quedarse corto.
  - Bajar: la mayoría de las series quedó bajo el mínimo.
  - Estar en los extremos del rango (8 o 12) está bien.
  - Pasos de peso: 2,5 kg, o 1 kg si el peso es menor de 20 kg.
- Revertir: borrar `lib/progression.ts` y restaurar `HoyView.tsx`, `RecentWorkouts.tsx`, `RoutineForm.tsx` y `lib/queries.ts` del commit `41c944f`; quitar los bloques "Rango de repeticiones" de `portal.css` y "Sugerencia de peso" de `coach.css`.

## 2026-10-27 (noche) - Notificaciones sí o sí, primera llamada obligatoria y personaje guía con cuerpo
- **Notificaciones:** se revisó por qué no salió la pantalla en el teléfono de Cristian: ese teléfono ya tenía avisos activados (de otra cuenta), así que la app los pasa a la cuenta nueva y no pide nada; es lo correcto. Se cerraron los huecos:
  - Mientras la app revisa, no se puede tocar nada.
  - iPhone o Android en el navegador sin la app instalada (ahí no hay avisos): ahora sale "Instala la app para seguir", con los pasos.
  - Avisos activados en el teléfono: se asocian siempre a la cuenta que entra.
  - El cliente ya no puede apagar los avisos desde el menú de arriba.
  - Probado en el computador con 5 casos simulados (celular nuevo, avisos bloqueados, iPhone sin instalar, teléfono con avisos ya activos y computador sin soporte).
  - **Error encontrado y corregido antes de subir:** la primera versión de este cambio rompía el portal al cargar en el servidor.
- **Primera llamada (decisión de Cristian):** todo cliente agenda primero su llamada con Jeff; la rutina y la nutrición llegan después.
  - La bienvenida lo explica en 3 pasos y termina en "Elegir mi horario", sin "Más tarde". "Saltar" lleva directo a ese paso.
  - Mientras no haya agendado ni tenga rutina, arriba sale "Primer paso: agenda tu llamada con Jeff".
  - Hoy, Mi plan, Nutrición y el Reporte muestran el panel **"Falta poco: Jeff creará tu rutina/nutrición para ti"**: mismo diseño del candado, sin candado. Muestra "Agendar mi llamada" o la fecha de la llamada ya agendada.
- **Personaje guía:**
  - Ahora tiene cuerpo, brazos, piernas y tenis.
  - Parpadea, respira, gira la cabeza y mira a los lados.
  - Saluda con la mano (pantalla de avisos, bienvenida y aviso de la llamada), señala el panel del menú en el recorrido y celebra con los brazos arriba en el paso de la llamada.
  - Aparece de un salto en cada paso y los textos entran con animación suave.
  - Su cara sale también en los paneles "Falta poco".
  - Diseño provisional (`components/portal/Guide.tsx`).
- Archivos: `FirstRun.tsx`, `Guide.tsx`, `Onboarding.tsx`, `LockedPanel.tsx` (`PlanWait`, `FirstCallBanner`), `HoyView.tsx`, `HoySide.tsx`, `MiPlanView.tsx`, `ActionsBar.tsx`, `lib/queries.ts` (`useFirstCall`), `app/inicio/layout.tsx`, `portal.css`. Sin migración.
- Revertir: restaurar esos archivos del commit `de32a6f`.

## 2026-10-27 - Documentos y limpieza para la próxima salida a main
- `docs/PRODUCT_BLUEPRINT.md`: copia del blueprint v1 dentro del repo (pedido de Cristian). `docs/BLUEPRINT_GAPS.md` gana las decisiones del 27-oct y la propuesta de rango de repeticiones (sin construir). `docs/FUTURO_MULTICOACH.md`: plan para vender la app a otros coaches (solo planeado).
- `docs/PASO_A_PRODUCCION.md`: migraciones 0032 a 0035, quinta tarea programada (`yeffitnes-videos`) y §10 "Próxima salida a main" paso a paso. `docs/HANDOFF.md` actualizado.
- Se quitó `/zz-test` (página de prueba del micrófono que quedaba publicada).
- Bloqueos: el contenido borroso de los paneles bloqueados se ve un poco más.
- Revertir: borrar los documentos nuevos; restaurar `app/zz-test/page.tsx` del commit `93cebbd`.

## 2026-10-27 - Material: vídeo privado y vídeo del día o de la semana en Hoy
- Jeff elige **YouTube o Privado** al crear un vídeo en Material. El privado se sube desde la app en segundo plano (hasta 15 min), queda como borrador mientras sube y **se publica solo al terminar**. Solo lo ven los clientes cuyo plan incluye ese material.
- La estrella ahora pregunta: **Vídeo del día** (se ve en Hoy hasta la medianoche) o **Vídeo de la semana** (7 días). El cliente ve "Vídeo del día" o "Vídeo de la semana" en Hoy y en Material. Los destacados que ya existían siguen sin vencimiento.
- Un vídeo subido se considera huérfano a las **3 h** (antes 30 min), para no borrar a mitad de camino un vídeo largo de Jeff.
- **Migración `0035_material_private_video.sql` (correrla en Supabase ANTES de subir este código).** Mantiene compatibles las llamadas del código viejo de `main`. Pruebas: nueva `rls_matvideo.sql`; `rls_videodiscard.sql` ajustada a las 3 h.
- Archivos: `MaterialView.tsx`, `MaterialClientView.tsx`, `HoySide.tsx`, `lib/queries.ts`, `lib/upload-video.ts`, `lib/upload-manager.tsx`, `app/api/video/upload-url` y `play` (`?material=`), estilos "Material: vídeo privado" al final de `coach.css`.
- Revertir: ver la cabecera de la migración; restaurar esos archivos del commit `a2cfa31`.

## 2026-10-27 - Notificaciones obligatorias y bienvenida interactiva con personaje guía
- Decisión de Cristian: al entrar, el cliente **tiene que activar las notificaciones** (pantalla que no se puede saltar; si las bloqueó, explica cómo activarlas en iPhone o Android y vuelve a revisar al regresar a la app). Aplica también al cliente sin plan, para que le llegue "Tu plan está activo". Si el teléfono no admite avisos, o aún no hay claves VAPID, no se bloquea.
- Después, con el plan activo, viene la **bienvenida interactiva**: un personaje guía recorre los paneles reales (los ilumina en el menú: Hoy, Mi plan, Agenda, Progreso, Material, Mensajes), y al final pide punto de partida (peso y cintura), **consentimiento de fotos de progreso** y la llamada con Jeff. Se puede saltar.
- El personaje es una **propuesta provisional** en la marca (`components/portal/Guide.tsx`); el diseño definitivo sigue NO DEFINIDO y se cambia solo en ese archivo. Textos = PROPUESTA.
- Archivos: `components/portal/FirstRun.tsx` (nuevo), `Guide.tsx` (nuevo), `Onboarding.tsx` (reescrito), `app/inicio/layout.tsx`, icono `send` en `Icon.tsx`, bloque "Primer arranque" al final de `portal.css`. Sin migración.
- Revertir: en `app/inicio/layout.tsx` volver a `<Onboarding />` en lugar de `<FirstRun />` y restaurar `Onboarding.tsx` del commit `a2cfa31`.

## 2026-10-27 - Cliente sin plan dentro de la app, con candados y "Solicitar acceso"
- Decisión de Cristian: el cliente que se registra **entra a la app** (antes quedaba en una pantalla aparte). Ve todos los paneles con el candado borroso del FeatureGate de DaniFit (en la marca) y arriba un aviso con el botón **"Solicitar acceso a Jeff"**.
- Al pedir acceso, a Jeff le llega un aviso push y en **Clientes** el cliente sale primero con "Pidió acceso · hoy · asígnale un plan". Se puede volver a avisar cada 12 h.
- Cuando Jeff le asigna el plan, al cliente le llega "Tu plan está activo" (una sola vez).
- `FeatureGate` ahora usa el mismo panel bloqueado: sin plan → "Solicitar acceso"; con un plan que no lo incluye → "Hablar con tu coach".
- Hoy, Agenda, Material y Objetivos muestran paneles bloqueados al cliente pendiente; Mi plan y Progreso usan el FeatureGate. Mensajes sigue abierto para el pendiente, solo texto (3 al día), para que Jeff pueda hablarle.
- `/pendiente` queda solo para cuentas **en pausa**.
- **Migración `0034_access_request.sql` (correrla en Supabase ANTES de subir este código).** Columnas nuevas en `clients` (`access_requested_at`, `activated_at`, `activation_notified_at`), `request_access()`, `activation_targets()` y un disparador al activar. Prueba nueva: `supabase/tests/rls_access.sql`.
- Archivos: `components/portal/LockedPanel.tsx` (nuevo), `components/FeatureGate.tsx`, `app/api/access/*` (nuevas), `app/inicio/layout.tsx`, `app/pendiente/page.tsx`, vistas del portal, `ClientsView.tsx`, `lib/queries.ts`, bloque "Bloqueo por plan" al final de `portal.css`.
- Revertir: ver la cabecera de la migración; en `app/inicio/layout.tsx` volver a `if (!client || client.status !== "active") redirect("/pendiente")`; restaurar `FeatureGate.tsx` y `app/pendiente/page.tsx` del commit `0fffddf`.

## 2026-10-27 - Borrado garantizado de los vídeos del reporte
- Reglas nuevas (decisión de Cristian): el vídeo se borra **32 h después de enviado si Jeff no lo ve** y **12 h después de que Jeff lo marca visto**. Antes: 7 días y 24 h.
- **Migración `0033_report_video_expiry.sql` (correrla en Supabase ANTES de subir este código a producción).** Cambia los plazos en `submit_report` y `review_report` (mismas firmas: `main` sigue funcionando), ajusta los vídeos ya subidos y crea las funciones de la tarea programada (validan la clave del cron).
- Nueva ruta `/api/cron/purge-videos`: la llama una tarea programada cada hora y borra en Bunny los vídeos vencidos y los huérfanos aunque Jeff no abra la app. **Hay que programarla** (paso en `docs/PASO_A_PRODUCCION.md` §2). El borrado al abrir Reportes sigue como respaldo.
- Jeff ve en Reportes y en la pestaña Hoy cuándo se borra cada vídeo; al marcar visto le sale "El vídeo se borrará en las próximas 12 horas". El cliente ve la regla en su tarjeta de reporte.
- Prueba nueva: `supabase/tests/rls_videoexpiry.sql` (sin clave o con clave mala no se lista ni se borra nada; un vídeo en uso nunca es huérfano).
- Revertir: ver la cabecera de la migración; borrar `app/api/cron/purge-videos/`; quitar `videoExpiry` y `deleteAfter` de `lib/queries.ts`, `ReportsView.tsx` y `TodayCard.tsx`; desprogramar la tarea (`select cron.unschedule('yeffitnes-videos');`).

## 2026-10-27 - Mensajes del cliente: 3 textos, 1 foto y 1 vídeo al día
- Decisión de Cristian: que no se vuelva un chat. El cliente envía al día (hora de Bogotá) **máx. 3 mensajes de texto, 1 foto y 1 vídeo; nunca audio**. Jeff escribe sin límite (texto, foto, vídeo, audio, YouTube). El reporte diario va aparte y no cuenta.
- Se quitó la regla anterior ("3 sin leer" y "12 al día"): ahora el cupo no se reinicia cuando Jeff lee.
- **Migración `0032_client_message_quota.sql` (correrla en Supabase ANTES de subir este código a producción).** Recrea `send_message` con la misma firma.
- Pantalla de mensajes del cliente: muestra cuánto le queda hoy y apaga Foto o Vídeo cuando ya los usó. Prueba de ataque actualizada en `rls_messages.sql` (incluye que el cliente no puede enviar audio).
- Revertir: volver a ejecutar el bloque `send_message` de `0028_messages_board.sql`; en `ThreadView.tsx` volver a `MAX_UNREAD` (commit `4d1e343`).

## 2026-10-26 - Cruce del blueprint con la app
- Nuevo `docs/BLUEPRINT_GAPS.md`: tabla de qué pide el Product Blueprint v1, qué existe en `bloque-hoy`, qué cambió por decisiones posteriores y qué falta. Solo documentación; se verificó leyendo código y migraciones, sin abrir la app con datos reales.
- Revertir: borrar `docs/BLUEPRINT_GAPS.md`.

## 2026-10-26 - HANDOFF: inventario de lo construido y lo que falta
- `docs/HANDOFF.md` gana la sección 9b (construido, faltante, decisiones de Jeff, deuda técnica y pre-lanzamiento), tomada de `CONTEXT.md` y `PROJECT_STATE.md`. No es una auditoría contra el blueprint. Solo documentación. Revertir: borrar esa sección.

## 2026-10-26 - HANDOFF: dónde está el plano
- `docs/HANDOFF.md` gana la sección 1b (mockups, blueprint, contexto y qué documentos están desactualizados). Solo documentación. Revertir: borrar esa sección.

## 2026-10-26 - Documento de traspaso
- Nuevo `docs/HANDOFF.md` (estado, reglas fijas, entornos Netlify/Vercel/Supabase, vídeos, trampas, pendientes y cómo arrancar un chat nuevo) y `CLAUDE.md` que lo apunta; `AGENTS.md` lo pone primero. Solo documentación.
- Revertir: borrar `docs/HANDOFF.md` y `CLAUDE.md`, y la primera frase añadida en `AGENTS.md`.

## 2026-10-26 - Portal del cliente: sin verde y sin desbordes
- Cliente y coach en celular: ningún elemento puede ensanchar su columna (`:where(.main *){min-width:0}`), que era lo que sacaba las tarjetas de Plan, Nutrición y Agenda por la derecha. No pude abrir esas pantallas con datos reales; solo reproduje el mecanismo en una página de prueba.
- Portal: se quitó el verde. "Reporte enviado" y "Día completado" llevan chip rojo con chulo blanco; "Completado", "Plan activo", sesión confirmada y "Enviado" van en negro/rojo.
- Revertir: borrar el bloque "Sin verde" al final de `portal.css`, la regla `:where(.main *)` de `coach.css`, y volver el color de `.mb-sent` en `messages.css` a `#1C9A5B`.

## 2026-10-26 - Dashboard: tarjetas fuera de pantalla en celular
- Causa: los filtros con desplazamiento de "Seguimiento de hoy" ensanchaban la columna de la cuadrícula. Ahora la cuadrícula usa `minmax(0, ...)` y las tarjetas no pueden ser más anchas que la columna.
- Revertir: borrar el bloque "Dashboard: ninguna tarjeta puede ensanchar la columna" al final de `coach.css`.

## 2026-10-26 - Dashboard: "Seguimiento de hoy"
- La tarjeta "Clientes por revisar" del dashboard se reemplaza por "Seguimiento de hoy": cada cliente activo con tres marcas (Entreno, Nutrición, Reporte) = hecho / falta, filtros (Por escribir, Sin nada hoy, Sin reporte, Sin entrenar, Sin nutrición, Al día) con su conteo, y botón Escribir. Solo cuenta lo que le corresponde a cada cliente: plan de entrenamiento activo, plan de nutrición activo, plan que exige reporte diario. La razón de atención anterior (días sin entrenar, entrenamientos sin revisar) sigue visible bajo el nombre.
- La 5.ª tarjeta ("Por escribirles hoy") lleva a esa tarjeta. Lógica en `lib/followup.ts` (sin migración).
- Revertir: volver a `DashboardView.tsx` y `DashKpis.tsx` del commit `bbb2a19`; borrar `lib/followup.ts` y `FollowUp.tsx`.

## 2026-10-26 - Hoy: "Entrenamientos anteriores" desplegable al final
- Al final de la pestaña "Hoy": lista desplegable de los entrenamientos anteriores (sin el de hoy), con cuántos están sin revisar; cada uno se abre para ver el detalle y revisarlo. `RecentWorkouts` gana las opciones `title`, `skipDate` y `collapsible`.
- Revertir: quitar la línea `<RecentWorkouts ... collapsible />` de `TodayCard.tsx`.

## 2026-10-26 - Hoy: pendientes de días anteriores y entrenamiento revisado
- La pestaña "Hoy" ahora muestra arriba "Por revisar de días anteriores" (entrenamientos completados sin revisar que no son de hoy), cada uno con su detalle, comentario y audio. Antes solo se veía el de hoy y desde el dashboard no se encontraba el de hace 2 días.
- Al guardar la revisión, el entrenamiento se pliega en una línea ("Ya lo revisaste..."), con botón "Ver o editar".
- El icono del reporte sobre la tarjeta oscura es ahora un chip claro (antes oscuro sobre oscuro).
- Revertir: quitar el bloque `oldPending`/`logOpen` de `TodayCard.tsx` y las reglas "Hoy: pendientes..." de `coach.css`.

## 2026-10-26 - Audio en el comentario del entrenamiento + más acentos oscuros
- Jeff puede dejar un audio (hasta 2 min) junto al comentario de un entrenamiento; el cliente lo oye en su pantalla "Hoy". El audio reemplazado o quitado se borra del almacenamiento con la limpieza de mensajes.
- **Migración `0031_workout_comment_audio.sql` (hay que correrla en Supabase ANTES de que funcione esta versión).** Añade `workout_logs.coach_comment_audio`, amplía `protect_coach_columns` (un cliente no puede escribirla) y recrea `review_workout(p_log, p_comment, p_audio)`. Prueba nueva: `supabase/tests/rls_commentaudio.sql` (encontró y cerró que el cliente podía escribir la columna).
- Hoy: reporte diario en tarjeta oscura con botones propios; iconos de marca en cada sección; mensajes con icono por tipo.
- Avatares de cliente en negro con aro rojo (dashboard, clientes, mensajes, reportes); agenda: sesión confirmada en negro; se quitó el verde de estados (Activo, Confirmada, origen en el historial, punto "tiempo real", "Enviado").
- Revertir: ver migración (instrucciones arriba) y el bloque "Acentos negros en clientes, agenda y estados" al final de `coach.css`.

## 2026-10-26 - Ficha del cliente: pestaña "Hoy"
- Nueva primera pestaña "Hoy" (abre por defecto) con lo del día: entrenamiento (con detalle y revisión), nutrición (comidas marcadas), reporte diario (comentario, vídeo, marcar visto) y mensajes de hoy (con vídeo). Cuatro indicadores arriba; lo hecho va marcado en rojo, sin verde. "Resumen" queda como antes, sin mezclar.
- Pestañas en celular: ya no se mueven arriba y abajo; estilo píldora con acento negro. Avatar y primer indicador con acentos negros.
- `components/coach/TodayCard.tsx` (nuevo; sin migración). `RecentWorkouts` exporta `Detail`.
- Revertir: quitar "Hoy" de `TABS` y la rama `tab === "Hoy"` en `ClientFicha.tsx`, y las reglas "Ficha del cliente" al final de `coach.css`.

## 2026-10-26 - Dashboard del coach interactivo
- Las tarjetas de arriba ahora se abren: Clientes activos, Entrenaron hoy (quiénes ya entrenaron y quiénes aún no), Nutrición hoy (quiénes completaron las comidas y a quién le falta), Revisiones pendientes (reportes diarios, mensajes sin leer y entrenamientos sin revisar juntos) y Clientes por revisar. Cada fila lleva a la ficha y tiene botón "Escribir" que abre el chat con ese cliente.
- `components/coach/DashKpis.tsx` (nuevo), `useTodayActivity` y `useNutritionClients` en `lib/queries.ts`. Sin migración: usa tablas existentes (activity_events, nutrition_plans).
- "Revisiones pendientes" antes contaba solo entrenamientos sin revisar; ahora suma reportes y mensajes.
- Revertir: restaurar el bloque `kpi-strip` de `DashboardView.tsx` (commit anterior `59b6f87`) y borrar `DashKpis.tsx`.

## 2026-10-26 - Cancelar subidas y Salir en celular
- Botón "Cancelar" en: lectura del vídeo, subida del reporte, subida de vídeo en mensajes y subida en segundo plano (coach). Cancelar corta la subida y borra el vídeo parcial en Bunny. Código `cancelled` en `lib/upload-video.ts` (`signal`).
- Cerrar sesión en celular: el círculo con las iniciales (junto al logo, cliente y coach) abre un menú con "Cerrar sesión" (`components/ProfileMenu.tsx`).
- Corrección iPhone instalado: el contenido queda debajo de la barra de estado (margen de zona segura arriba). Sin franja ni cabecera oscura (se probó y se descartó).
- Coach en celular: acentos negros como el panel del cliente (botones principales y sección activa en negro con brillo rojo suave; primera tarjeta del dashboard en negro). Extendido a chips de filtro activos (Todos, Pendientes...), pestañas de día de la agenda y "Hoy", conversación activa de la bandeja de mensajes, botones primarios de los diálogos y la tarjeta "Reportes diarios por revisar" del dashboard (`.card-dark`).
- Revertir: quitar el `signal` de `uploadVideo` y los botones; quitar `ProfileMenu` de `app/inicio/layout.tsx` y `app/coach/layout.tsx`; para los acentos, borrar el bloque "Celular" al final de `coach.css`.

## 2026-10-26 - Subida de vídeo en segundo plano (coach)
- El vídeo personalizado de un día se sube desde la raíz de la app (`lib/upload-manager.tsx`, montado en `Providers`): el coach puede cambiar de sección mientras sube. Un indicador fijo muestra el porcentaje, errores y "Listo". Al terminar asigna el vídeo solo.
- Mientras sube: pantalla encendida (Wake Lock, si el navegador lo soporta) y aviso al intentar cerrar la pestaña. No sobrevive a cerrar la app.
- No incluye aún el vídeo adjunto a mensajes (sigue ligado al envío).
- Revertir: en `TrainingTab` volver a `uploadVideo` local con estado `pct` (commit anterior `6719fe3`) y quitar `UploadProvider` de `Providers`.

## 2026-10-26 - Vídeos largos del coach sin recortar
- Coach: hasta 15 min y 1,5 GB, se sube tal cual (sin recorte ni recompresión; Bunny los procesa). Si pasa de 15 min se rechaza con mensaje, ya no abre el recortador (que tarda lo que dura el tramo).
- Archivos: `lib/upload-video.ts`, `TrainingTab`, `ThreadView`.
- Revertir: `MAX_COACH_VIDEO_SECONDS = 300`, `MAX_COACH_VIDEO_MB = 500` y quitar `maxSourceSeconds` en TrainingTab.

## 2026-10-26 - Vídeos del cliente más cortos
- Reporte y mensaje del cliente: máximo 20 s al enviar (antes 30). Se pueden elegir vídeos de hasta 60 s para recortarlos; uno más largo se rechaza al elegirlo, con un mensaje claro. El coach no cambia (hasta 300 s).
- Archivos: `lib/upload-video.ts` (`MAX_VIDEO_SECONDS`, `MAX_SOURCE_SECONDS`), `components/ui/useVideoPick.tsx` (`maxSourceSeconds`), `ReportCard`, `ThreadView`.
- Revertir: `MAX_VIDEO_SECONDS = 30` y quitar `maxSourceSeconds` de las dos llamadas a `useVideoPick`.

## 2026-10-26 - Prueba: selector de galería sin conversión (iPhone)
- `ReportCard`: el selector "Elegir de la galería" acepta tipos concretos (mp4, mov, m4v) en vez de `video/*`, para que el iPhone entregue el vídeo sin convertirlo. Experimento, solo se ve en Vercel hasta fusionar.
- Revertir: volver a `accept="video/*"` en el input `gallery` de `components/portal/ReportCard.tsx`.

Formato: fecha · título · qué y por qué · archivos/SQL · **cómo revertir**. Lo más reciente arriba.

## 2026-10-26 · Vídeos huérfanos: ya no quedan guardados ni gastan cupo (migración 0030)
- Problema: la subida anticipada del reporte creaba un vídeo en Bunny por cada intento; al cambiar de vídeo el anterior quedaba guardado y contaba para el límite de 5 al día ("ya subiste varios vídeos hoy"). Ahora: el vídeo se sube SOLO al enviar el reporte; si se cambia o se quita uno ya subido, o si la subida/el envío falla, se descarta al instante (`/api/video/discard` → Bunny + registro, libera el cupo); y cualquier huérfano de más de 30 min se borra cuando el coach abre Reportes (`/api/video/purge`).
- SQL `0030_discard_videos.sql`: `discard_video_upload`, `due_orphan_videos`, `_video_in_use`. Prueba nueva `rls_videodiscard.sql` (no descarta ajenos ni en uso; solo el coach lista huérfanos). Suite completa "TODO OK"; build compila. Sin probar con Bunny real.
- El reporte muestra una vista previa del vídeo elegido (miniatura, nombre, peso) y un botón para quitarlo.
- Revertir: `git revert` + `drop function public.discard_video_upload(text); drop function public.due_orphan_videos(); drop function public._video_in_use(text);`.

## 2026-10-26 · Se quita el aligerado automático de vídeos
- Los vídeos que caben en el máximo se suben tal cual (sin recomprimir): el aligerado añadía espera y no era necesario. Se mantiene el recorte solo cuando el vídeo se pasa del máximo. El cortador carga solo los metadatos (`preload="metadata"`) para gastar menos memoria con vídeos largos. Revertir: `git revert`.

## 2026-10-26 · Vídeos de galería: la espera ya no puede alargarse sin control
- Reporte de uso: un vídeo de la galería tardaba unos 10 min en quedar listo. Causa no confirmada (puede ser la conversión/descarga de iCloud que hace el propio teléfono al elegirlo, o el aligerado que añadí). Cambios: el aligerado tiene un tope de tiempo (1,6 × la duración + 12 s) y un botón "Subir sin optimizar"; si el vídeo deja de avanzar 8 s se corta solo y se sube el original; abortar ahora sí termina la operación (antes quedaba colgada). La pantalla de carga dice en qué fase va ("Leyendo…", "Optimizando… N %").
- Probado en Chromium: recorte de 6 s en 6,5 s; abortar a los 1,5 s corta en 1,5 s. Sin probar en teléfono real.
- Revertir: `git revert` del commit.

## 2026-10-26 · Hoy: el audio del coach se escucha en la fila del mensaje
- La fila "Mensaje de tu coach" de Hoy decía "Te envió una foto" para los audios. Ahora dice "Te envió un audio" y trae el reproductor dentro de la fila (más el texto, si lo hay). Revertir: `git revert`.

## 2026-10-26 · Menú del cliente otra vez oscuro; "Día completado" sobrio
- Se revierte el menú claro: vuelve el oscuro de marca (fijo a la ventana, con sus detalles). El logo vuelve a `/brand/logo.svg`.
- El aviso "Día completado" (y "Nutrición del día completada") era lo que saturaba el panel Hoy: el bloque negro pasó a una tarjeta blanca con borde fino, icono verde discreto y texto pequeño. Solo CSS al final de `portal.css`.
- Revertir: `git revert` del commit.

## 2026-10-26 · Audios del coach (migración 0029), menú y paneles más sobrios, vídeos pesados
- **Audio (migración 0029, HAY QUE CORRERLA ANTES DE USAR ESTA VERSIÓN):** el coach graba un audio (hasta 2 min) desde Mensajes; el cliente lo escucha en su tarjeta. Columna `messages.audio_path`, bucket privado `message-audio` (solo el coach sube; cada cliente oye los de su hilo), función `send_audio_message` (solo coach), limpieza a las 24 h de leído (como el resto), el tipo "audio" en la bandeja y en el aviso push. Hallazgo: la cabecera `Permissions-Policy` tenía `microphone=()`; ahora `microphone=(self)` (`next.config.mjs`). Pruebas: `rls_audio.sql` (cliente no envía ni sube audio, rutas ajenas, otro coach, Storage por cliente, basura y bandeja) y suite completa "TODO OK". Grabación probada en Chromium con micrófono simulado (3 s, 17 KB); no probada en Safari/iPhone real. El formato es mp4 donde el navegador lo permite, si no webm.
- **Menú lateral del cliente** más claro (fondo rosado muy suave, texto oscuro, fichas de icono, activo rojo) y logo oscuro; **paneles del cliente** con detalles más sutiles (fondo casi plano, pestaña roja pequeña, etiquetas tenues, sin degradado en títulos).
- **Vídeos de la galería:** ahora se ve "Leyendo tu vídeo…" mientras se abre; si dura ≤ 30 s pero pesa más de 30 MB se aligera antes de subir (se graba en tiempo real, máx. 30 s de espera, y sube mucho menos); bitrate 2 Mbps. Si es más largo, se abre el cortador. En iPhone, la espera previa a elegir ("Preparando…") la hace el propio sistema al convertir el vídeo y no se puede acelerar desde la app.
- Revertir: `git revert` del commit. Del audio: `alter table messages drop column audio_path;` + borrar el bucket y las políticas `msgaudio:*` + `drop function send_audio_message` y recrear `_purge_client_messages`/`list_threads` de 0028/0020.

## 2026-10-26 · Menú lateral del cliente: fijo de verdad y con más vida
- Causa probable de que el menú se moviera: `app/globals.css` tenía `html, body {overflow-x:hidden}` (hace del body un contenedor de scroll y rompe `position:sticky`); el arreglo anterior dependía del orden de los CSS. Ahora la regla global usa `body{overflow-x:clip}` y, además, el menú del cliente en escritorio (> 1020 px) es `position:fixed` (no depende de ningún contenedor) con `.main{grid-column:2}`.
- Más vida: línea de color en el borde, separador bajo el logo, etiqueta "Tu espacio", iconos en fichas con el activo en degradado rojo, desplazamiento al pasar el cursor y anillo en el avatar. Solo CSS al final de `portal.css`.
- Probado con una página simulada (scroll de 1200 px: el menú queda en top 0 y el contenido a 236 px); sin probar en el portal real ni en Safari.
- Revertir: `git revert` del commit.

## 2026-10-26 · Cortador de vídeo en un portal, escritorio del cliente con más detalle
- Error: el cortador se dibujaba dentro de la tarjeta del reporte; al estar la tarjeta recortada/animada, en el celular quedaba fuera del recuadro y en escritorio no se veía (parecía que no dejaba subir). Ahora se dibuja directamente en `document.body` (`useVideoPick`). Probado con un contenedor recortado a propósito; sin probar en Safari de escritorio ni en teléfono real.
- Los dos botones del reporte ("Elegir de la galería" / "Grabar ahora") ahora caben en pantallas angostas (cuadrícula de 2 columnas, texto recortado con puntos suspensivos).
- Recorte más robusto: si el navegador niega la reproducción con sonido (Safari) se graba sin audio en vez de fallar; si falla, el mensaje incluye la causa. Se aceptan vídeos sin tipo MIME si la extensión es de vídeo (mp4, mov, m4v, webm…).
- Portal del cliente (solo escritorio, ≥ 861 px; el celular no cambia): fondo con degradados suaves de marca, línea de acento bajo el título, títulos con degradado, pestañas de color en las tarjetas, etiquetas de sección como píldoras, filas rápidas con borde de color por estado y sombras más definidas. Solo CSS (final de `portal.css`).
- Revertir: `git revert` del commit.

## 2026-10-26 · Reporte diario: elegir vídeo de la galería y subida en segundo plano
- El selector del reporte forzaba la cámara (`capture`), por eso no dejaba elegir de la galería. Ahora hay dos botones: "Elegir de la galería" y "Grabar ahora". Si el vídeo se pasa de 30 s se abre el cortador.
- El vídeo empieza a subirse apenas queda listo (ya recortado), mientras el cliente escribe el comentario; "Enviar" solo espera si aún no terminó. Cambiar de vídeo reinicia la subida (el límite de 5 vídeos al día sigue vigente). Sin probar en teléfono real.
- Revertir: `git revert` del commit.

## 2026-10-26 · Recortar vídeos al subirlos (cliente y coach) y Bunny conectado en Vercel
- Si el vídeo se pasa del máximo (30 s cliente / 5 min coach) ya no se rechaza: se abre un cortador dentro de la app (vista previa, dos manijas y arrastre del tramo, máximo respetado) y el tramo se prepara en el teléfono (`lib/trim-video.ts`, canvas + MediaRecorder, sin librerías pesadas; deja ≤ 720p y ~2,5 Mbps, así que también sube más rápido). Pantalla de carga con el logo mientras se prepara. Usado en reporte diario, mensajes y vídeo de rutina del coach (`useVideoPick`, `VideoTrimmer`).
- Probado en Chromium (simulando celular): vídeo de 45 s recortado a 8 s y a 22 s, con audio, de 1080x1920 a 720x1280, de 5,7 MB a 1-3 MB; la interfaz carga y recorta. NO probado en iPhone/Safari ni en Android real (MediaRecorder y mp4 varían por teléfono; si el navegador no puede recortar, se avisa que se recorte en la galería). El recorte tarda lo que dura el tramo (se graba en tiempo real) y la pantalla debe quedarse abierta.
- Bunny: `BUNNY_LIBRARY_ID` y `BUNNY_API_KEY` puestos en Vercel; `/api/video/config` responde `enabled: true`. Netlify pendiente de redesplegar con las variables. El borrado automático de vídeos de reportes ya existe (`/api/video/purge`, al abrir Reportes); el doc de producción lo decía pendiente.
- Revertir: `git revert` del commit (no hay SQL).

## 2026-10-25 · Menú lateral del cliente: oscuro y fijo (escritorio)
- Mismo arreglo de desplazamiento que en el coach (`body{overflow-x:clip}`, `align-self:start`, `100dvh`) y mismo fondo oscuro con degradado de marca; el logo pasó a `/brand/logo.svg` (letras claras). Los enlaces, el estado activo y la tarjeta del cliente usan los colores del menú del coach. Solo escritorio (en celular el menú no se muestra). Probado con una página simulada; sin probar en el portal real.
- Revertir: `git revert` del commit (o quitar el bloque "Menú lateral del cliente" al final de `portal.css` y devolver `logo-claro.svg` en `PortalNav.tsx`).

## 2026-10-25 · Día de descanso en el plan y menú lateral fijo del coach
- Entrenamiento: botón visible "Dejar como día de descanso" junto a "Cambiar rutina de este día" (antes solo había un enlace pequeño abajo). El día se libera al instante; si la base no borra nada, se avisa y se restaura (`useClearDay` ahora comprueba la fila borrada). En la base de pruebas el borrado como coach funcionaba, así que lo anterior podía ser el enlace poco visible o un fallo silencioso; sin comprobar en el sitio real.
- Menú lateral del coach: `html, body{overflow-x:hidden}` convertía el body en contenedor de scroll y rompía `position:sticky`; ahora `body{overflow-x:clip}`, el menú tiene `align-self:start`, `100dvh` y scroll propio. Probado con una página simulada (queda en top 0 tras el scroll). Sin probar en el coach real.
- Revertir: `git revert` del commit.

## 2026-10-25 · Imagen al compartir en Vercel, con etiqueta TEST
- La dirección base ahora usa las variables de Vercel (antes apuntaba a localhost y la imagen no salía). Con `NEXT_PUBLIC_APP_NAME` definida se usa `public/og-test.png` (la misma con la etiqueta TEST); en Netlify sigue `og.png`. Revertir: `git revert`.

## 2026-10-25 · Obligar a usar la app instalada (rama `bloque-hoy`)
- `components/InstallGate.tsx`: si `NEXT_PUBLIC_REQUIRE_INSTALL=1`, en celulares y tablets que NO la tengan abierta como app instalada se muestra una pantalla de la marca con los pasos (iPhone, Android con botón de instalar, navegadores internos de Instagram/WhatsApp). Computador no se bloquea (coach). Es un bloqueo suave, no de seguridad. Apagado por defecto. `NEXT_PUBLIC_APP_NAME` cambia el nombre de la app instalada (para Vercel: "YEFFITNES Test").
- Sin probar en dispositivos reales. Revertir: quitar la variable (basta, no hace falta redesplegar código) y volver a desplegar; o `git revert`.

## 2026-10-25 · Fluidez, mensajes tipo tablón (migración 0028), cargador de marca, iconos (rama `bloque-fluidez`, sin subir a main)
- **Mensajes ya no son un chat:** tablón con redacción arriba y tarjetas abajo. Límites (PROPUESTA): cliente máx. 600 caracteres, máx. 3 mensajes sin leer por el coach, máx. 12 por 24 h. Un mensaje leído se borra a las 24 h; sin leer, a los 30 días. Imágenes/vídeos de mensajes borrados se eliminan del Storage/Bunny (tabla `message_trash`, ruta `/api/messages/purge`, el coach limpia al abrir Mensajes). Imágenes de mensajes comprimidas a 1280 px / 0.75. **Hay que correr la migración 0028 en Supabase antes de probar o fusionar.**
- **Velocidad:** caché de consultas 30 s, `staleTimes` de Next, `prefetch` en todas las navegaciones, precarga en segundo plano de agenda/material/avisos/nutrición/mensajes (`Warmup`), subida de fotos optimista con compresión por `createImageBitmap`, animación de tarjetas más corta, respuesta táctil en botones.
- **Cargador de marca** (`BrandLoader`, logo de Jeff pulsando) en reproducción de vídeos (Bunny y VideoModal).
- **Iconos de marca** en lugar de flechas de texto (‹ › → ← ↑ ↓); deltas ahora con + / −.
- Pruebas: tsc limpio, lint sin errores, suite RLS "TODO OK" (rls_messages adaptada), build compila. Sin probar: dispositivos reales ni flujos autenticados.
- Revertir: `git revert` del commit; en Supabase `drop table message_trash cascade;` y recrear `send_message` de la migración anterior.

## 2026-10-25 · Landing dentro del sitio de la app, en `/landing` (temporal)
- La carpeta `landing/` pasó a `public/landing/` y se sirve en `/landing` (regla en `next.config.mjs`; excluida del `middleware`). Rutas de imágenes ahora absolutas (`/landing/assets/…`). Se quitó el `netlify.toml` de la landing y la regla `ignore` del `netlify.toml` raíz (ya es parte del sitio). Probado en local: `/landing` 200, imágenes 200, `/login` 200, `/inicio` sigue protegido. Sin probar en Netlify/Vercel.
- Pendiente a futuro: moverla a su propia dirección (ver `public/landing/README.md`).
- Revertir: `git mv public/landing landing`, y deshacer los cambios en `next.config.mjs`, `middleware.ts`, `netlify.toml` e `index.html`.

## 2026-10-25 · Producción en Netlify (plan de pago) y pruebas en Vercel
- Decisión: Netlify Personal es la producción (`main`); Vercel Hobby solo prueba (`bloque-hoy`). Nuevo `docs/PASO_A_PRODUCCION.md` con variables, Supabase (Site URL = Netlify), tareas programadas apuntando a Netlify, notificaciones, Bunny, dominio, landing y limpieza. Enlazado desde `AGENTS.md` y `docs/CONTEXT.md`.
- Revertir: borrar el archivo y las dos líneas añadidas.

## 2026-10-25 · Recordatorios a horas fijas (migración 0027; rama `bloque-hoy`)
- Antes: revisión cada 15 min. Ahora: buenos días (7:00), mediodía (12:30), noche (20:00, reporte pendiente) y sesión 1 h antes. `due_reminders(secret, kind, now)`; la ruta `/api/cron/reminders?kind=...` valida el tipo. Un aviso por cliente y tipo al día (`reminder_log`). La revisión de sesiones corre dentro de Supabase y solo llama a la app si hay una reserva en la próxima hora. Textos y horas: PROPUESTA.
- Pruebas: `rls_reminders.sql` ampliada (mañana, mediodía, tipo desconocido). Sin probar: push real.
- Revertir: `drop function public.due_reminders(text, text, timestamptz);` y recrear la de 0023; `git revert`.

## 2026-10-25 · Panel Hoy rediseñado, corrección de "sin sesión reservada", destachar series (migración 0026; rama `bloque-hoy`, sin subir a main)
- **Error corregido (0026):** la política `slots_client_read` (0012) comparaba contra `bookings.id` en vez de `availability_slots.id`; el cliente nunca podía leer el horario de su reserva y Hoy decía "aún no tienes una sesión". Ahora aparece cualquier sesión futura (una semana, un mes…), con "En N días", "Ver sesión" y "Recordarme". Prueba nueva en `rls_agenda.sql`.
- **Destachar series (0026):** `unlog_set()`; tocar el check de una serie ya guardada la deshace (si cambias reps/peso, vuelve a guardar).
- **Orden de Hoy:** saludo + semana (bloque oscuro de marca) primero; luego filas compactas y plegables (mensaje del coach, anuncios, reporte); después la rutina y las tarjetas. Mensaje nuevo = fila resaltada y abierta; ya leído = una línea. Reporte enviado = una línea con check.
- **Reporte:** el vídeo (cuando Bunny está activo) y el comentario son obligatorios; el vídeo dura máximo 30 s (`MAX_VIDEO_SECONDS`). La obligatoriedad del comentario está solo en la interfaz (no en la base de datos).
- **Rutina de hoy:** vídeo grande al estilo DaniFit; si aún no hay vídeo se ve igual, con candado y "Disponible pronto" (en Hoy y en Mi plan). Cada ejercicio muestra series hechas (2/3). El vídeo "no aparecía" porque aún no existe ninguno: sin Bunny el coach no puede subirlo.
- **Bolita viva** (`live-dot`) en Rutina de hoy, Próxima sesión y Objetivo (Objetivo: "Actualizado hace N días"; pasa a dorado si pasan 30 días).
- **Nutrición:** cada comida se pliega (solo el nombre); tocarla muestra qué toca; el círculo marca y desmarca.
- **Color:** tarjeta de nivel, sesión y semana en tonos oscuros con degradado; barra lateral del coach con degradado rojo/dorado y marca activa más visible.
- **Botones principales** (mini-btn, reporte, confirmar, serie hecha, esfuerzo) en negro de marca con brillo rojo, en vez de rojo plano.
- **Entorno de pruebas:** Vercel (Hobby, solo pruebas) despliega la rama `bloque-hoy`; Netlify solo `main`. Mismas variables de entorno en ambos.
- **App descargable (pendiente a propósito):** hoy es una app instalable (PWA) desde el navegador. Subirla a App Store / Google Play sería un envoltorio aparte (cuentas de desarrollador de pago y revisión); decidir después del lanzamiento.
- **Archivos:** `0026_fix_client_slot_read.sql`, `lib/queries.ts`, `lib/upload-video.ts`, `components/portal/{QuickRow,RoutineVideo,HoyView,HoySide,ReportCard,MealChecklist,MiPlanView}.tsx`, `components/ui/Icon.tsx`, `app/inicio/portal.css`, `app/coach/coach.css`.
- **Sin probar:** flujo autenticado completo y teléfono real (solo maqueta renderizada y pruebas de base de datos).
- **Revertir:** `git revert`; SQL: `drop function public.unlog_set(date, uuid, int);` y recrear la política anterior (no recomendado).

## 2026-10-25 · Landing de venta separada (carpeta `landing/`) y nueva entrada de la app (rama `bloque-landing`, sin subir a main)
- **Landing de venta:** `landing/index.html`, sitio estático basado en la landing v3 de DaniFit pero con marca de Jeff (rojo/negro/dorado), sin emojis y con pantallas de ejemplo de la app real (Hoy, Mi plan con nutrición por comidas, Agenda, Progreso). **No enlaza a la app ni al login**: todos los botones van al WhatsApp de Jeff. Se quitaron contadores y testimonios inventados y los precios; los planes Esencial/Completo son PROPUESTA.
- **WhatsApp:** número placeholder `57XXXXXXXXXX` (constante `COACH_PHONE` en `landing/index.html`). Falta el real y la foto `landing/assets/jeff.jpg`.
- **Entrada de la app (`/`):** `app/page.tsx` ahora es una pantalla mínima y premium con solo "Iniciar sesión" (se eliminó la landing anterior con "Crear mi cuenta").
- **Netlify:** `netlify.toml` ignora los cambios que solo toquen `landing/` (no gastan créditos del sitio de la app). La landing se publica como sitio aparte (ver `landing/README.md`).
- **Sin probar:** landing en móviles reales; número de WhatsApp real.
- **Revertir:** borrar `landing/`, `git revert` de `app/page.tsx` y de `netlify.toml`. Sin SQL.

## 2026-10-25 · Nutrición con checks, aviso a Jeff, guía para nuevos, nivel/revisión del plan y "Tiempo real" (migración 0025; rama `bloque-diseno`)
- **Guía para clientes nuevos:** en Hoy, mientras el cliente tenga menos de 2 entrenamientos terminados, una tarjeta explica en 4 pasos cómo registrar series (tocar ejercicio, anotar reps/peso, tocar el check, terminar) y el primer check de serie late. Se puede cerrar ("Entendido", se guarda en el dispositivo).
- **Nutrición interactiva (0025):** tabla `meal_logs` + `log_meal()`. Cada comida de HOY se marca con check (en Hoy y en Mi plan → Nutrición; otros días son de solo lectura). Al marcar todas: "Nutrición del día completada". Aviso de "Día completado" en Hoy cuando está hecho el entrenamiento y la nutrición del día. Nota: si Jeff edita el plan de nutrición del cliente, las comidas se recrean y se pierden las marcas de ese día.
- **Aviso a Jeff:** tabla `activity_events` (training_done / nutrition_done / day_done; un disparador en `workout_logs` crea el de entrenamiento). Push a los dispositivos del coach vía `/api/push/activity` (`push_event_targets`: solo el propio cliente, una vez por evento). En el panel de Jeff: tarjeta **Tiempo real** (cierra el pendiente del blueprint) y avisos en la campana.
- **Mi plan:** tarjeta con **Nivel** (Principiante/Intermedio/Avanzado + "por qué"), **Próxima revisión** y **nota del coach**, definidos por Jeff en la ficha del cliente → Entrenamiento ("Lo que ve el cliente", `set_plan_info`); no se muestran si Jeff no los llena. Vídeo por día (personal "Grabado para ti" / de catálogo / aviso de aún no disponible). En Hoy, la próxima sesión tiene "Recordarme" (alarma de calendario).
- **Pruebas:** `supabase/tests/rls_activity.sql` (14 de 14 suites pasan). **Sin probar:** push real, flujo autenticado completo, móvil real.
- **Archivos:** `supabase/migrations/0025_*.sql`, `lib/queries.ts`, `app/api/push/activity/route.ts`, `components/portal/{MealChecklist,TrainingGuide,DayDone,HoyView,HoySide,MiPlanView}.tsx`, `components/coach/{ActivityCard,PlanInfoForm,DashboardView,TrainingTab}.tsx`, `components/ActionsBar.tsx`, CSS.
- **Revertir:** `git revert` y en Supabase: `drop trigger workout_done_event on workout_logs; drop function _on_workout_done, _close_day, log_meal, activity_feed, unseen_activity, mark_activity_seen, push_event_targets, set_plan_info; drop table activity_events, meal_logs; alter table training_plans drop column level, drop column level_reason, drop column review_on, drop column coach_note;`

## 2026-10-25 · Pulido de diseño: sin emojis, semana coherente y barra inferior (rama `bloque-diseno`, sin subir a main)
- **Sin emojis del sistema:** nuevo `components/ui/Icon.tsx` (iconos de trazo fino de la marca: check, lock, camera, video, play, pin, download, bell, close, dumbbell, chart, calendar). Sustituye 📷🎥▶✕🔒📌✅🔔⬇️🏋️📈📅 en mensajes (adjuntos, chips, reproducir), reporte diario, agenda, material, anuncios, onboarding, bloqueo de plan y el botón ✓ de las series. Los avisos push ya no llevan emoji.
- **Hoy · semana:** el día hecho lleva un check SVG de marca sobre degradado; hoy = contorno con su letra; el resto, neutro. Se eliminó el rojo "Perdido" (marcaba lunes/martes/sábado aunque fueran anteriores al plan o días sin registro) y la leyenda. Los días anteriores al inicio del plan no se marcan.
- **Barra inferior (móvil):** `viewport` propio del portal con `themeColor` blanco (la barra de Safari ya no se tiñe de negro), `padding-bottom` con `safe-area-inset-bottom`, y un relleno blanco bajo la barra por si el navegador deja hueco. No probado en un iPhone real.
- **Archivos:** `components/ui/Icon.tsx`, `components/portal/HoyView.tsx`, `app/inicio/portal.css`, `app/inicio/layout.tsx`, `app/messages.css` y los componentes citados.
- **Revertir:** `git revert` del commit; no hay SQL.

## 2026-10-25 · Clases grupales, "De tu coach", pestañas Mensajes/Agenda en la ficha y landing (migración 0024; en la rama `bloque-grande`)
- **Clases grupales (0024):** `availability_slots.capacity` (1 = individual). Jeff elige "Cupos" al publicar; en su agenda el hueco muestra "3/4 cupos" con los inscritos (se puede quitar a uno) y en Dashboard "Clase grupal: …". El cliente ve "N cupos" y no puede reservar si está lleno. El límite se valida en la base con el hueco bloqueado (dos reservas a la vez no superan los cupos). Suite `rls_groups.sql`.
- **Hoy:** tarjeta "De tu coach" con su último mensaje (del blueprint, "De Daniel"). **Ficha del cliente:** pestañas **Mensajes** (escribirle desde ahí) y **Agenda** (sus sesiones). **Landing pública** en `/` (textos PROPUESTA, sin precios: no están definidos).
- **Revertir:** `git revert` y en Supabase: restaurar `book_slot`/`coach_book_slot`/`list_open_slots` de 0012, `drop index one_confirmed_booking_per_client_slot; create unique index one_confirmed_booking_per_slot on public.bookings (slot_id) where status = 'confirmed'; alter table public.availability_slots drop column capacity;` (si ya hay clases con varios inscritos, primero cancelar las reservas sobrantes).

## 2026-10-25 · BLOQUE GRANDE (rama `bloque-grande`, sin subir a main): mensajes en la app, avisos push, recordatorios, vídeo de rutina, PWA/enlace con imagen y panel (migraciones 0020–0023)
- **WhatsApp eliminado de la app.** Se quitaron `NEXT_PUBLIC_COACH_WHATSAPP`, el botón de Mi plan, el FAB, los enlaces de la agenda, el bloqueo (FeatureGate) y `/pendiente`. Todo se habla dentro de la app: los botones abren **Mensajes** con el texto ya escrito (`/inicio/mensajes?m=…`). `workspaces.whatsapp` queda en la base sin uso.
- **Mensajes (0020):** NO es chat en vivo: bandeja cliente↔coach. Texto + foto (bucket privado `message-images`) + vídeo (Bunny) y, solo el coach, enlace de YouTube. El cliente en "Mensajes" (`/inicio/mensajes`) y el cliente sin plan en `/pendiente` (solo texto). Jeff: `/coach/mensajes` (bandeja con no leídos, buscador, cualquier cliente), badge en el menú, tarjeta en el Dashboard. "Visto", tiempo real (Supabase Realtime) y respaldo cada 60 s. Nadie escribe directo en la tabla: solo `send_message` (máx. 40/hora por cliente, 2000 caracteres, rutas de imagen y vídeos validados por cliente). Seguridad: suite `rls_messages.sql`.
- **Avisos push (0021):** campana en la barra superior (mensajes sin leer, reporte de hoy pendiente, sesión próxima; para Jeff: reportes por revisar, clientes sin plan). Botón para activar avisos en el teléfono (service worker `public/sw.js`, `web-push`, rutas `/api/push/*`). Sin claves VAPID la app funciona y el botón dice "aún no configurados". Solo quien envió un mensaje obtiene los dispositivos del destinatario, una vez (`push_targets`).
- **Recordatorios automáticos (0023, PROPUESTA de horarios):** reporte diario 8 p. m., "hoy toca entrenar" 7–12 h, sesión 1 h antes (cliente y coach). Los dispara un cron de Supabase que llama a `/api/cron/reminders` con una clave; la clave se valida en la base (`due_reminders`) y cada aviso se marca para no repetirse. **Hasta que se configure el cron (ver CONTEXT §6) no se envían.** Suite `rls_reminders.sql`.
- **Alarma de calendario:** cada sesión reservada tiene "🔔 Alarma": descarga un .ics con 2 alarmas (1 día y 1 hora antes) que funciona sin servidor.
- **Vídeo de la rutina (0022):** el de catálogo (YouTube, campo nuevo en la rutina) se copia al día del plan; Jeff puede subir uno **personalizado** por cliente/día (Bunny) que lo reemplaza. En Hoy aparece el teaser "Ver vídeo de la rutina · Grabado para ti" del diseño y el enlace "Ver rutina completa". Suite `rls_dayvideo.sql`.
- **Hoy:** los días de la semana tienen estado y color (hecho con ✓, hoy, perdido, por hacer, descanso) y leyenda; la tarjeta muestra duración y tipo.
- **Panel del coach:** buscador rápido de clientes (⌘K / Ctrl+K) en todas las pantallas, "Sesiones de hoy", aviso si no hay horarios para la próxima semana, mensajes sin leer. **Cliente:** página "Objetivos" (objetivo + peso desde la primera medida).
- **PWA / Android:** manifest completo (id, scope, iconos *maskable*, atajos a Mensajes/Plan/Agenda), botón "Instalar la app" (Android) o instrucciones (iPhone), insignia con el número de mensajes sin leer. **Enlace compartido:** imagen de marca `public/og.png` (1200×630) + metadatos Open Graph/Twitter (`NEXT_PUBLIC_SITE_URL` o la variable `URL` de Netlify definen el dominio).
- **Fluidez:** el hilo de mensajes se precarga, envío optimista del texto (aparece al instante), fotos reducidas en el teléfono, vídeos directos a Bunny por tramos, `sw.js` sin caché (nunca queda una versión vieja), middleware sin pasar por `sw.js`/iconos.
- Verificación: `tsc`, `lint`, `next build`, 13 suites de ataque en base limpia (TODO OK); revisión visual del hilo con datos de ejemplo en 390 px y 1280 px. **NO probado:** Supabase real (Realtime, Storage), Bunny real, push real en un teléfono, cron.
- Archivos: migraciones 0020–0023; tests `rls_messages|dayvideo|reminders.sql`; `lib/{messages,push,push-client,install,ics}.ts`; `components/{ActionsBar}.tsx`, `components/ui/{ThreadView,BunnyModal}.tsx`, `components/coach/{InboxView,QuickSearch}.tsx`, `components/portal/{MessagesClientView,PendingThread,ObjectiveView}.tsx`, `app/api/{push,cron}/*`, `app/messages.css`, `public/{sw.js,og.png,icon-maskable-*.png}`.
- **Cómo revertir:** `git revert` de los commits del bloque y, en Supabase (orden): `drop function if exists public.due_reminders; drop table if exists public.reminder_log, public.app_secrets;` · `drop function if exists public.set_day_video; alter table public.plan_days drop column if exists video_id, drop column if exists video_ref; alter table public.routine_templates drop column if exists video_ref;` (y volver a crear `save_routine` de 5 parámetros y `assign_day` de 0010) · `drop function if exists public.prune_push, public.push_targets, public.save_push_subscription; drop table if exists public.push_subscriptions;` · `drop function if exists public.mark_thread_read, public.unread_messages, public.list_threads, public.register_message_video, public.send_message; drop table if exists public.messages;` (borra los mensajes).

## 2026-10-25 · Nutrición por días, "Hoy" completo, objetivo y pantalla fija en móvil (migraciones 0018–0019)
- **Nutrición por días (0018):** calorías/proteína/carbos/grasas son fijos del plan; las comidas se arman por día (Lun–Dom) o "Todos los días" (se suman). El formulario del coach tiene pestañas por día y **"Copiar este día a…"**. El cliente elige el día en Mi plan → Nutrición. Revertir: `alter table public.nutrition_meals drop column weekday;` y volver a ejecutar las funciones `save_nutrition`/`assign_nutrition` de `0016_nutrition.sql`.
- **Hoy completo (0019):** se agregaron las tarjetas del diseño que faltaban: **vídeo de la semana**, **próxima sesión**, **objetivo actual**, **nutrición de hoy** y **progreso reciente** (peso/cintura con variación y mini gráfica). El coach escribe el objetivo en el Resumen de la ficha. Suite `rls_objective.sql`: ninguno. Revertir: `alter table public.clients drop column objective, drop column objective_at;`.
- **Arreglo oculto:** la tarjeta "Vídeo de la semana" nacía con `opacity:0` (animación del diseño que la app no usa) y no se veía ni en Material ni en Hoy; ahora es visible.
- **Móvil:** el zoom al entrar se debía a campos con letra menor a 16 px (iOS amplía al enfocar) y a que se permitía el pellizco. Ahora: viewport fijo (`maximum-scale=1`, `user-scalable=no`), bloqueo del pellizco en iOS (`NoZoom`), campos a 16 px en táctil, `touch-action: manipulation`, sin scroll horizontal y ventanas con scroll interno y altura máxima 92 dvh (las del portal no tenían). Comprobado en un móvil simulado de 375 px: sin desbordes y campos a 16 px. **Sin probar en un iPhone/Android reales.**
- Nota de accesibilidad: bloquear el zoom impide ampliar el texto con pellizco; se hizo a petición expresa. Revertir: quitar `maximumScale`/`userScalable` de `app/layout.tsx` y `NoZoom`.
- Archivos: `0018_nutrition_days.sql`, `0019_objective.sql`, `rls_objective.sql`, `components/portal/HoySide.tsx`, `NutritionForm|Tab|View`, `MiPlanView`, `HoyView`, `ClientFicha`, `app/layout.tsx`, `components/NoZoom.tsx`, `app/globals.css`, `portal.css`.

## 2026-10-25 · Reporte diario con vídeo, nutrición y onboarding (migraciones 0015–0017)
Un solo lote para gastar un solo despliegue (ver regla de créditos).
- **Reporte diario (0015):** el cliente (con `daily_report` en su plan) ve en "Hoy" una tarjeta para grabar un vídeo corto (cámara nativa del teléfono) y escribir un comentario; el vídeo sube directo del teléfono a Bunny Stream con subida firmada (TUS, reanudable) por `/api/video/upload-url`. Coach: nueva pantalla **Reportes diarios** (cola "sin revisar", reproductor protegido por token, "marcar visto") y aviso en el Dashboard. El vídeo se borra 24 h tras verlo (máx. 7 días); el borrado lo dispara el coach al abrir la pantalla (`/api/video/purge`). Endpoints: `config`, `upload-url`, `play`, `purge`; claves solo en servidor (`lib/bunny.ts`).
- **Seguridad:** el cliente no escribe `daily_reports` directo (solo `submit_report`); solo puede usar vídeos que el servidor registró a su nombre (`video_uploads`, máx. 5/día); no puede editar un reporte ya revisado; el coach solo ve los de su espacio. Suite `rls_reports.sql`: ninguno.
- **Sin Bunny configurado** la app funciona: el reporte se envía solo con comentario y `/api/video/config` responde `enabled:false`. **Nunca se ha probado una subida real.**
- **Nutrición (0016):** plantillas en Catálogo → Nutrición (comidas con texto libre + calorías/macros opcionales). En la ficha del cliente, pestaña Nutrición: asignar plantilla (se **clona**), editar solo para ese cliente, quitar. El cliente lo ve en Mi plan → Nutrición (diseño del mockup) y bloqueado si su plan no la incluye. Suite `rls_nutrition.sql`: ninguno. Además `plans.features` ahora se lee en el coach.
- **Onboarding (0017):** bienvenida de 3 pasos la primera vez (qué hay en la app, peso/cintura iniciales, ir a reservar la llamada); se puede saltar. Los textos son PROPUESTA y el personaje guía es un avatar provisional "J". Suite `rls_onboarding.sql`: ninguno.
- Verificación: tsc, lint, `next build` completo y 9 suites de ataque en base limpia (todo OK); endpoints probados con curl (sin sesión → 401). **No** probado: Supabase real, Bunny real, render en pantalla.
- Archivos: migraciones 0015–0017, tests `rls_reports|nutrition|onboarding.sql`, `lib/bunny.ts`, `lib/upload-video.ts`, `app/api/video/*`, `components/coach/{ReportsView,NutritionView,NutritionTab,NutritionForm}.tsx`, `components/portal/{ReportCard,Onboarding}.tsx`, `MiPlanView`, `HoyView`, `CoachNav`, `CatalogTop`, `lib/queries.ts`, dependencia `tus-js-client`.
- **Cómo revertir:** `git revert` del commit y, en Supabase, en este orden: `alter table public.clients drop column if exists onboarded_at; drop function if exists public.complete_onboarding;` · `drop function if exists public.assign_nutrition, public.save_nutrition; drop table if exists public.nutrition_meals, public.nutrition_plans;` · `drop function if exists public.mark_video_deleted, public.due_report_videos, public.review_report, public.submit_report, public.register_video_upload, public.can_report; drop table if exists public.daily_reports, public.video_uploads;` (borra reportes, nutrición y su historial).

## 2026-10-25 · Regla de despliegues por créditos de Netlify
- Netlify avisó "más del 75 % de créditos". Cada despliegue a producción cuesta 15 de 300 créditos/mes (tope duro: al agotarse el sitio se pausa). Se agregó la sección "Créditos de Netlify" al playbook: un push por función, `[skip ci]` en commits de solo documentación. Revertir: borrar esa sección.

## 2026-10-25 · Anuncios a todos y notas privadas (migración 0014)
- **Anuncios:** tarjeta "Anuncios" en el Dashboard del coach (nuevo, fijar arriba, fecha de vencimiento opcional, quitar). Los clientes activos con `announcements` en su plan los ven al inicio de "Hoy" (máx. 5, fijados primero). **No había mockup:** se usó el estilo de las tarjetas existentes; confirmar con Jeff.
- **Notas privadas:** pestaña de la ficha del cliente (copiada de `coach-clientes`): lista, guardar (Ctrl/⌘+Enter), borrar. El cliente no tiene ningún permiso sobre esa tabla.
- Seguridad: el cliente lee anuncios solo por `list_announcements()` (cuenta activa + plan + vigencia + su espacio); la nota debe apuntar a un cliente del mismo espacio. Suite `rls_notes.sql`: ninguno.
- **Reproductor de vídeo:** enlace "¿No carga? Ábrelo en YouTube" y aviso al coach: los vídeos con música con derechos (p. ej. UMPG) bloquean la inserción; no es un fallo de la app. Usar vídeos propios o que permitan insertar.
- Archivos: `0014_announcements_notes.sql`, `rls_notes.sql`, `run_local.sh`, `lib/queries.ts`, `components/coach/{NotesTab,AnnouncementsCard,ClientFicha,DashboardView}.tsx`, `components/portal/{HoyView,VideoModal}.tsx`.
- **Revertir:** `git revert` del commit y en Supabase: `drop function if exists public.list_announcements; drop table if exists public.announcements, public.client_notes;` (borra anuncios y notas).

## 2026-10-25 · Arreglo: logo invisible en el panel del coach y lista de clientes que no se refrescaba
- **Causa del logo:** al integrar Progreso se copió a `app/coach/coach.css` el CSS completo de un mockup del *portal* (sección `/* progreso */`), con reglas de barra lateral clara que pisaron la oscura del coach; el logo es blanco y quedó invisible. Se quitaron 33 reglas de estructura duplicadas de esa sección (`.sidebar`, `.side-*`, `.main`, `.topbar`, `.card`, `.fab-wa`…). Los estilos propios del tab de progreso del coach se conservan.
- **Prevención:** `design/port_css.py` ya no añade reglas de estructura (`.shell`, `.sidebar`, `.side-*`, `.main`, `.topbar`, `.card`…) si el destino ya las tiene. Regla nueva: nunca portar un mockup del portal al CSS del coach ni al revés sin revisar.
- **Clientes que "no aparecen":** la lista se cacheaba 30 s y no se refrescaba sola; ahora se actualiza cada 45 s y al volver a la pestaña. (El número junto a "Clientes" del menú lo calcula el servidor al cargar la página: se actualiza al recargar.)
- Revertir: `git revert` del commit (sin SQL).

## 2026-10-25 · Material educativo (migración 0013)
- **Coach `/coach/material`** (copiado de `coach-material.html`): rejilla de contenidos, búsqueda y filtros, crear/editar/eliminar, borrador o publicado, "quién lo ve" (todos los planes con material o solo plan completo), estrella de **vídeo de la semana** (solo uno; debe ser vídeo publicado de acceso básico) y "Visto por N".
- **Cliente `/inicio/material`** (copiado de `portal-material.html`): vídeo de la semana, búsqueda, filtros, etiqueta "Nuevo" (14 días sin abrir), lectura de artículos y reproductor de vídeo. Lo que el plan no incluye se ve **bloqueado con título** y lleva a WhatsApp; su contenido nunca sale de la base (se abre solo con `open_material`).
- Seguridad: el cliente NO tiene permisos sobre las tablas; lista y abre solo por funciones que validan cuenta activa, espacio y plan. Suite `rls_material.sql` (otro coach, lectura directa, contenido premium con plan Esencial, cliente pendiente, destacado, vistas): ninguno.
- **Pendiente:** documentos PDF (necesitan almacenamiento) y mostrar el vídeo de la semana en "Hoy".
- Archivos: `supabase/migrations/0013_material.sql`, `supabase/tests/rls_material.sql`, `run_local.sh`, `lib/queries.ts`, `components/coach/MaterialView.tsx`, `components/portal/MaterialClientView.tsx`, rutas `app/coach/material` y `app/inicio/material`, menús, CSS.
- **Cómo revertir:** `git revert` del commit y en Supabase: `drop function if exists public.set_featured_material, public.open_material, public.list_materials, public.material_unlocked; drop table if exists public.material_views, public.materials;` (borra el contenido publicado).
- Sin ver renderizado: probar en el navegador tras el deploy.

## 2026-10-24 · Documentación para continuidad y herramientas de agente
- Reescritos `docs/CONTEXT.md`, `docs/ARCHITECTURE.md` (v3) y `docs/PROJECT_STATE.md` como foto actual (el historial vive aquí). Nuevo `docs/AGENT_PLAYBOOK.md` (cómo trabajar, verificar, entregar, integrar parches, errores ya cometidos). `AGENTS.md` y READMEs actualizados.
- Nuevas herramientas: `supabase/tests/run_local.sh` (todas las migraciones + suites de ataque; devuelve error si algo falla) y `design/port_css.py` (portar CSS de un mockup sin duplicar). Ambas probadas: `TODO OK`; el portador no añade reglas al repetirse.
- Revertir: borrar esos archivos; no afecta a la app.

## 2026-10-24 · Revisión del parche "Auditoría 2": ajustes al integrarlo
- Se integró tal cual el parche de velocidad y flujo, con tres ajustes: (1) el "✓ de un toque" ya no guarda en silencio lo planeado: las casillas de repeticiones y peso **muestran** los valores planeados (editables) y se guarda lo que se ve, porque Jeff revisa datos "reales"; (2) borrar una foto elimina **primero el archivo** y luego la fila (antes podía quedar un archivo huérfano al que el coach aún tendría acceso); (3) asignar una rutina a varios días refresca la pantalla aunque falle uno (puede haber quedado guardado en otros).
- **Aviso para la fase de vídeo:** `next.config.mjs` fija `Permissions-Policy: microphone=()`; al construir el reporte diario con vídeo hay que cambiarlo a `microphone=(self)` o la grabación saldrá sin sonido.
- Sin SQL nuevo (siguen 0001–0012). Revertir: `git revert`.

## 2026-10-24 · Auditoría 2: velocidad y flujo (sin SQL nuevo)
- **Auditoría de seguridad:** las 11 migraciones + `rls.sql` + `rls_progress.sql` pasan en una base limpia ("ataques: ninguno"). No se encontraron agujeros nuevos.
- **Velocidad (portal):** el layout ya lee al cliente y su plan en el servidor y los pasa a la caché: "Hoy" ya no espera ese viaje y plan+registros cargan en paralelo. Se precargan Mi plan y Progreso mientras se ve Hoy. En el coach se precargan también revisiones recientes y clientes con plan (el dashboard abre sin esperas).
- **Velocidad (series):** guardar una serie ya no vuelve a leer 90 días de registros; es instantáneo (optimista) y solo se relee si falla.
- **Flujo del cliente:** Hoy abre solo el primer ejercicio pendiente; ✓ guarda lo planeado (reps y peso objetivo) sin escribir nada; Enter guarda; al terminar las series de un ejercicio pasa al siguiente; Espacio abre/cierra un ejercicio.
- **Flujo del coach:** asignar una rutina a VARIOS días a la vez (semana fija en un paso).
- **Progreso:** se puede eliminar una foto (el texto de consentimiento lo prometía y no había botón); puntos de la gráfica ya no se deforman; aviso si la imagen no se puede procesar.
- **Acceso:** el login lleva directo al panel según rol; si el registro exige confirmar correo, se avisa en vez de rebotar al login. El aviso (toast) ya no se corta antes de tiempo.
- **Seguridad web:** cabeceras (nosniff, no-iframe, HSTS, referrer, permisos: solo cámara propia) en `next.config.mjs`.
- Código: `lib/queries.ts` (fetchers exportados), `components/Providers.tsx`, `app/inicio/layout.tsx`, `HoyView`, `TrainingTab`, `ProgressPanels`, `app/login/*`, `next.config.mjs`.
- Revertir: `git revert` del commit (no hay SQL).
- Sin verificar en pantalla: el entorno de pruebas no puede compilar con las fuentes de Google; se comprobó con `tsc` y lint. Probar en el celular tras el deploy.

## 2026-10-24 · 4348e14 · Progreso: mediciones y fotos privadas
- Portal `/inicio/progreso` copiado de `design/mockups/portal-progreso.html`: resumen por métrica con variación, gráfica con líneas activables, historial (Tú / Coach), comparador Antes/Después y galería. Registro de medición en modal (peso, cintura, caderas, pecho, brazo, pierna; si ya registraste hoy, se actualiza).
- Fotos: se comprimen en el teléfono (máx. 1600 px), se guardan en un bucket **privado** y se muestran con enlaces que vencen. Antes de la primera foto el cliente acepta un consentimiento (`clients.image_consent_at`).
- La ficha del coach tiene la pestaña **Progreso** (solo lectura) con lo mismo.
- SQL: `0008_progress.sql` (`measurements`, `progress_photos`, `client_has_consent`, `give_image_consent`, bucket `progress-photos` y sus políticas; el plan debe incluir `progress`).
- Código: `components/portal/ProgressPanels.tsx`, `ProgressView.tsx`, `lib/image.ts`, `lib/queries.ts`, `PortalNav.tsx`, `ClientFicha.tsx`.
- Revertir código: `git revert`. Revertir SQL: `drop table progress_photos, measurements; drop function give_image_consent, client_has_consent;` y borrar las políticas `fotos: …` de `storage.objects` y el bucket (esto borra mediciones y fotos).
## 2026-10-24 · Agenda: Jeff publica horarios, el cliente reserva
- Coach `/coach/agenda` (mockup `coach-agenda`): semana LUN–DOM, huecos libres y sesiones confirmadas, publicar disponibilidad en bloques (desde–hasta con duración de 30/45/60 min), agendar a un cliente, cancelar una sesión y quitar un hueco. Cliente `/inicio/agenda` (mockup `portal-agenda`): calendario semanal, filtro por tipo, "Tu selección", "Tus próximas sesiones", cancelar y aviso opcional por WhatsApp.
- **Reglas en la base de datos (no en la pantalla):** un hueco confirmado solo admite una reserva aunque dos personas pulsen a la vez; el cliente no ve datos de otros clientes; sin escritura directa del cliente (solo funciones).
- **Reglas PROPUESTAS, no definidas por Jeff (confirmar con él):** una reserva futura por cliente a la vez; el cliente cancela hasta 24 h antes (el coach siempre); tipos de hueco "Llamada inicial" y "Seguimiento"; sesiones individuales (sin clases grupales ni presenciales). Cambiarlas = editar las funciones `book_slot` y `cancel_booking`.
- SQL: `0012_agenda.sql` (`availability_slots`, `bookings`, `list_open_slots`, `book_slot`, `coach_book_slot`, `cancel_booking`, trigger que impide cancelar un hueco con reserva). Pruebas: `supabase/tests/rls_agenda.sql` (resultado: ninguno). Omitido por no tener datos: "agenda del día" en el dashboard y recordatorios.
- Zona horaria: se asume un solo huso (el de Jeff y sus clientes); los horarios se guardan en UTC y se muestran en la hora del dispositivo.
- Revertir código: `git revert`. Revertir SQL: `drop table bookings, availability_slots cascade; drop function list_open_slots, book_slot, coach_book_slot, cancel_booking, slot_cancel_guard;` (borra reservas).

## 2026-10-24 · Integración del parche "Mi plan" + endurecimiento de Progreso (0011)
- Se integró el parche de otra sesión de Claude (Mi plan, endurecimiento RLS, metadatos de día, logo). Choque de numeración: su `0008`/`0009` pasaron a **`0009_harden_client_writes`** y **`0010_plan_day_meta`** porque `0008` ya era Progreso.
- Se **ejecutaron** las pruebas de ataque en un Postgres 16 desechable con las 11 migraciones desde cero: `RESULTADO ATAQUES: ninguno`. Sin la 0009 la prueba falla (detecta el hueco).
- Hallazgo propio: las políticas de mi `0008_progress` tenían los mismos huecos (medición o foto con el espacio de OTRO coach, moverla de espacio, foto apuntando a la carpeta de otro cliente). Corregido en **`0011_harden_progress.sql`**; nuevas pruebas `supabase/tests/rls_progress.sql`; `stub_auth.sql` ahora simula `storage`.
- Orden de SQL en Supabase: `0009`, `0010`, `0011`. **El código nuevo pide columnas de 0010: ejecutar el SQL antes de probar.**
- Revertir: `git revert` de los commits; SQL 0011: restaurar las políticas `me_client_ins`, `me_client_upd`, `ph_client_ins` de 0008 (reabre los huecos).

## 2026-10-24 · Mi plan (portal), endurecimiento de seguridad y logo
- **Seguridad (0009):** las políticas de escritura del cliente permitían, vía API pública, registrar series en planes/clientes ajenos o sin plan de entrenamiento. Ahora exigen `client_id = my_client_id()`, feature `training`, mismo workspace y pertenencia de `plan_day`/`workout_log`/`plan_item`. Pruebas de ataque reproducibles en `supabase/tests/` (resultado esperado: "ninguno").
- **Mi plan** en `/inicio/plan` según `design/mockups/portal-mi-plan.html`: semana LUN–DOM, detalle del día, pestaña Nutrición bloqueable, estados carga/vacío/error. Omitido por no tener datos aún: vídeo de rutina, próxima revisión, nivel, nota del coach.
- **0010:** `plan_days.est_minutes` y `category` (copiados de la plantilla al asignar, porque el cliente no lee plantillas). En Hoy: botón "Ver técnica" con vídeo de YouTube si el ejercicio lo tiene.
- Logo: texto invisible en el menú del coach corregido (`/brand/logo.svg`; portal usa `logo-claro.svg`). Fix de desbordamiento horizontal en móvil.
- Código: `components/portal/{MiPlanView,VideoModal}.tsx`, `lib/week.ts`, `app/inicio/plan/`, `lib/queries.ts`, `portal.css`.
- Ejecutar en Supabase SQL Editor, en orden: `0009` y luego `0010` (la numeración original del parche era 0008/0009; se renumeró porque 0008 ya era Progreso).
- Revertir código: `git revert`. Revertir SQL 0010: `alter table plan_days drop column est_minutes, drop column category;` y restaurar `assign_day` de 0005. 0009: restaurar las políticas `wl_client_*`/`sl_client_*` de 0006 (solo si es imprescindible: reabre la brecha).

## 2026-10-24 · 29d6daa · Dashboard con cola de revisión y ciclo de revisión
- `/coach` ahora es el dashboard del mockup: 4 indicadores (clientes activos, entrenaron hoy, revisiones pendientes, clientes por revisar), lista "Clientes por revisar" ordenada por urgencia y "Actividad" reciente. Solo datos reales.
- Reglas de atención (`lib/attention.ts`, sin IA): entrenamientos sin revisar (urgente si esfuerzo ≥ 9), cliente activo sin plan de entrenamiento, y días sin entrenar (≥ 3; urgente desde 5).
- En la ficha del cliente (Resumen): "Entrenamientos recientes" con series, peso, esfuerzo y comentario del cliente; Jeff escribe su comentario y marca revisado. El cliente lo ve en Hoy ("Comentario de tu coach").
- SQL: `0007_review_loop.sql` (columnas `coach_seen_at`, `coach_comment`; trigger que impide que un cliente las escriba; función `review_workout`; política de UPDATE del coach).
- Revertir código: `git revert` del commit. Revertir SQL: `drop function review_workout; drop trigger wl_protect on workout_logs; drop function protect_coach_columns; drop policy wl_coach_upd on workout_logs; alter table workout_logs drop column coach_seen_at, drop column coach_comment;`.

## 2026-10-24 · 0a4bcdd · Portal del cliente: pantalla "Hoy" con registro de series
- Portal `/inicio` copiado de `design/mockups/portal-hoy.html` (menú lateral, barra inferior móvil, saludo, racha y semana, tarjeta "Rutina de hoy"). El cliente despliega un ejercicio, registra repeticiones y peso real por serie, y al final marca esfuerzo 1–10 y un comentario opcional para Jeff.
- Solo se muestran tarjetas con datos reales (sesión, objetivo, nutrición y progreso se agregarán cuando existan sus datos). Sin plan "training": bloqueo borroso. Sin rutina asignada: estado vacío.
- SQL: `0006_workout_logs.sql` (`workout_logs`, `set_logs`, `client_has_feature`, `log_set`, `finish_workout`, lectura de `exercises` para el cliente con plan; RLS: el plan se valida en la base).
- Código: `app/inicio/*`, `components/portal/*`, `lib/queries.ts` (useMe, useLogs, useLogSet, useFinish), `components/Providers.tsx` (perfil y precarga opcional).
- Revertir código: `git revert` del commit. Revertir SQL: `drop function finish_workout, log_set, client_has_feature; drop table set_logs, workout_logs; drop policy ex_client_read on public.exercises;` (borra los registros de entrenamiento).

## 2026-10-23 · 44bf02b · Entrenamiento por días en la ficha del cliente
- Pestaña **Entrenamiento** según mockup: plan activo, historial, días LUN–DOM, asignar rutina a un día (clona la plantilla para poder cambiar pesos solo en ese cliente), peso objetivo por ejercicio.
- SQL: `0005_training_plans.sql` (tablas `training_plans`, `plan_days`, `plan_items`; funciones `my_client_id`, `create_training_plan`, `assign_day`; RLS coach y lectura del cliente).
- Código: `components/coach/TrainingTab.tsx`, `lib/queries.ts`, `components/coach/ClientFicha.tsx`.
- Revertir código: `git revert` del commit. Revertir SQL: `drop function assign_day, create_training_plan, my_client_id; drop table plan_items, plan_days, training_plans;` (borra los planes asignados).

## 2026-10-23 · Contexto para asistentes y mockups en el repo
- Se agregan `docs/CONTEXT.md`, `AGENTS.md`, `design/` (10 mockups + guía de portado) y este CHANGELOG, para poder continuar con otro chat o asistente.
- Revertir: borrar esos archivos; no afecta a la app.

## 2026-10-23 · ab3d2c0 · Rework de rendimiento y flujo
- Qué: datos leídos/escritos desde el navegador con RLS, caché TanStack Query con precarga, modales del diseño (agenda), ficha con pestañas, `save_routine` atómico.
- Por qué: la app se sentía lenta (varios viajes en cadena al servidor por pantalla; sin estados de carga).
- SQL: `0004_save_routine_rpc.sql`. Código: `lib/queries.ts`, `components/Providers.tsx`, `components/coach/*`, páginas delgadas.
- Revertir: `git revert ab3d2c0`; SQL: `drop function public.save_routine(uuid,text,text,int,jsonb);`.

## 2026-10-23 · 2230303 · Rendimiento v1
- `getClaims()` en lugar de `getUser()`, sesión cacheada por petición, filtros en el cliente, esqueletos de carga. Revertir: `git revert 2230303`.

## 2026-10-23 · 0316371 · Fase 2A: panel del coach
- Shell del coach con CSS de los mockups, Clientes, Ejercicios, Rutinas; arreglo del texto borroso en `/pendiente`; página `/sin-perfil`.
- SQL: `0003_catalog.sql` (`exercises`, `routine_templates`, `template_items`, trigger `drop_client_on_coach`, limpieza de la ficha de cliente del coach).
- Revertir SQL: `drop trigger profile_became_coach on profiles; drop function drop_client_on_coach; drop table template_items, routine_templates, exercises;`.

## 2026-10-23 · bcc0dfb / 66eb697 · `.env.example`
- Se limpiaron los valores reales del archivo de plantilla (hechos por Cristian en GitHub). Los valores siguen en el historial de git; la clave anon es pública por diseño, pero el número de WhatsApp quedó expuesto en un repo público.

## 2026-10-21 · 723bb5e / f59ba64 · Fundación (Fases 1A y 1B)
- Next.js 14, marca, login/registro, rutas protegidas, estado "pendiente", PWA, FeatureGate (bloqueo borroso), panel de clientes inicial.
- SQL: `0001_foundation.sql` (`workspaces`, `profiles`, `plans`, `clients`, trigger `handle_new_user`, RLS), `0002_default_plans.sql` (planes Esencial y Completo, propuesta).

## 2026-10-21 · Documentos de producto (fuera del repo)
- Product Blueprint v1 y propuesta comercial para Jefferson González (versiones publicadas como documentos de Claude).
