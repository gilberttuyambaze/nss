import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ChatMessage, ChatThread } from '@/types/database'
import { MessageSquare, Send } from 'lucide-react'

export function ClassChatPanel({
  threads,
  messages,
  activeThreadId,
  onSelectThread,
  onSendMessage,
}: {
  threads: ChatThread[]
  messages: ChatMessage[]
  activeThreadId?: string
  onSelectThread: (threadId: string) => void
  onSendMessage: (threadId: string, message: string) => Promise<void>
}) {
  const [draft, setDraft] = useState('')

  const activeThread = useMemo(
    () => threads.find((item) => item.id === activeThreadId) || threads[0],
    [activeThreadId, threads]
  )
  const threadMessages = useMemo(
    () => messages.filter((item) => item.thread_id === activeThread?.id),
    [messages, activeThread]
  )

  return (
    <div className="grid gap-6 xl:grid-cols-[340px,1fr]">
      {/* Threads Sidebar */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-blue-600" />
            Class Discussions
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">Common class channels and direct subject dialogues.</p>
        </div>
        {threads.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
            No active discussion threads yet.
          </div>
        ) : null}
        <div className="space-y-2">
          {threads.map((thread) => {
            const isActive = activeThread?.id === thread.id
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectThread(thread.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                  isActive
                    ? 'border-blue-500 bg-blue-50/80 shadow-xs ring-1 ring-blue-500/20'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <p className="text-xs font-bold text-slate-900">{thread.title}</p>
                  <Badge
                    className={`text-[10px] ${
                      thread.type === 'common'
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : 'bg-purple-100 text-purple-800 border border-purple-200'
                    }`}
                  >
                    {thread.type === 'common' ? 'Classwide' : 'Direct Subject'}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-slate-600 truncate">{thread.subject_name || 'General class announcements'}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Messages Canvas */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
        {activeThread ? (
          <>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{activeThread.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {activeThread.type === 'private_subject'
                      ? 'Private channel with subject teacher. Leadership audit active.'
                      : 'Interactive class channel for students, instructors, and leadership.'}
                  </p>
                </div>
                <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold">
                  {activeThread.subject_name || 'General'}
                </Badge>
              </div>

              <div className="mt-4 max-h-[420px] space-y-3 overflow-y-auto pr-1">
                {threadMessages.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-500">
                    No messages posted in this thread yet. Send a message below to begin the discussion.
                  </div>
                ) : null}
                {threadMessages.map((message) => (
                  <div key={message.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{message.sender_name}</span>
                        <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px]">
                          {message.sender_role}
                        </Badge>
                        {message.is_ghost ? (
                          <Badge className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px]">
                            Protected
                          </Badge>
                        ) : null}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">{message.message}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row pt-4 border-t border-slate-100">
              <Textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Compose a class update, homework clarification, or message..."
                className="min-h-[44px] rounded-xl border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:ring-blue-600"
              />
              <Button
                type="button"
                className="rounded-xl bg-nss-navy hover:bg-nss-blue text-white font-semibold text-xs shadow-xs shrink-0 px-5"
                onClick={async () => {
                  const message = draft.trim()
                  if (!activeThread?.id || !message) return
                  await onSendMessage(activeThread.id, message)
                  setDraft('')
                }}
              >
                <Send className="mr-1.5 h-3.5 w-3.5" />
                Send
              </Button>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
            Select a discussion thread from the list on the left.
          </div>
        )}
      </div>
    </div>
  )
}
