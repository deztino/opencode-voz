# opencode-voz

*[Read English Summary & Installation below](#english-summary--installation)*

Plugin de OpenCode **en español** y **solo para macOS** (no compatible con Windows ni Linux), con ida y vuelta completa por voz: lee en voz alta
las respuestas del asistente y permite dictar mensajes por micrófono directo al
chat desde la app de escritorio.

## Qué hace

Podés ver el detalle completo de todas las funcionalidades en [`FEATURES.md`](./FEATURES.md).

## Novedades (dictado, barra de controles y servidores remotos)

- **Sin popup de grabación:** mientras dictás, la barra arriba del cuadro de
  escritura muestra el medidor de voz en 8 segmentos, un semáforo **🔴 / 🟢**
  (si el audio sirve para transcribir o todavía no), **Pausar / Reanudar**,
  **Cancelar** y el botón principal **Enviar voz**. Al tocarlo, ese mismo botón
  pasa a **Transcribiendo…** y después a **Enviar en Ns**, con el mismo color
  rojo y sin cambiar de barra. Se ocultan las pills normales, incluida
  **Ajustes**, y vuelven al terminar.
- **Modo Zen por sesión (🤫 / 🧘‍♀️):** el primer botón de la barra silencia la
  lectura de esa sesión sin apagar el dictado ni sus beeps. Con el silencio
  prendido no se muestra **Escuchar** y **Charlar** no se puede activar.
- **Ajustes en un solo menú:** la pill **"⚙️ Ajustes"** abre un menú con
  APAGAR VOZ PLUGIN, 🗣Charlar, Género de Voz, Motor de lectura (Edge / macOS),
  Motor de dictado (Auto/ElevenLabs/Groq), Eco, Permisos en voz alta, Espera
  para enviar y Espera en charla contínua (2/3/5/10/20 segundos, tocás para
  ciclar cada una), Audio entre hilos (cortar anterior / esperar turno, lo mismo
  que `/cortar`), Reproducir el anterior, Corregir vocabulario (abre el archivo
  de palabras en orden alfabético, permite editarlo o borrar palabras y muestra
  arriba cantidad de palabras, caracteres y tokens aproximados, lo mismo que
  `/corregir`), Reglas de lectura y la **Versión** al final.
  Reemplaza a las cuatro pills que estaban en la barra; en remoto estos
  controles apuntan al plugin local.
- **Sesión que está hablando, visible en la lista:** la fila/pestaña de esa sesión muestra **🔊 Reproduciendo** mientras suena, **❚❚ En pausa** en amarillo si está en pausa, y nada si el audio está en cola o sintetizándose. Usa el mismo mecanismo de inyección de DOM que el plugin de horas (no hay slot oficial para esa lista), así que depende de atributos internos de OpenCode.
- **El texto va al compositor:** al transcribir, se agrega al final de lo que
  ya había escrito (con un espacio si hacía falta) y aparece **"Enviar en Ns"**;
  tocar ese pill envía de una vez (segundo clic después de "Enviar voz"), mientras
  que editar el texto cancela la cuenta para que mandes con Enter cuando
  quieras. Si había un borrador, sale
  completo en el mensaje; si cancelás, el borrador se restaura. Con **Charla
  contínua** prendida, la transcripción y la previsualización en el cuadro
  ocurren **recién cuando hacés una pausa** (3 s de silencio), nunca mientras
  seguís hablando, y al enviarse el cuadro queda limpio. En cada corte suena un
  beep suave para avisarte de que se cerró ese tramo.
- **Servidores remotos:** el dictado se transcribe en la Mac con las claves
  locales, así que no hace falta instalar el plugin ni las claves en el
  servidor. Las respuestas del servidor se leen también en la Mac, con el mismo
  motor de voz; **Voz / Pausar voz / Detener / Silenciar** funcionan igual que
  en una sesión local, y **Voz** repite el último mensaje remoto.
- **Sin solapes:** si se está leyendo otra sesión, el texto remoto corta esa
  lectura antes de empezar; los bloques de una misma sesión se encolan. Al
  apretar **Hablar** se corta la lectura en curso también en remoto.
- **Logs:** `~/.local/share/opencode/log/voz-dictado.log` para transcripciones y
  `~/.local/share/opencode/log/voz-remoto.log` para el diagnóstico de lectura
  remota, la repetición y cada inicio/corte de la cuenta regresiva.

### Lectura en voz alta (TTS)
- **Streaming oración por oración:** empieza a generar el audio mientras el
  asistente todavía está escribiendo (salteando bloques de código) y pre-genera
  la oración siguiente en paralelo.
- **Arranque rápido:** mantiene un trabajador de `edge-tts` y el reproductor
  nativo de macOS (`AVAudioPlayer`) listos en memoria apenas mandás un mensaje.
- **Apagado por sesión ("Voz ON / Voz OFF"):** pill a la izquierda de la barra
  que apaga lectura, avisos, Auto-mic y dictado solo en esa sesión (esconde el
  resto de las pills, corta de inmediato su audio y cola incluso entre
  instancias, y no interfiere con otras sesiones prendidas).
- **Modo Zen por sesión (🤫 / 🧘‍♀️):** silencia respuestas, avisos y la
  repetición solo en esa sesión, sin tocar el dictado ni sus beeps; con el
  silencio prendido **Escuchar** no aparece y **Charlar** queda bloqueado.
- **Versiones leídas bien:** `v0.2.49` o `0.2.49` se dicen "versión 0 punto 2
  punto 49" en vez de leer los puntos como si fueran frases.
- **Pausa real y repetición por sesión:** pill **"Voz"** arriba del cuadro de escritura:
  - **Voz** (gris): en reposo; al hacer clic repite el último mensaje leído de
    esa sesión al instante (separado por charla).
  - **Pausar voz** (verde): reproduciendo; al hacer clic pausa en el milisegundo
    exacto.
  - **Seguir voz** (rojo): en pausa; al hacer clic retoma desde donde quedó.
  - **Voz apagada** (gris): silenciado; al hacer clic vuelve a activar la voz.
- **Eco y avisos de actividad (con pill "Eco"):** lee tu mensaje (`"Tú: …"` en
  la voz contraria a la del asistente, omitiendo código, capturas completas de
  terminal Linux/SSH, tablas en columnas y HTML pegado), avisa "Trabajando",
  herramientas en uso ("Usando Leer", "Usando Terminal", etc.) y permisos
  pendientes. Desde **Ajustes > Eco** podés apagar el eco, "Trabajando." y
  herramientas dejando solo las respuestas y `"Permiso pendiente."`.
- **Voz femenina / masculina:** desde **Ajustes > Voz** alternás al instante
  entre Dalia (`es-MX-DaliaNeural`) y Carlos (`es-HN-CarlosNeural`), guardado
  y sincronizado entre instancias.
- **Corte automático y coordinación entre sesiones (`/cortar`):** por defecto
  en modo **cortar**, apenas otra sesión empieza a responder frena al instante
  el audio anterior (incluso entre proyectos distintos) para que nunca se
  mezclen dos voces. Con `/cortar` alternás a modo **esperar turno** (y
  viceversa), guardado y sincronizado entre instancias.
- **Motor dual:** `edge` (voces neuronales de Microsoft, requiere internet) o
  `say` (voz local de macOS, offline). En `auto` usa `edge` si está instalado.

### Dictado por voz (STT), VAD y Auto-mic
- **Botón "🎤 Hablar"** con borde rojo bien visible (relleno rojo al presionarlo o
  mientras graba) al lado de "Voz" arriba del cuadro de escritura:
  - Corta y bloquea la voz del asistente, pide el micrófono en silencio y suena
    el beep antes de empezar a grabar. No se abre ningún modal: la charla de
    atrás queda totalmente visible y se puede scrollear mientras dictás.
  - Mientras grabás, la barra muestra **nivel de micrófono en 8 segmentos**
    (`████░░░░`) junto a los segundos, un **semáforo 🔴 / 🟢** (todavía no hay
    audio válido / ya hay audio válido), más **Pausar / Reanudar**, **Cancelar**
    y **Enviar voz**. `Enter` corta y transcribe al instante.
  - Al transcribir, el mismo botón pasa a **Transcribiendo…** y después a
    **Enviar en Ns**; el medidor, el semáforo y **Cancelar** quedan en su lugar,
    y el botón conserva el mismo fondo rojo en todas las fases.
  - Al transcribir, el texto se agrega al final del compositor con una cuenta
    regresiva: tocá el pill **"Enviar en Ns"** y se envía de una vez; si editás
    el texto se cancela la cuenta para que lo mandes con Enter, o esperás a que
    se envíe solo.
  - Transcribe con **ElevenLabs Scribe v3** o **Groq Whisper**, elegible desde
    **Ajustes > Motor** (automático con respaldo, o uno solo),
    usando vocabulario personalizado desde `~/.config/opencode/voz-vocabulario.md`,
    editable desde `/corregir` (el diálogo muestra el archivo completo en orden
    alfabético y permite cambiar o borrar palabras) o rápido con `/corregir palabra`.
  - Cada intento queda en `~/.local/share/opencode/log/voz-dictado.log`
    (incluyendo si se envió vocabulario y cuántos términos/caracteres), y si
    falta la clave del motor elegido el popup avisa cuál falta.
- **Modo 🗣Charlar por sesión** (**Ajustes > 🗣Charlar** o el pill de la barra):
  mientras esté prendido en una sesión, vuelve a abrir el micrófono
  automáticamente al terminar cada respuesta **de esa sesión y solo si la estás
  mirando** (si la respuesta llega a otra sesión, el mic no se abre), salteando
  la tanda si estás escribiendo con teclado, y cierra solo si pasan 8 segundos
  sin voz. Al decir **"dejar de escuchar"**, **"deja de escuchar"**, **"parar dictado"** o **"para dictado"**
  con la pill prendida (aunque hayas tocado Hablar), **envía el texto y sigue
  escuchando**; con la pill apagada, apaga la Charla contínua con beep largo y
  no envía. En remoto se dispara con el evento local
  `lecturaTerminada` (el plugin no ve los eventos del servidor ajeno, así que
  no emitía `turnoTerminado`). **Esto es intencional y confirmado por el usuario:** con la pill prendida, "dejar de escuchar" **envía lo dictado** (sacando la frase del mensaje) y sigue escuchando; con la pill apagada, cierra sin enviar. No cambiar esta regla.
- **Efectos de sonido:** `assets/beep.wav` al abrir el popup de dictado,
  `assets/beep-error.wav` (largo y agudo) si pasan 8 segundos sin voz, al
  apagar Auto-mic por voz o si falla la transcripción, `assets/staplebops-01.aac`
  al cortar la grabación y `assets/staplebops-02.aac` al enviar el dictado y al
  finalizar la lectura.

### Comandos
- `/cortar` — Alterna entre cortar el audio de otra sesión (por defecto) o esperar turno.
- `/corregir palabra` — Agrega una palabra o frase al vocabulario de dictado.
- `/corregir` o `/corregir lista` — Muestra las palabras guardadas en orden alfabético, permite sumar nuevas y editar o borrar las existentes.
- **Reglas de lectura:** abrí **Ajustes > Reglas de lectura** (o el comando "Editar reglas de lectura") y editá el archivo `~/.config/opencode/voz-limpieza.md` con reglas `texto a buscar -> texto que se dice` (lado derecho vacío para borrar, líneas con `;` son comentarios). Viene con `*` suprimido, `#` → "número" y `codigo_corto=leer` para que se lea el texto dentro de los bloques de código; también podés poner `decir` o `omitir`. Se recarga sola al guardar.
- **Frases para cortar:** "dejar de escuchar", "deja de escuchar", "dejar de dictar", "deja de dictar", "parar dictado" y "para dictado" (misma regla intencional: con charla prendida envía lo dictado y sigue escuchando; con la charla apagada cierra sin enviar). **"Enviar ahora"** (también "enviá ahora", "mandar ahora" y "mandá ahora") manda lo dictado al final de la frase **aunque la pill esté apagada**, sin incluir la frase en el mensaje. El "Gracias." fantasma que el reconocimiento agrega al final de una transcripción se descarta (antes solo detrás de esas frases).
- Paleta de comandos: **Vocabulario de voz (`/corregir`)**, **Cortar audio de
  otro hilo (`/cortar`)**, **Cambiar voz femenina o masculina**, **🗣Charlar**,
  **Hablar mensaje por voz**, **Editar reglas de lectura**, **Pausar o seguir la
  voz**, **Repetir el último mensaje**, **Detener la voz**, **Silenciar o activar la voz**.

## Estructura

```text
src/index.ts   motor de voz, trabajadores persistentes, eventos, avisos y transcripción (servidor)
src/rpc.ts     contrato RPC entre la parte gráfica y el servidor
src/gui.tsx    pills ("Voz", "🎤 Hablar", "🔊 Escuchar", "⚙️ Ajustes"), VAD, compositor y comandos (app de escritorio)
assets/        efectos de sonido (beep.wav, staplebops-01.aac, staplebops-02.aac)
FEATURES.md    descripción completa de todas las funcionalidades del sistema
```

## Compilar

```bash
npm install
npm run build
```

Genera `dist/gui-experimental.cjs`, que es lo que carga la app de escritorio.

## Instalar

1. Clonar el repositorio y compilar la parte gráfica:

   ```bash
   git clone https://github.com/deztino/opencode-voz.git ~/opencode-voz
   cd ~/opencode-voz
   npm install
   npm run build
   ```

2. Agregar el plugin en `~/.config/opencode/opencode.json`:

   ```json
   "plugins": ["/Users/tu-usuario/opencode-voz"]
   ```

3. (Opcional, para mejores voces en streaming) Instalar `edge-tts`:

   ```bash
   pipx install edge-tts
   ```

   Si no está instalado, usa automáticamente la voz local `say` de macOS.

4. Para usar el dictado por voz, agregar las claves en
   `~/.config/opencode/.env` (con una alcanza; con las dos tenés respaldo):

   ```bash
   ELEVENLABS_API_KEY=tu_clave
   GROQ_API_KEY=tu_clave
   ```

5. Reiniciar la app de escritorio (Cmd+Q y volver a abrir).

## Variables de entorno

| Variable | Para qué |
| --- | --- |
| `OPENCODE_TTS_ENGINE` | `edge`, `say` o `auto` (por defecto) |
| `OPENCODE_TTS_CONCURRENCIA` | `cortar` (por defecto) o `esperar` cuando hablan dos sesiones a la vez |
| `OPENCODE_TTS_VOICE` | voz femenina de `edge-tts` (por defecto `es-MX-DaliaNeural`) |
| `OPENCODE_TTS_MALE_VOICE` | voz masculina de `edge-tts` (por defecto `es-HN-CarlosNeural`) |
| `OPENCODE_TTS_RATE` | velocidad de `edge-tts` (por ejemplo `+10%`) |
| `OPENCODE_TTS_SAY_VOICE` | voz femenina de respaldo de macOS (por defecto `Mónica`) |
| `OPENCODE_TTS_SAY_MALE_VOICE` | voz masculina de respaldo de macOS (por defecto `Carlos`) |
| `OPENCODE_TTS_RATE_SAY` | palabras por minuto de `say` |
| `ELEVENLABS_API_KEY` | clave para transcripción con ElevenLabs Scribe |
| `GROQ_API_KEY` | clave alternativa para transcripción con Groq Whisper |
| `OPENCODE_STT_ELEVENLABS_MODEL` | modelo de ElevenLabs (por defecto `scribe_v3`) |
| `OPENCODE_STT_LANG` | idioma ISO-639-3 para ElevenLabs (por defecto `spa`) |
| `OPENCODE_STT_GROQ_MODEL` | modelo de Groq (por defecto `whisper-large-v3-turbo`) |
| `OPENCODE_STT_GROQ_LANG` | idioma para Groq (por defecto `es`) |
| `OPENCODE_STT_VOCAB_FILE` | ruta al archivo de vocabulario (por defecto `~/.config/opencode/voz-vocabulario.md`) |

---

## English Summary & Installation

**opencode-voz** is a full-duplex Spanish voice plugin for **OpenCode Desktop on macOS** (macOS only; not compatible with Windows or Linux). It provides real-time sentence-by-sentence streaming text-to-speech (TTS) and microphone speech-to-text (STT) dictation with Voice Activity Detection (VAD) and hands-free continuous conversation mode directly inside the OpenCode Desktop UI.

> **Language note:** The UI controls and default voices are designed for Spanish (`es`), though voices and STT language codes can be customized via environment variables (`OPENCODE_TTS_VOICE`, `OPENCODE_STT_GROQ_LANG`, `OPENCODE_STT_LANG`).

### Quick Install (macOS)

1. **Clone and build the desktop UI bundle:**
   ```bash
   git clone https://github.com/deztino/opencode-voz.git ~/opencode-voz
   cd ~/opencode-voz
   npm install
   npm run build
   ```

2. **Add the plugin to `~/.config/opencode/opencode.json`:**
   ```json
   "plugins": ["/Users/your-username/opencode-voz"]
   ```

3. **(Optional) Install `edge-tts` for neural streaming voices:**
   ```bash
   pipx install edge-tts
   ```
   If `edge-tts` is not installed, the plugin automatically falls back to macOS native `say` offline voices.

4. **Required for voice dictation (STT):** Add at least one API key (`GROQ_API_KEY` for Groq Whisper or `ELEVENLABS_API_KEY` for ElevenLabs Scribe v3; having both enables automatic fallback) in `~/.config/opencode/.env`:
   ```bash
   GROQ_API_KEY=your_groq_key
   ELEVENLABS_API_KEY=your_elevenlabs_key
   ```

5. **Restart OpenCode Desktop** (`Cmd+Q` and reopen).
