// ============================================================
// PROTECTED COMPONENT — DO NOT MODIFY WITHOUT EXPLICIT INSTRUCTION
// This is the NSS Interactive Campus Satellite Map.
// Do not change: map provider, satellite imagery, coordinates,
// markers, controls, layout, interactions, or data.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, ImageOff, MapPin, Maximize2, Minimize2, RotateCcw, Search } from 'lucide-react'
import campusSeedJson from '@/data/campusFacilities.json'
import { campusCategoryLabels, campusMapCopy } from '@/data/campusMapCopy'
import { calculatePolygonAreaSqM } from '@/lib/campusGeometry'
import { getCampus, getCampusFacilities } from '@/services/firestoreService'
import type { CampusCategory, CampusLocale, CampusSeedData, ResolvedCampusFacility, ResolvedCampusRecord } from '@/types/campus'
import { useReducedMotion } from '@/hooks/useReducedMotion'

declare global {
  interface Window { L?: any }
}

type LeafletMap = any
type LeafletLayer = any
type CampusFilter = 'all' | 'academic' | 'science' | 'library' | 'residential' | 'sports' | 'admin' | 'services'
const campusSeed = campusSeedJson as unknown as CampusSeedData
const leafletScriptUrl = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
const leafletStyleUrl = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'

const categoryColours: Record<CampusCategory, string> = {
  classrooms: '#2563eb', science: '#00a859', resource: '#0f766e', admin: '#4f46e5', sports: '#f59e0b', boarding_dining: '#db2777',
}

const filterDefinitions: Array<{ value: CampusFilter; categories: CampusCategory[] }> = [
  { value: 'all', categories: ['classrooms', 'science', 'resource', 'admin', 'sports', 'boarding_dining'] },
  { value: 'academic', categories: ['classrooms', 'science', 'resource'] },
  { value: 'science', categories: ['science'] },
  { value: 'library', categories: ['resource'] },
  { value: 'residential', categories: ['boarding_dining'] },
  { value: 'sports', categories: ['sports'] },
  { value: 'admin', categories: ['admin'] },
  { value: 'services', categories: ['boarding_dining'] },
]

const isResidential = (facility: ResolvedCampusFacility) => /dormitory|hostel/i.test(facility.name)
const isService = (facility: ResolvedCampusFacility) => /dining|canteen|restaurant|store/i.test(facility.name)
const escapeMapLabel = (value: string) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[character] ?? character))
const facilitySymbol = (facility: ResolvedCampusFacility) => {
  if (facility.category === 'resource') return '▣'
  if (facility.category === 'science') return '⚗'
  if (facility.category === 'sports') return '★'
  if (facility.category === 'admin') return '▤'
  if (/dormitory|hostel/i.test(facility.name)) return '⌂'
  if (/dining|canteen|store/i.test(facility.name)) return '◆'
  return '▦'
}

const getInitialLocale = (): CampusLocale => {
  if (typeof document === 'undefined') return 'en'
  const language = document.documentElement.lang.toLowerCase()
  return language.startsWith('fr') ? 'fr' : language.startsWith('rw') ? 'rw' : 'en'
}

const toResolvedSeed = (locale: CampusLocale): { campus: ResolvedCampusRecord; facilities: ResolvedCampusFacility[] } => ({
  campus: {
    ...campusSeed.campus,
    name: campusSeed.campus.name[locale] ?? campusSeed.campus.name.en ?? campusSeed.campus.id,
  },
  facilities: campusSeed.facilities
    .filter((facility) => facility.published)
    .map((facility) => {
      const translation = facility.translations[locale] ?? facility.translations.en
      return {
        ...facility,
        name: translation?.name ?? facility.slug,
        description: translation?.description ?? '',
        ...(facility.cta ? { cta: { href: facility.cta.href, label: facility.cta.label[locale] ?? facility.cta.label.en ?? 'Open' } } : {}),
      }
    }),
})

let leafletLoader: Promise<any> | undefined
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L)
  if (leafletLoader) return leafletLoader
  leafletLoader = new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${leafletStyleUrl}"]`)) {
      const style = document.createElement('link')
      style.rel = 'stylesheet'
      style.href = leafletStyleUrl
      document.head.appendChild(style)
    }
    const script = document.createElement('script')
    script.src = leafletScriptUrl
    script.async = true
    script.onload = () => window.L ? resolve(window.L) : reject(new Error('Leaflet did not load.'))
    script.onerror = () => reject(new Error('Leaflet could not load.'))
    document.head.appendChild(script)
  })
  return leafletLoader
}

