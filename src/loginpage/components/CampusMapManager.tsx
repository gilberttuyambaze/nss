import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Eye, GripVertical, Map, Plus, Save, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/AuthContext'
import { createCampusFacility, deleteCampusFacility, getAllCampusFacilities, reorderCampusFacilities, updateCampusFacility } from '@/services/firestoreService'
import type { CampusCategory, CampusFacility, CampusLocale, GeoJsonPolygon } from '@/types/campus'
import CampusGeometryEditor from './CampusGeometryEditor'

const categories: Array<{ value: CampusCategory; label: string }> = [
  { value: 'classrooms', label: 'Classrooms' }, { value: 'science', label: 'Advanced Science' }, { value: 'resource', label: 'Academic Resource' },
  { value: 'admin', label: 'Main Administration' }, { value: 'sports', label: 'Sports Grounds' }, { value: 'boarding_dining', label: 'Boarding & Dining' },
]
const locales: CampusLocale[] = ['en', 'fr', 'rw']
const initialGeometry: GeoJsonPolygon = { type: 'Polygon', coordinates: [[[30.34237, -1.27135], [30.34246, -1.27135], [30.34246, -1.27143], [30.34237, -1.27143], [30.34237, -1.27135]]] }
const emptyFacility = (): CampusFacility => ({ id: '', slug: 'new-campus-place', sortOrder: 0, published: false, needsReview: true, translations: { en: { name: '', description: '' } }, category: 'classrooms', iconKey: 'map-pin', geometry: initialGeometry, photos: [], facts: [], updatedAt: '' })

