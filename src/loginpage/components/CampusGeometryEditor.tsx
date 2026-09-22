import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, MapPinned } from 'lucide-react'
import { validatePolygon } from '@/lib/campusGeometry'
import type { GeoJsonPolygon } from '@/types/campus'

declare global { interface Window { L?: any } }

const leafletCss = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
const leafletJs = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
const drawCss = 'https://unpkg.com/leaflet-draw@1.0.4/dist/leaflet.draw.css'
const drawJs = 'https://unpkg.com/leaflet-draw@1.0.4/dist/leaflet.draw.js'

let loader: Promise<any> | undefined
const loadDraw = () => {
  if (window.L?.Control?.Draw) return Promise.resolve(window.L)
  if (loader) return loader
  loader = new Promise((resolve, reject) => {
    ;[leafletCss, drawCss].forEach((href) => {
      if (document.querySelector(`link[href="${href}"]`)) return
      const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = href; document.head.appendChild(link)
    })
    const loadScript = (src: string) => new Promise<void>((resolveScript, rejectScript) => {
      if (src === leafletJs && window.L) { resolveScript(); return }
      const script = document.createElement('script'); script.src = src; script.async = true; script.onload = () => resolveScript(); script.onerror = () => rejectScript(new Error('Map editor dependency could not load.')); document.head.appendChild(script)
    })
    void loadScript(leafletJs).then(() => loadScript(drawJs)).then(() => window.L?.Control?.Draw ? resolve(window.L) : reject(new Error('Map drawing controls could not load.'))).catch(reject)
  })
  return loader
}

const toLatLngs = (geometry: GeoJsonPolygon) => geometry.coordinates[0].map(([longitude, latitude]) => [latitude, longitude])
const toGeometry = (layer: any): GeoJsonPolygon => {
  const points = layer.getLatLngs()[0].map((point: { lat: number; lng: number }) => [point.lng, point.lat] as [number, number])
  const last = points[points.length - 1]
  if (points.length && (points[0][0] !== last?.[0] || points[0][1] !== last?.[1])) points.push([...points[0]] as [number, number])
  return { type: 'Polygon', coordinates: [points] }
}

interface CampusGeometryEditorProps { geometry: GeoJsonPolygon; onChange: (geometry: GeoJsonPolygon) => void }

export function CampusGeometryEditor({ geometry, onChange }: CampusGeometryEditorProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!elementRef.current) return
    let disposed = false
    let map: any
    void loadDraw().then((L) => {
      if (disposed || !elementRef.current) return
      map = L.map(elementRef.current, { scrollWheelZoom: false, zoomControl: true })
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: '&copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community' }).addTo(map)
      const editable = new L.FeatureGroup().addTo(map)
      const shape = L.polygon(toLatLngs(geometry), { color: '#00a859', fillOpacity: .22 }).addTo(editable)
      map.fitBounds(shape.getBounds(), { padding: [22, 22], animate: false })
      map.addControl(new L.Control.Draw({ position: 'topright', draw: { polygon: { allowIntersection: false, showArea: true, shapeOptions: { color: '#00a859' } }, polyline: false, rectangle: false, circle: false, marker: false, circlemarker: false }, edit: { featureGroup: editable, remove: true } }))
      const publish = (layer: any) => {
        const next = toGeometry(layer)
        const validation = validatePolygon(next)
        if (!validation.valid) { setError(validation.error ?? 'The polygon is invalid.'); return }
        setError('')
        onChange(next)
      }
      map.on(L.Draw.Event.CREATED, (event: { layer: any }) => { editable.clearLayers(); editable.addLayer(event.layer); publish(event.layer) })
      map.on(L.Draw.Event.EDITED, (event: { layers: { eachLayer: (callback: (layer: any) => void) => void } }) => event.layers.eachLayer(publish))
      map.on(L.Draw.Event.DELETED, () => setError('Draw a replacement polygon before saving this facility.'))
    }).catch((loadError: unknown) => !disposed && setError(loadError instanceof Error ? loadError.message : 'The geometry editor could not load.'))
    return () => { disposed = true; map?.remove() }
  // The editor deliberately owns the active geometry until it emits a valid change.
  // Recreating it only when the selected facility changes keeps edit handles stable.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div className="space-y-2"><p className="text-xs text-slate-600"><MapPinned className="mr-1 inline h-3.5 w-3.5" />Draw a replacement shape, or use the edit tool to move its points. Satellite imagery is supplied by Esri.</p><div ref={elementRef} className="h-[310px] overflow-hidden rounded-xl border border-slate-200 bg-slate-200" aria-label="Satellite geometry editor" />{error && <p className="flex items-start gap-1.5 text-xs font-medium text-amber-800"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{error}</p>}</div>
}

export default CampusGeometryEditor