const positionToLatLng = ([longitude, latitude]: [number, number]) => [latitude, longitude]
const polygonToLatLngs = (facility: ResolvedCampusFacility) => facility.geometry.coordinates.map((ring) => ring.map(positionToLatLng))
const safeExternalHref = (href: string) => /^https?:\/\//i.test(href) ? href : href.startsWith('/') ? href : undefined

interface CampusMapProps { locale?: CampusLocale }

export function CampusMap({ locale: requestedLocale }: CampusMapProps) {
  const locale = requestedLocale ?? getInitialLocale()
  const copy = campusMapCopy[locale]
  const reducedMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const layersRef = useRef<Map<string, LeafletLayer>>(new Map())
  const markerLayerRef = useRef<LeafletLayer | null>(null)
  const drawLayersRef = useRef<() => void>(() => undefined)
  const [campus, setCampus] = useState<ResolvedCampusRecord | null>(null)
  const [facilities, setFacilities] = useState<ResolvedCampusFacility[]>([])
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<CampusFilter>('all')
  const [search, setSearch] = useState('')
  const [mapError, setMapError] = useState(false)
  const [tileError, setTileError] = useState(false)
  const [mapEnabled, setMapEnabled] = useState(false)
  const [usingFallback, setUsingFallback] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    let active = true
    const fallback = toResolvedSeed(locale)
    setCampus(fallback.campus)
    setFacilities(fallback.facilities)
    setUsingFallback(true)
    void Promise.all([getCampus(locale), getCampusFacilities(locale)]).then(([liveCampus, liveFacilities]) => {
      if (!active || !liveCampus || !liveFacilities.length) return
      setCampus(liveCampus)
      setFacilities(liveFacilities)
      setUsingFallback(false)
    })
    return () => { active = false }
  }, [locale])

  const visibleFacilities = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase()
    return facilities.filter((facility) => {
      const matchesCategory = activeCategory === 'all'
        || (activeCategory === 'residential' && isResidential(facility))
        || (activeCategory === 'services' && isService(facility))
        || filterDefinitions.find((filter) => filter.value === activeCategory)?.categories.includes(facility.category)
      const matchesSearch = !normalized || `${facility.name} ${facility.description}`.toLocaleLowerCase().includes(normalized)
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, facilities, search])
  const selected = facilities.find((facility) => facility.slug === selectedSlug) ?? null

  const resetMap = useCallback(() => {
    if (!campus) return
    if (mapRef.current) {
      mapRef.current.fitBounds(campus.boundary.coordinates[0].map(positionToLatLng), { padding: [28, 28], animate: !reducedMotion })
    }
    setSelectedSlug(null)
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
  }, [campus, reducedMotion])

  const selectFacility = useCallback((facility: ResolvedCampusFacility, syncHash = true) => {
    setSelectedSlug(facility.slug)
    window.requestAnimationFrame(() => {
      const surface = surfaceRef.current
      if (!surface || document.fullscreenElement) return
      const top = surface.getBoundingClientRect().top
      const headerOffset = window.innerWidth >= 640 ? 84 : 76
      if (top < headerOffset) window.scrollBy({ top: top - headerOffset, behavior: reducedMotion ? 'auto' : 'smooth' })
    })
    const map = mapRef.current
    if (map) map.flyToBounds(facility.geometry.coordinates[0].map(positionToLatLng), { padding: [36, 36], maxZoom: 20, animate: !reducedMotion, duration: reducedMotion ? 0 : .65 })
    if (syncHash) window.history.replaceState(null, '', `#facility=${encodeURIComponent(facility.slug)}`)
  }, [reducedMotion])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await surfaceRef.current?.requestFullscreen()
    } catch {
      // A browser may block fullscreen without a direct user gesture. The normal map remains usable.
    }
  }, [])

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === surfaceRef.current)
      window.setTimeout(() => mapRef.current?.invalidateSize(), 60)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    if (!search.trim() || !visibleFacilities.length) return
    const firstMatch = visibleFacilities[0]
    if (firstMatch.slug !== selectedSlug) selectFacility(firstMatch)
  }, [search, selectedSlug, selectFacility, visibleFacilities])

  drawLayersRef.current = () => {
    const map = mapRef.current
    const L = window.L
    if (!map || !L) return
    layersRef.current.forEach((layer) => map.removeLayer(layer))
    layersRef.current.clear()
    markerLayerRef.current?.clearLayers()
    const visibleSet = new Set(visibleFacilities.map((facility) => facility.id))
    facilities.forEach((facility) => {
      if (!visibleSet.has(facility.id)) return
      const active = facility.slug === selectedSlug
      const polygon = L.polygon(polygonToLatLngs(facility), {
        color: categoryColours[facility.category], weight: active ? 4 : 2, opacity: 1,
        fillColor: categoryColours[facility.category], fillOpacity: active ? .42 : .24, className: 'nss-campus-polygon',
      })
      polygon.bindTooltip(facility.name, { direction: 'top', sticky: true })
      polygon.on({ mouseover: () => polygon.setStyle({ fillOpacity: .5, weight: 4 }), mouseout: () => polygon.setStyle({ fillOpacity: active ? .42 : .24, weight: active ? 4 : 2 }), click: () => selectFacility(facility) })
      polygon.addTo(map)
      layersRef.current.set(facility.id, polygon)
      if (map.getZoom() >= 17) {
        const center = polygon.getBounds().getCenter()
        const marker = L.marker(center, { keyboard: true, title: facility.name, icon: L.divIcon({ className: 'nss-campus-marker-wrap', html: `<span class="nss-campus-marker" style="--facility-colour:${categoryColours[facility.category]}">${facilitySymbol(facility)}</span>${map.getZoom() >= 18 ? `<span class="nss-campus-label">${escapeMapLabel(facility.name)}</span>` : ''}`, iconSize: [28, 28], iconAnchor: [14, 14] }) })
        marker.on('click keypress', () => selectFacility(facility))
        markerLayerRef.current?.addLayer(marker)
      }
    })
  }

  useEffect(() => { drawLayersRef.current() }, [facilities, selectedSlug, visibleFacilities])

  useEffect(() => {
    const onHashChange = () => {
      const match = window.location.hash.match(/^#facility=([^&]+)/)
      const facility = facilities.find((item) => item.slug === decodeURIComponent(match?.[1] ?? ''))
      if (facility) selectFacility(facility, false)
      else if (!window.location.hash) setSelectedSlug(null)
    }
    onHashChange()
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [facilities, selectFacility])

  useEffect(() => {
    if (!containerRef.current || !campus) return
    let disposed = false
    let removeKeyHandler: (() => void) | undefined
    setMapError(false)
    void loadLeaflet().then((L) => {
      if (disposed || !containerRef.current) return
      const map = L.map(containerRef.current, { scrollWheelZoom: false, zoomControl: true, preferCanvas: true, keyboard: true, attributionControl: true })
      mapRef.current = map
      const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: '&copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community' })
      const satelliteWithLabels = L.layerGroup([
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: '&copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community' }),
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: '&copy; Esri' }),
      ])
      const streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxNativeZoom: 19, maxZoom: 21, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' })
      satellite.on('tileerror', () => !disposed && setTileError(true))
      satellite.addTo(map)
      L.control.layers({ Satellite: satellite, 'Satellite + labels': satelliteWithLabels, Streets: streets }, undefined, { position: 'bottomright' }).addTo(map)
      const boundary = L.polygon(campus.boundary.coordinates.map((ring) => ring.map(positionToLatLng)), { color: '#ffffff', weight: 2, opacity: .92, dashArray: '7 7', fill: false, interactive: false }).addTo(map)
      boundary.bringToBack()
      markerLayerRef.current = L.layerGroup().addTo(map)
      map.fitBounds(campus.boundary.coordinates[0].map(positionToLatLng), { padding: [30, 30], animate: false })
      map.on('click', () => { setMapEnabled(true); map.scrollWheelZoom.enable() })
      map.on('zoomend', () => drawLayersRef.current())
      const keyHandler = (event: KeyboardEvent) => { if (event.key === 'Escape') resetMap() }
      document.addEventListener('keydown', keyHandler)
      removeKeyHandler = () => document.removeEventListener('keydown', keyHandler)

      drawLayersRef.current()
    }).catch(() => !disposed && setMapError(true))
    return () => {
      disposed = true
      removeKeyHandler?.()
      mapRef.current?.remove()
      mapRef.current = null
      layersRef.current.clear()
      markerLayerRef.current = null
    }
  }, [attempt, campus, resetMap])

  const currentIndex = selected ? facilities.findIndex((facility) => facility.slug === selected.slug) : -1
  const navigate = (step: -1 | 1) => {
    if (!facilities.length || currentIndex < 0) return
    selectFacility(facilities[(currentIndex + step + facilities.length) % facilities.length])
  }

  return <section id="campus-map" className="campus-map-section py-20 sm:py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <header className="mx-auto mb-10 max-w-3xl text-center">
        <p className="campus-map-eyebrow"><MapPin aria-hidden="true" className="h-3.5 w-3.5" />{copy.eyebrow}</p>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">{copy.title}</h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{copy.intro}</p>
      </header>
      <div className="campus-map-card">
        <nav className="sr-only" aria-label={`${copy.allPlaces} – keyboard facility list`}>
          <ul>{facilities.map((facility) => <li key={facility.id}><button type="button" onClick={() => selectFacility(facility)}>{facility.name}</button></li>)}</ul>
        </nav>
        <div className="flex flex-col gap-5 border-b border-slate-200 p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div><h3 className="text-xl font-bold text-slate-950">{copy.mapTitle}</h3><p className="mt-1 text-sm text-slate-600">{copy.mapHelp}</p></div>
            <label className="campus-map-search"><Search aria-hidden="true" className="h-4 w-4" /><span className="sr-only">{copy.search}</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.search} /></label>
          </div>
          <div className="campus-map-filter-row" aria-label="Campus categories">
            {filterDefinitions.map((filter) => <button key={filter.value} type="button" onClick={() => setActiveCategory(filter.value)} className={`campus-map-filter ${activeCategory === filter.value ? 'is-active' : ''}`}>{copy.filters[filter.value]}</button>)}
          </div>
        </div>
        {usingFallback && <p className="campus-map-notice">{copy.offlineData}</p>}
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1.55fr)_minmax(290px,.8fr)]">
          <div ref={surfaceRef} className={`campus-map-surface relative min-h-[420px] bg-slate-300 sm:min-h-[560px] ${isFullscreen ? 'campus-map-fullscreen' : ''}`}>
            {!mapError && <div ref={containerRef} className="absolute inset-0" aria-label="Interactive satellite map of Nyagatare Secondary School campus" />}
            {!mapError && !mapEnabled && <div className="campus-map-lock" aria-live="polite">{copy.mapLocked}</div>}
            {tileError && <div className="campus-map-tile-error" role="status">{copy.tilesFailed}</div>}
            {mapError && <MapUnavailable text={copy.mapUnavailable} retryLabel={copy.retry} onRetry={() => { setMapError(false); setAttempt((value) => value + 1) }} />}
            <CampusLegend copy={copy} />
            <button type="button" onClick={resetMap} className="campus-map-reset" aria-label={copy.allPlaces}><RotateCcw className="h-4 w-4" />{copy.allPlaces}</button>
            <button type="button" onClick={() => void toggleFullscreen()} className="campus-map-fullscreen-toggle" aria-label={isFullscreen ? copy.exitFullscreen : copy.fullscreen}>{isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
          </div>
          <aside className="border-t border-slate-200 bg-slate-50 lg:border-l lg:border-t-0">
            {selected ? <FacilityDetails facility={selected} facilities={facilities} copy={copy} categoryLabel={campusCategoryLabels[locale][selected.category]} onAll={resetMap} onNavigate={navigate} /> : <FacilityList facilities={visibleFacilities} copy={copy} locale={locale} onSelect={selectFacility} />}
          </aside>
        </div>
        {campus && <CampusLocationCard campus={campus} copy={copy} />}
      </div>
    </div>
  </section>
}