export function CampusMapManager() {
  const { accessProfile } = useAuth()
  const [facilities, setFacilities] = useState<CampusFacility[]>([])
  const [draft, setDraft] = useState<CampusFacility | null>(null)
  const [locale, setLocale] = useState<CampusLocale>('en')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)

  const canManage = ['SuperAdmin', 'Headmaster', 'ContentManager'].includes(accessProfile.role)
  const actor = accessProfile.email ?? accessProfile.displayName
  const load = useCallback(async () => {
    setLoading(true)
    try { setFacilities(await getAllCampusFacilities()) }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Campus map records could not be loaded.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { if (canManage) void load() }, [canManage, load])

  const filtered = useMemo(() => facilities.filter((facility) => `${facility.slug} ${facility.translations.en?.name ?? ''}`.toLowerCase().includes(search.trim().toLowerCase())), [facilities, search])
  const updateDraft = (change: Partial<CampusFacility>) => setDraft((current) => current ? { ...current, ...change } : current)
  const updateTranslation = (field: 'name' | 'description', value: string) => setDraft((current) => current ? { ...current, translations: { ...current.translations, [locale]: { name: current.translations[locale]?.name ?? '', description: current.translations[locale]?.description ?? '', [field]: value } } } : current)
  const select = (facility: CampusFacility) => { setDraft(structuredClone(facility)); setLocale('en'); setPreview(false); setMessage('') }
  const create = () => { const next = emptyFacility(); next.sortOrder = facilities.length + 1; setDraft(next); setLocale('en'); setPreview(false); setMessage('') }

  const save = async () => {
    if (!draft) return
    setSaving(true); setMessage('')
    try {
      const payload = { ...draft, updatedBy: actor }
      const saved = draft.id ? await updateCampusFacility(draft.id, payload) : await createCampusFacility(payload)
      setDraft(saved); setMessage(`${saved.translations.en?.name ?? 'Campus place'} saved.`); await load()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save this campus place.') }
    finally { setSaving(false) }
  }
  const togglePublished = async (facility: CampusFacility) => {
    try { await updateCampusFacility(facility.id, { published: !facility.published, updatedBy: actor }); await load() }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Could not update publication status.') }
  }
  const remove = async () => {
    if (!deleteId) return
    try { await deleteCampusFacility(deleteId); if (draft?.id === deleteId) setDraft(null); setDeleteId(null); await load(); setMessage('Campus place deleted.') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Could not delete this campus place.') }
  }
  const move = async (fromId: string, toId: string) => {
    if (fromId === toId) return
    const next = [...facilities]; const from = next.findIndex((item) => item.id === fromId); const to = next.findIndex((item) => item.id === toId)
    if (from < 0 || to < 0) return
    next.splice(to, 0, next.splice(from, 1)[0]); setFacilities(next)
    try { await reorderCampusFacilities(next.map((item) => item.id), actor); setMessage('Display order saved.') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save the new order.'); await load() }
  }

  if (!canManage) return <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">Your account does not have permission to manage the campus map.</div>
  const selectedTranslation = draft?.translations[locale] ?? { name: '', description: '' }

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-white p-5 sm:flex-row sm:items-center">
      <div><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">Public campus experience</p><h2 className="mt-1 text-xl font-extrabold text-slate-950">Campus map manager</h2><p className="mt-1 max-w-xl text-sm text-slate-600">Manage published places, their multilingual descriptions and their real GPS boundaries.</p></div>
      <Button onClick={create} className="gap-2 bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4" />Add place</Button>
    </div>
    {message && <p role="status" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</p>}
    <div className="grid gap-6 xl:grid-cols-[minmax(280px,.72fr)_minmax(0,1.28fr)]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-4"><label className="relative block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search facilities" className="pl-9" /></label></div>
        <div className="max-h-[650px] overflow-y-auto">{loading ? <p className="p-5 text-sm text-slate-500">Loading campus places…</p> : filtered.map((facility) => <div key={facility.id} draggable onDragStart={() => setDraggingId(facility.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => { if (draggingId) void move(draggingId, facility.id); setDraggingId(null) }} className={`flex gap-2 border-b border-slate-100 p-3 ${draft?.id === facility.id ? 'bg-emerald-50' : ''}`}>
          <span className="cursor-grab pt-2 text-slate-400" aria-label="Drag to reorder"><GripVertical className="h-4 w-4" /></span><button type="button" onClick={() => select(facility)} className="min-w-0 flex-1 text-left"><strong className="block truncate text-sm text-slate-900">{facility.translations.en?.name ?? facility.slug}</strong><span className="mt-1 block text-xs text-slate-500">{categories.find((item) => item.value === facility.category)?.label} · updated {facility.updatedAt ? new Date(facility.updatedAt).toLocaleDateString() : 'not yet'}</span></button><button type="button" role="switch" aria-checked={facility.published} onClick={() => void togglePublished(facility)} className={`mt-1 h-7 rounded-full px-2 text-[10px] font-bold ${facility.published ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>{facility.published ? 'Live' : 'Draft'}</button>
        </div>)}</div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">{draft ? <FacilityForm key={draft.id || 'new'} draft={draft} locale={locale} translation={selectedTranslation} saving={saving} preview={preview} onLocale={setLocale} onChange={updateDraft} onTranslation={updateTranslation} onSave={() => void save()} onPreview={() => setPreview((value) => !value)} onDelete={() => draft.id && setDeleteId(draft.id)} /> : <div className="grid min-h-[420px] place-items-center text-center"><div><Map className="mx-auto h-9 w-9 text-emerald-600" /><h3 className="mt-3 font-bold text-slate-900">Select a campus place</h3><p className="mt-1 max-w-sm text-sm text-slate-600">Choose a place from the list to update it, or add a new one.</p></div></div>}</section>
    </div>
    {deleteId && <div role="alertdialog" aria-modal="true" className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/40 p-4"><div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"><h3 className="text-lg font-bold text-slate-950">Delete this place?</h3><p className="mt-2 text-sm text-slate-600">This removes its public map entry. This action cannot be undone.</p><div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="destructive" onClick={() => void remove()}><Trash2 className="mr-2 h-4 w-4" />Delete</Button></div></div></div>}
  </div>
}

function FacilityForm({ draft, locale, translation, saving, preview, onLocale, onChange, onTranslation, onSave, onPreview, onDelete }: { draft: CampusFacility; locale: CampusLocale; translation: { name: string; description: string }; saving: boolean; preview: boolean; onLocale: (locale: CampusLocale) => void; onChange: (change: Partial<CampusFacility>) => void; onTranslation: (field: 'name' | 'description', value: string) => void; onSave: () => void; onPreview: () => void; onDelete: () => void }) {
  const editPhotos = (change: (photos: CampusFacility['photos']) => CampusFacility['photos']) => onChange({ photos: change(draft.photos) })
  const editFacts = (change: (facts: CampusFacility['facts']) => CampusFacility['facts']) => onChange({ facts: change(draft.facts) })
  return <div className="space-y-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-700">{draft.id ? 'Edit facility' : 'New facility'}</p><h3 className="mt-1 text-xl font-extrabold text-slate-950">{draft.translations.en?.name || 'Untitled place'}</h3></div><div className="flex gap-2"><Button type="button" variant="outline" size="sm" onClick={onPreview}><Eye className="mr-1.5 h-4 w-4" />{preview ? 'Edit' : 'Preview'}</Button>{draft.id && <Button type="button" variant="outline" size="sm" className="border-red-200 text-red-700 hover:bg-red-50" onClick={onDelete}><Trash2 className="h-4 w-4" /></Button>}</div></div>
    {preview ? <Preview draft={draft} /> : <>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Slug"><Input value={draft.slug} onChange={(event) => onChange({ slug: event.target.value.toLowerCase().replace(/\s+/g, '-') })} /></Field><Field label="Category"><select value={draft.category} onChange={(event) => onChange({ category: event.target.value as CampusCategory })} className="admin-campus-select">{categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}</select></Field><Field label="Icon key"><Input value={draft.iconKey} onChange={(event) => onChange({ iconKey: event.target.value })} placeholder="e.g. book-open" /></Field><label className="flex items-center gap-2 pt-6 text-sm font-medium text-slate-700"><input type="checkbox" checked={draft.published} onChange={(event) => onChange({ published: event.target.checked })} />Published on public map</label></div>
      <div><div className="mb-3 flex flex-wrap items-center gap-2"><strong className="text-sm text-slate-900">Translations</strong>{locales.map((option) => <button type="button" key={option} onClick={() => onLocale(option)} className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${locale === option ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 text-slate-600'}`}>{option}</button>)}</div><div className="grid gap-4"><Field label={`Name (${locale.toUpperCase()})`}><Input value={translation.name} onChange={(event) => onTranslation('name', event.target.value)} /></Field><Field label={`Description (${locale.toUpperCase()})`}><Textarea value={translation.description} onChange={(event) => onTranslation('description', event.target.value)} rows={4} /></Field></div></div>
      <Field label="GPS boundary"><CampusGeometryEditor geometry={draft.geometry} onChange={(geometry) => onChange({ geometry })} /></Field>
      <div className="rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between"><strong className="text-sm text-slate-900">Photos</strong><Button type="button" variant="outline" size="sm" onClick={() => editPhotos((items) => [...items, { url: '', alt: '' }])}>Add photo URL</Button></div><p className="mt-1 text-xs text-slate-500">Use the project’s existing hosted-media / direct URL workflow. Images must be http(s) URLs and need useful alt text.</p><div className="mt-3 space-y-2">{draft.photos.map((photo, index) => <div key={`${photo.url}-${index}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto_auto]"><Input value={photo.url} placeholder="https://…" onChange={(event) => editPhotos((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, url: event.target.value } : item))} /><Input value={photo.alt} placeholder="Alt text" onChange={(event) => editPhotos((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, alt: event.target.value } : item))} /><Input value={photo.caption ?? ''} placeholder="Caption (optional)" onChange={(event) => editPhotos((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, caption: event.target.value } : item))} /><Button type="button" variant="outline" size="icon" disabled={index === 0} onClick={() => editPhotos((items) => { const next = [...items]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next })}><ChevronUp className="h-4 w-4" /></Button><Button type="button" variant="outline" size="icon" onClick={() => editPhotos((items) => items.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="h-4 w-4" /></Button></div>)}</div></div>
      <div className="rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between"><strong className="text-sm text-slate-900">Facts</strong><Button type="button" variant="outline" size="sm" onClick={() => editFacts((items) => [...items, { label: '', value: '' }])}>Add fact</Button></div><div className="mt-3 space-y-2">{draft.facts.map((fact, index) => <div key={`${fact.label}-${index}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><Input value={fact.label} placeholder="Label" onChange={(event) => editFacts((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item))} /><Input value={fact.value} placeholder="Value" onChange={(event) => editFacts((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, value: event.target.value } : item))} /><Button type="button" variant="outline" size="icon" onClick={() => editFacts((items) => items.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="h-4 w-4" /></Button></div>)}</div></div>
      <div className="rounded-xl border border-slate-200 p-4"><strong className="text-sm text-slate-900">Optional call to action</strong><div className="mt-3 grid gap-3 sm:grid-cols-2"><Input value={draft.cta?.label[locale] ?? ''} placeholder={`Button label (${locale.toUpperCase()})`} onChange={(event) => onChange({ cta: { label: { ...draft.cta?.label, [locale]: event.target.value }, href: draft.cta?.href ?? '' } })} /><Input value={draft.cta?.href ?? ''} placeholder="/library or https://…" onChange={(event) => onChange({ cta: { label: { ...draft.cta?.label }, href: event.target.value } })} /></div></div>
    </>}
    <div className="flex items-center justify-between border-t border-slate-200 pt-5"><span className="text-xs text-slate-500">{draft.updatedAt ? `Last updated ${new Date(draft.updatedAt).toLocaleString()}${draft.updatedBy ? ` by ${draft.updatedBy}` : ''}` : 'Not yet saved'}</span><Button type="button" disabled={saving} onClick={onSave} className="bg-emerald-600 hover:bg-emerald-700"><Save className="mr-2 h-4 w-4" />{saving ? 'Saving…' : 'Save place'}</Button></div>
  </div>
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="grid gap-1.5 text-sm font-medium text-slate-700"><span>{label}</span>{children}</label> }
function Preview({ draft }: { draft: CampusFacility }) { return <article className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5"><span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-700">{categories.find((item) => item.value === draft.category)?.label}</span><h4 className="mt-4 text-xl font-extrabold text-slate-950">{draft.translations.en?.name || 'Untitled place'}</h4><p className="mt-2 text-sm leading-relaxed text-slate-600">{draft.translations.en?.description || 'Add an English description before publishing.'}</p><p className="mt-4 text-xs font-semibold text-slate-500">{draft.published ? 'This place will be visible on the public map.' : 'This place will remain a draft until you publish it.'}</p></article> }

export default CampusMapManager
