type GsapRuntime = { gsap: any; ScrollTrigger: any }

declare global {
  interface Window {
    gsap?: any
    ScrollTrigger?: any
  }
}

const scripts = new Map<string, Promise<void>>()

function loadScript(src: string) {
  const active = scripts.get(src)
  if (active) return active

  const next = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null
    if (existing?.dataset.loaded === 'true') {
      resolve()
      return
    }
    const script = existing ?? document.createElement('script')
    script.async = true
    script.src = src
    script.onload = () => {
      script.dataset.loaded = 'true'
      resolve()
    }
    script.onerror = () => reject(new Error(`Could not load ${src}`))
    if (!existing) document.head.appendChild(script)
  })
  scripts.set(src, next)
  return next
}

/** Loads GSAP only when a motion-enhanced public section mounts. */
export async function loadGsap(): Promise<GsapRuntime> {
  if (!window.gsap) await loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js')
  if (!window.ScrollTrigger) await loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js')
  if (!window.gsap || !window.ScrollTrigger) throw new Error('GSAP is unavailable.')
  window.gsap.registerPlugin(window.ScrollTrigger)
  return { gsap: window.gsap, ScrollTrigger: window.ScrollTrigger }
}
