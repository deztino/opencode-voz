import type { Context } from "@opencode/plugin/gui"
import { onCleanup } from "solid-js"

/**
 * OpenCode no tiene un slot para la lista de sesiones de la izquierda (ni para
 * las pestañas): este módulo inyecta una marca en el DOM, igual que hace el
 * plugin opencode-session-timestamps con sus relojes. Depende de atributos
 * internos de la app, así que una actualización de OpenCode puede romperlo.
 */
const SIDEBAR_ROW = "[data-titlebar-tab-action]"
const TAB_LINK = "[data-titlebar-tab-link]"
const SESSION_IN_HREF = /\/session\/(ses_[A-Za-z0-9]+)/
const FALLBACK_TITLE = /^(New session|Child session) - \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
const ATRIBUTO = "data-voz-indicador"
const SELECTORES = `${SIDEBAR_ROW}, ${TAB_LINK}`

type Icono = "🔊" | "❚❚"
type EstadoIndicador = { sessionID?: string; icono?: Icono }

/** La app le quita el sufijo de fecha a las sesiones nuevas en el título que muestra. */
const tituloVisible = (titulo: string | undefined) =>
  titulo ? (titulo.match(FALLBACK_TITLE)?.[1] ?? titulo) : undefined

export function instalarIndicadorSesion(ctx: Context, estado: () => EstadoIndicador): () => void {
  if (typeof document === "undefined") return () => {}

  let detenido = false
  let temporizador: ReturnType<typeof setTimeout> | undefined

  /** Título de la sesión, solo si es único: el sidebar no trae el id y dos títulos iguales no se distinguen. */
  const tituloDe = (sessionID: string): string | undefined => {
    const sesiones: Array<{ id: string; titulo?: string }> = []
    for (const serverID of ctx.servers.list()) {
      for (const sesion of ctx.servers.get(serverID)?.data?.session?.list() ?? []) {
        sesiones.push({ id: sesion.id, titulo: tituloVisible(sesion.title) })
      }
    }
    const cuenta = new Map<string, number>()
    for (const sesion of sesiones) {
      if (sesion.titulo) cuenta.set(sesion.titulo, (cuenta.get(sesion.titulo) ?? 0) + 1)
    }
    const propia = sesiones.find((sesion) => sesion.id === sessionID)
    return propia?.titulo && cuenta.get(propia.titulo) === 1 ? propia.titulo : undefined
  }

  const textoDelEstado = (icono: Icono) => (icono === "❚❚" ? "En pausa" : "Reproduciendo")

  const aplicar = (parent: HTMLElement, id: string | undefined, icono: Icono | undefined, side: boolean) => {
    const marca = parent.querySelector<HTMLElement>(`:scope > [${ATRIBUTO}]`)
    if (!id || !icono) {
      marca?.remove()
      return
    }
    const contenido = `${icono}${textoDelEstado(icono)}`
    if (marca && marca.textContent === contenido) return
    const span = marca ?? document.createElement("span")
    if (!marca) {
      span.setAttribute(ATRIBUTO, side ? "side" : "tab")
      // Los renglones del sidebar terminan con el glifo cuadrado de "trabajando".
      // Si está el plugin de horas, su marca va justo antes de ese glifo: la nuestra
      // va antes de la de horas (el lugar que ocuparía si se desinstala).
      const referencia =
        parent.querySelector<HTMLElement>(':scope > [data-ocst-kind^="trail-side"]') ??
        parent.lastElementChild
      if (side && referencia) parent.insertBefore(span, referencia)
      else parent.append(span)
    }
    const texto = document.createElement("span")
    texto.className = "voz-indicador-texto"
    texto.textContent = textoDelEstado(icono)
    const emoji = document.createElement("span")
    emoji.className = "voz-indicador-icono"
    emoji.textContent = icono
    span.replaceChildren(emoji, texto)
    span.dataset.pausa = icono === "❚❚" ? "true" : "false"
  }

  const render = () => {
    if (detenido) return
    const { sessionID, icono } = estado()
    const objetivo = sessionID && icono ? sessionID : undefined
    const tituloObjetivo = objetivo ? tituloDe(objetivo) : undefined

    document.querySelectorAll<HTMLElement>(SIDEBAR_ROW).forEach((row) => {
      const titulo = row.getAttribute("title")?.trim()
      aplicar(row, titulo && titulo === tituloObjetivo ? objetivo : undefined, icono, true)
    })

    document.querySelectorAll<HTMLAnchorElement>(TAB_LINK).forEach((link) => {
      const id = link.getAttribute("href")?.match(SESSION_IN_HREF)?.[1]
      aplicar(link, id && id === objetivo ? id : undefined, icono, false)
    })
  }

  const schedule = () => {
    if (detenido || temporizador) return
    temporizador = setTimeout(() => {
      temporizador = undefined
      render()
    }, 60)
  }

  const esMarca = (n: Node) => n instanceof Element && n.hasAttribute(ATRIBUTO)

  let observador: MutationObserver | undefined
  const iniciarObservador = () => {
    if (observador || detenido || !document.body) return
    observador = new MutationObserver((records) => {
      if (detenido) return
      for (const record of records) {
        if (record.type !== "childList") continue
        const target = record.target
        if (target instanceof Element && target.closest(`[${ATRIBUTO}]`)) continue
        if (target instanceof Element && target.closest(SELECTORES)) {
          schedule()
          return
        }
        for (const n of [...record.addedNodes, ...record.removedNodes]) {
          if (esMarca(n)) continue
          if (n instanceof Element && (n.matches(SELECTORES) || n.querySelector(SELECTORES))) {
            schedule()
            return
          }
        }
      }
    })
    observador.observe(document.body, { childList: true, subtree: true })
  }

  const esperaBody = setInterval(() => {
    if (document.body) {
      clearInterval(esperaBody)
      iniciarObservador()
    }
  }, 100)
  iniciarObservador()
  schedule()

  onCleanup(() => {
    detenido = true
    clearInterval(esperaBody)
    observador?.disconnect()
    if (temporizador) clearTimeout(temporizador)
    document.querySelectorAll<HTMLElement>(`[${ATRIBUTO}]`).forEach((n) => n.remove())
  })

  return schedule
}
