import { DragEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Film, GripVertical, ImageIcon, Link2, Plus, Trash2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { OptimisticButton } from '@/components/ui/optimistic-button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createEvent, updateEvent } from '@/services/firestoreService'
import { ContentMediaItem, Event } from '@/types/database'

type EventEditorFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  eventItem?: Event | null
  authorName: string
  onSuccess: () => void
}

const createMediaId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

const withProtocol = (value: string) => {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

const isGoogleDriveLink = (value: string) => /drive\.google\.com/i.test(value)

const getGoogleDriveFileId = (value: string) => {
  const match = value.match(/\/d\/([a-zA-Z0-9_-]+)/) || value.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  return match?.[1] || ''
}

const createDrivePreviewUrl = (value: string, type: ContentMediaItem['type']) => {
  const fileId = getGoogleDriveFileId(value)
  if (!fileId) return value
  return type === 'video'
    ? `https://drive.google.com/file/d/${fileId}/preview`
    : `https://drive.google.com/uc?export=view&id=${fileId}`
}

const getMediaPreview = (item: ContentMediaItem) => {
  if (item.source === 'google_drive') return createDrivePreviewUrl(item.url, item.type)
  return item.preview_url || item.url
}

const getFeaturedImage = (manualValue: string, gallery: ContentMediaItem[]) => {
  if (manualValue.trim()) return manualValue.trim()
  const firstImage = gallery.find((item) => item.type === 'image')
  return firstImage ? getMediaPreview(firstImage) : ''
}

export function EventEditorForm({ open, onOpenChange, eventItem, authorName, onSuccess }: EventEditorFormProps) {
  const buildInitialState = useCallback(() => ({
    title: eventItem?.title || '',
    description: eventItem?.description || '',
    event_date: eventItem?.event_date ? String(eventItem.event_date).slice(0, 10) : '',
    start_time: eventItem?.start_time || '',
    end_time: eventItem?.end_time || '',
    location: eventItem?.location || '',
    category: eventItem?.category || ('academic' as Event['category']),
    max_attendees: eventItem?.max_attendees || 0,
    current_attendees: eventItem?.current_attendees || 0,
    status: eventItem?.status || ('upcoming' as Event['status']),
    image_url: eventItem?.image_url || '',
    media_gallery: eventItem?.media_gallery || ([] as ContentMediaItem[]),
  }), [eventItem])

  const [formData, setFormData] = useState(buildInitialState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mediaLabel, setMediaLabel] = useState('')
  const [mediaLink, setMediaLink] = useState('')
  const [mediaType, setMediaType] = useState<ContentMediaItem['type']>('image')
  const [mediaSource, setMediaSource] = useState<'link' | 'google_drive'>('link')
  const [draggingMediaId, setDraggingMediaId] = useState('')

  useEffect(() => {
    if (open) {
      setFormData(buildInitialState())
      setError('')
      setMediaLabel('')
      setMediaLink('')
      setMediaType('image')
      setMediaSource('link')
    }
  }, [buildInitialState, open])

  const mediaItems = useMemo(() => formData.media_gallery || [], [formData.media_gallery])

  const addMediaLink = () => {
    const normalizedUrl = withProtocol(mediaLink)
    if (!normalizedUrl) {
      setError('Add a valid image or video link before saving it to the event gallery.')
      return
    }

    const resolvedSource: ContentMediaItem['source'] = isGoogleDriveLink(normalizedUrl) ? 'google_drive' : mediaSource
    const item: ContentMediaItem = {
      id: createMediaId(),
      type: mediaType,
      source: resolvedSource,
      url: normalizedUrl,
      preview_url: resolvedSource === 'google_drive' ? createDrivePreviewUrl(normalizedUrl, mediaType) : normalizedUrl,
      title: mediaLabel.trim() || undefined,
    }

    setFormData((current) => ({
      ...current,
      media_gallery: [...(current.media_gallery || []), item],
    }))
    setMediaLabel('')
    setMediaLink('')
    setError('')
  }

  const removeMediaItem = (id: string) => {
    setFormData((current) => ({
      ...current,
      media_gallery: (current.media_gallery || []).filter((item) => item.id !== id),
    }))
  }

  const moveMediaItem = (id: string, direction: 'up' | 'down') => {
    setFormData((current) => {
      const items = [...(current.media_gallery || [])]
      const index = items.findIndex((item) => item.id === id)
      if (index === -1) return current

      const targetIndex = direction === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= items.length) return current

      const [item] = items.splice(index, 1)
      items.splice(targetIndex, 0, item)
      return {
        ...current,
        media_gallery: items,
      }
    })
  }

  const reorderMediaItems = (fromId: string, toId: string) => {
    if (!fromId || fromId === toId) return
    setFormData((current) => {
      const items = [...(current.media_gallery || [])]
      const fromIndex = items.findIndex((item) => item.id === fromId)
      const toIndex = items.findIndex((item) => item.id === toId)
      if (fromIndex === -1 || toIndex === -1) return current

      const [item] = items.splice(fromIndex, 1)
      items.splice(toIndex, 0, item)
      return {
        ...current,
        media_gallery: items,
      }
    })
  }

  const handleDragStart = (id: string) => {
    setDraggingMediaId(id)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
  }

  const handleDrop = (targetId: string) => {
    reorderMediaItems(draggingMediaId, targetId)
    setDraggingMediaId('')
  }

  const handleDragEnter = (targetId: string) => {
    if (!draggingMediaId || draggingMediaId === targetId) return
    reorderMediaItems(draggingMediaId, targetId)
  }

  const updateMediaCaption = (id: string, title: string) => {
    setFormData((current) => ({
      ...current,
      media_gallery: (current.media_gallery || []).map((item) =>
        item.id === id ? { ...item, title } : item
      ),
    }))
  }

  const setAsCover = (item: ContentMediaItem) => {
    const preview = getMediaPreview(item)
    setFormData((current) => ({
      ...current,
      image_url: item.type === 'image' ? preview : current.image_url,
      media_gallery: [
        item,
        ...(current.media_gallery || []).filter((entry) => entry.id !== item.id),
      ],
    }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    const media_gallery = formData.media_gallery || []
    const payload = {
      ...formData,
      created_by: eventItem?.created_by || authorName,
      max_attendees: formData.max_attendees || undefined,
      media_gallery,
      image_url: getFeaturedImage(formData.image_url, media_gallery) || undefined,
    }

    try {
      if (eventItem) {
        await updateEvent(eventItem.id, payload)
      } else {
        await createEvent(payload)
      }
      onSuccess()
      onOpenChange(false)
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Failed to save event.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-slate-200 bg-white text-slate-900 shadow-2xl sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">{eventItem ? 'Edit Event' : 'Create Event'}</DialogTitle>
          <DialogDescription className="text-slate-600">
            Keep the public school calendar and internal content desk aligned, with richer media like images and videos.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <Alert variant="destructive" className="rounded-xl border-rose-200 bg-rose-50 text-rose-800">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="event-title" className="text-xs font-bold text-slate-700">Title</Label>
              <Input id="event-title" value={formData.title} onChange={(e) => setFormData((current) => ({ ...current, title: e.target.value }))} className="border-slate-300 bg-white text-slate-900" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-location" className="text-xs font-bold text-slate-700">Location</Label>
              <Input id="event-location" value={formData.location} onChange={(e) => setFormData((current) => ({ ...current, location: e.target.value }))} className="border-slate-300 bg-white text-slate-900" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-description" className="text-xs font-bold text-slate-700">Description</Label>
            <Textarea id="event-description" value={formData.description} onChange={(e) => setFormData((current) => ({ ...current, description: e.target.value }))} className="min-h-[110px] border-slate-300 bg-white text-slate-900" />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="event-date" className="text-xs font-bold text-slate-700">Event Date</Label>
              <Input id="event-date" type="date" value={formData.event_date} onChange={(e) => setFormData((current) => ({ ...current, event_date: e.target.value }))} className="border-slate-300 bg-white text-slate-900" required />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-700">Status</Label>
              <Select value={formData.status} onValueChange={(value: Event['status']) => setFormData((current) => ({ ...current, status: value }))}>
                <SelectTrigger className="border-slate-300 bg-white text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-200 bg-white text-slate-900">
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="start-time" className="text-xs font-bold text-slate-700">Start Time</Label>
              <Input id="start-time" type="time" value={formData.start_time} onChange={(e) => setFormData((current) => ({ ...current, start_time: e.target.value }))} className="border-slate-300 bg-white text-slate-900" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-time" className="text-xs font-bold text-slate-700">End Time</Label>
              <Input id="end-time" type="time" value={formData.end_time} onChange={(e) => setFormData((current) => ({ ...current, end_time: e.target.value }))} className="border-slate-300 bg-white text-slate-900" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-700">Category</Label>
              <Select value={formData.category} onValueChange={(value: Event['category']) => setFormData((current) => ({ ...current, category: value }))}>
                <SelectTrigger className="border-slate-300 bg-white text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-200 bg-white text-slate-900">
                  <SelectItem value="academic">Academic</SelectItem>
                  <SelectItem value="sports">Sports</SelectItem>
                  <SelectItem value="cultural">Cultural</SelectItem>
                  <SelectItem value="meeting">Meeting</SelectItem>
                  <SelectItem value="ceremony">Ceremony</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="max-attendees" className="text-xs font-bold text-slate-700">Max Attendees</Label>
              <Input id="max-attendees" type="number" min="0" value={formData.max_attendees} onChange={(e) => setFormData((current) => ({ ...current, max_attendees: Number(e.target.value) || 0 }))} className="border-slate-300 bg-white text-slate-900" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="current-attendees" className="text-xs font-bold text-slate-700">Current Attendees</Label>
              <Input id="current-attendees" type="number" min="0" value={formData.current_attendees} onChange={(e) => setFormData((current) => ({ ...current, current_attendees: Number(e.target.value) || 0 }))} className="border-slate-300 bg-white text-slate-900" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-image" className="text-xs font-bold text-slate-700">Featured Image URL Override</Label>
            <Input id="event-image" value={formData.image_url} onChange={(e) => setFormData((current) => ({ ...current, image_url: e.target.value }))} className="border-slate-300 bg-white text-slate-900" placeholder="Optional. Leave empty to use the first gallery image." />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base font-bold text-slate-900">Event Media Gallery</p>
                <p className="mt-1 text-xs text-slate-600">Add multiple event images or videos by direct link or Google Drive link. This keeps the event workflow free from paid file storage.</p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-[1fr_160px_180px]">
              <Input
                value={mediaLabel}
                onChange={(e) => setMediaLabel(e.target.value)}
                placeholder="Media title or caption"
                className="border-slate-300 bg-white text-slate-900"
              />
              <Select value={mediaType} onValueChange={(value: ContentMediaItem['type']) => setMediaType(value)}>
                <SelectTrigger className="border-slate-300 bg-white text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-200 bg-white text-slate-900">
                  <SelectItem value="image">Image</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                </SelectContent>
              </Select>
              <Select value={mediaSource} onValueChange={(value: 'link' | 'google_drive') => setMediaSource(value)}>
                <SelectTrigger className="border-slate-300 bg-white text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-200 bg-white text-slate-900">
                  <SelectItem value="link">Direct Link</SelectItem>
                  <SelectItem value="google_drive">Google Drive Link</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mt-3 flex flex-col gap-3 md:flex-row">
              <Input
                value={mediaLink}
                onChange={(e) => setMediaLink(e.target.value)}
                placeholder={mediaSource === 'google_drive' ? 'Paste a Google Drive file link' : 'Paste an image or video URL'}
                className="border-slate-300 bg-white text-slate-900"
              />
              <Button type="button" className="bg-nss-navy text-white hover:bg-nss-blue font-bold shadow-xs" onClick={addMediaLink}>
                <Plus className="mr-2 h-4 w-4" />
                Add Link
              </Button>
            </div>

            <div className="mt-4 space-y-3">
              {mediaItems.length ? (
                mediaItems.map((item, index) => (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => handleDragStart(item.id)}
                    onDragOver={handleDragOver}
                    onDragEnter={() => handleDragEnter(item.id)}
                    onDrop={() => handleDrop(item.id)}
                    onDragEnd={() => setDraggingMediaId('')}
                    className={`flex flex-col gap-3 rounded-2xl border bg-white p-3 md:flex-row md:items-center md:justify-between ${draggingMediaId === item.id ? 'border-blue-500 shadow-sm' : 'border-slate-200'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 cursor-grab items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500 active:cursor-grabbing">
                        <GripVertical className="h-5 w-5" />
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                        {item.type === 'image' ? <ImageIcon className="h-5 w-5" /> : <Film className="h-5 w-5" />}
                      </div>
                      <div className="h-16 w-24 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        {item.type === 'image' ? (
                          <img src={getMediaPreview(item)} alt={item.title || `Event media ${index + 1}`} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-nss-navy text-white">
                            <Film className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900">{item.title || item.file_name || `${item.type === 'image' ? 'Image' : 'Video'} ${index + 1}`}</p>
                        <p className="text-xs text-slate-500">{item.source === 'google_drive' ? 'Google Drive' : 'External link'}</p>
                        <p className="mt-1 max-w-xl truncate text-xs text-slate-400">{item.url}</p>
                        <Input
                          value={item.title || ''}
                          onChange={(event) => updateMediaCaption(item.id, event.target.value)}
                          placeholder="Caption / slide title"
                          className="mt-2 border-slate-300 bg-white text-slate-900 text-xs rounded-xl"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-xl border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold"
                        onClick={() => setAsCover(item)}
                      >
                        Set as Cover
                      </Button>
                      <Button type="button" variant="outline" className="rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold" onClick={() => moveMediaItem(item.id, 'up')} disabled={index === 0}>
                        <ArrowUp className="mr-1 h-3.5 w-3.5" />
                        Up
                      </Button>
                      <Button type="button" variant="outline" className="rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold" onClick={() => moveMediaItem(item.id, 'down')} disabled={index === mediaItems.length - 1}>
                        <ArrowDown className="mr-1 h-3.5 w-3.5" />
                        Down
                      </Button>
                      <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100">
                        <Link2 className="mr-1 h-3.5 w-3.5" />
                        Open
                      </a>
                      <Button type="button" variant="outline" className="rounded-xl border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold" onClick={() => removeMediaItem(item.id)}>
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No event media added yet. Add direct links or Google Drive links to build a sliding event gallery on the public events page.</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="outline" className="rounded-xl border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <OptimisticButton type="submit" className="rounded-xl bg-nss-navy hover:bg-nss-blue text-white font-bold text-xs shadow-sm" pending={loading} pendingLabel="Saving event…">
              {eventItem ? 'Save Event' : 'Create Event'}
            </OptimisticButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