function MapUnavailable({ text, retryLabel, onRetry }: { text: string; retryLabel: string; onRetry: () => void }) {
  return <div className="campus-map-unavailable" role="alert"><MapPin className="h-8 w-8" /><p>{text}</p><button type="button" onClick={onRetry}>{retryLabel}</button></div>
}

function CampusLegend({ copy }: { copy: typeof campusMapCopy.en }) {
  const items: Array<{ category: CampusCategory; label: string }> = [
    { category: 'classrooms', label: copy.filters.academic }, { category: 'science', label: copy.filters.science }, { category: 'resource', label: copy.filters.library },
    { category: 'admin', label: copy.filters.admin }, { category: 'sports', label: copy.filters.sports }, { category: 'boarding_dining', label: copy.filters.services },
  ]
  return <div className="campus-map-legend" aria-label={copy.legend}><strong>{copy.legend}</strong>{items.map((item) => <span key={item.category}><i style={{ background: categoryColours[item.category] }} />{item.label}</span>)}</div>
}

function CampusLocationCard({ campus, copy }: { campus: ResolvedCampusRecord; copy: typeof campusMapCopy.en }) {
  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${campus.pin.latitude},${campus.pin.longitude}`
  return <aside className="campus-map-location-card" aria-label={copy.location}>
    <div><p>{copy.location}</p><h4>{campus.name}</h4><span>Nyagatare, Rwanda</span></div>
    <div className="campus-map-location-coordinates"><small>{copy.coordinates}</small><strong>{campus.pin.latitude}, {campus.pin.longitude}</strong></div>
    <div className="campus-map-location-actions"><a href={campus.pin.googleMapsUrl} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" />{copy.openInMaps}</a><a href={directionsHref} target="_blank" rel="noreferrer"><MapPin className="h-4 w-4" />{copy.getDirections}</a></div>
  </aside>
}

function FacilityList({ facilities, copy, locale, onSelect }: { facilities: ResolvedCampusFacility[]; copy: typeof campusMapCopy.en; locale: CampusLocale; onSelect: (facility: ResolvedCampusFacility) => void }) {
  if (!facilities.length) return <p className="p-6 text-sm text-slate-600">{copy.noPlaces}</p>
  return <div className="campus-map-place-list" aria-label={copy.allPlaces}>{facilities.map((facility) => <button type="button" key={facility.id} onClick={() => onSelect(facility)}><span className="campus-map-place-dot" style={{ background: categoryColours[facility.category] }} /><span><strong>{facility.name}</strong><small>{campusCategoryLabels[locale][facility.category]}</small></span><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>)}</div>
}

function FacilityDetails({ facility, facilities, copy, categoryLabel, onAll, onNavigate }: { facility: ResolvedCampusFacility; facilities: ResolvedCampusFacility[]; copy: typeof campusMapCopy.en; categoryLabel: string; onAll: () => void; onNavigate: (step: -1 | 1) => void }) {
  const [photoIndex, setPhotoIndex] = useState(0)
  useEffect(() => setPhotoIndex(0), [facility.id])
  const photo = facility.photos[photoIndex]
  const directionHref = `https://www.google.com/maps/dir/?api=1&destination=${facility.geometry.coordinates[0][0][1]},${facility.geometry.coordinates[0][0][0]}`
  const ctaHref = facility.cta && safeExternalHref(facility.cta.href)
  return <article className="campus-map-details" aria-live="polite">
    <div className="campus-map-detail-top"><span className="campus-map-category">{categoryLabel}</span><button type="button" onClick={onAll}>{copy.allPlaces}</button></div>
    <h4>{facility.name}</h4><p>{facility.description}</p>
    <div className="campus-map-photo" aria-label={copy.photos}>{photo ? <img src={photo.url} alt={photo.alt} loading="lazy" /> : <div><ImageOff className="h-7 w-7" /><span>{copy.noPhotos}</span></div>}</div>
    {facility.photos.length > 1 && <div className="campus-map-thumbnails">{facility.photos.map((item, index) => <button type="button" key={item.url} onClick={() => setPhotoIndex(index)} aria-label={`${copy.photos} ${index + 1}`} className={index === photoIndex ? 'is-active' : ''}><img src={item.url} alt="" loading="lazy" /></button>)}</div>}
    <dl className="campus-map-facts"><div><dt>{copy.area}</dt><dd>{Math.round(calculatePolygonAreaSqM(facility.geometry)).toLocaleString()} m²</dd></div>{facility.facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
    <div className="campus-map-actions"><a href={directionHref} target="_blank" rel="noreferrer"><MapPin className="h-4 w-4" />{copy.getDirections}</a>{ctaHref && <a href={ctaHref} {...(ctaHref.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}><ExternalLink className="h-4 w-4" />{facility.cta?.label ?? copy.openLink}</a>}</div>
    <nav className="campus-map-detail-nav" aria-label="Facility navigation"><button type="button" onClick={() => onNavigate(-1)}><ChevronLeft className="h-4 w-4" />{copy.previous}</button><span>{facilities.findIndex((item) => item.id === facility.id) + 1}/{facilities.length}</span><button type="button" onClick={() => onNavigate(1)}>{copy.next}<ChevronRight className="h-4 w-4" /></button></nav>
  </article>
}

export default CampusMap
