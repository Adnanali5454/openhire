'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Search, MessageSquare, AlertCircle, Plus, X, Loader2 } from 'lucide-react';
import { messagesApi } from '@/lib/api';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth.store';

function ConversationSkeleton() {
  return (
    <div className="p-3 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-28 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-2.5 w-40 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
      </div>
    </div>
  );
}

function initials(name: string) {
  return name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() ?? '?';
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = (now.getTime() - d.getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function NewConversationModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (convId: string) => void }) {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleCreate = async () => {
    if (!recipientEmail.trim() || !message.trim()) return;
    setLoading(true);
    try {
      const res: any = await messagesApi.startConversation({ recipientEmail: recipientEmail.trim(), message: message.trim() });
      const conv = res.data?.data ?? res.data;
      toast.success('Conversation started');
      onCreated(conv?.id ?? '');
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to start conversation. Check the email and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-white/10 p-6 mx-4" style={{ backgroundColor: 'var(--surface-container)' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-headline" style={{ color: 'var(--on-surface)' }}>New Conversation</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-label text-slate-400 mb-1 block">Recipient Email *</label>
            <input value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} placeholder="name@company.com" className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none" />
          </div>
          <div>
            <label className="text-xs font-label text-slate-400 mb-1 block">Message *</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder="Write your first message..." className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none resize-none" />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-xl text-slate-400 hover:text-white" style={{ backgroundColor: 'var(--surface-container-high)' }}>Cancel</button>
          <button disabled={!recipientEmail.trim() || !message.trim() || loading} onClick={handleCreate} className="px-4 py-2 text-sm rounded-xl font-bold bg-[#00E5FF] text-[#001f24] hover:opacity-90 disabled:opacity-40">
            {loading ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  const currentUser = useAuthStore(s => s.user);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [convSearch, setConvSearch] = useState('');
  const [showNewConv, setShowNewConv] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: convData, isLoading: convsLoading, isError: convsError } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => messagesApi.getConversations({}).then(r => {
      const raw = (r.data as any)?.data ?? r.data;
      return Array.isArray(raw) ? raw : (raw?.conversations ?? raw?.items ?? []);
    }),
  });

  const conversations: any[] = convData ?? [];
  const filteredConvs = conversations.filter(c => {
    if (!convSearch) return true;
    const u = c?.participants?.find((p: any) => p?.user?.id !== currentUser?.id)?.user;
    const name = u?.firstName
      ? `${u.firstName} ${u.lastName ?? ''}`.trim()
      : c?.name ?? '';
    return name.toLowerCase().includes(convSearch.toLowerCase());
  });

  const selectedConv = conversations.find(c => c.id === selectedId) ?? conversations[0] ?? null;
  const activeId = selectedId ?? selectedConv?.id ?? null;

  const { data: msgData, isLoading: msgsLoading } = useQuery({
    queryKey: ['messages', activeId],
    queryFn: () => activeId
      ? messagesApi.getMessages(activeId, {}).then(r => {
          const raw = (r.data as any)?.data ?? r.data;
          return Array.isArray(raw) ? raw : (raw?.messages ?? raw?.items ?? []);
        })
      : Promise.resolve([]),
    enabled: !!activeId,
  });

  const messages: any[] = msgData ?? [];

  const sendMutation = useMutation({
    mutationFn: (content: string) => messagesApi.sendMessage(activeId!, content),
    onSuccess: () => {
      setMessageText('');
      queryClient.invalidateQueries({ queryKey: ['messages', activeId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (err: any) => { toast.error(err?.response?.data?.message ?? 'Failed to send message'); },
  });

  // Mark as read when conversation is opened
  useEffect(() => {
    if (activeId) {
      messagesApi.markAsRead(activeId).catch(() => {});
    }
  }, [activeId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = () => {
    const text = messageText.trim();
    if (!text || !activeId || sendMutation.isPending) return;
    sendMutation.mutate(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const conversationName = (c: any) => {
    const u = c?.participants?.find((p: any) => p?.user?.id !== currentUser?.id)?.user;
    if (u?.firstName) return `${u.firstName} ${u.lastName ?? ''}`.trim();
    return c?.name ?? 'Unknown';
  };

  return (
    <div className="p-4 md:p-6 h-full">
      <NewConversationModal
        open={showNewConv}
        onClose={() => setShowNewConv(false)}
        onCreated={(convId) => { queryClient.invalidateQueries({ queryKey: ['conversations'] }); if (convId) setSelectedId(convId); }}
      />
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Messages</h2>
          <p className="text-slate-400 text-sm mt-1">Stay connected with recruiters and companies</p>
        </div>
        <button onClick={() => setShowNewConv(true)} className="flex items-center gap-2 px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90">
          <Plus size={16} /> New Message
        </button>
      </div>

      <div className="grid md:grid-cols-3 xl:grid-cols-4 gap-4" style={{ height: 'calc(100vh - 220px)', minHeight: '500px' }}>
        {/* Conversation list */}
        <div className="md:col-span-1 rounded-2xl border border-white/5 flex flex-col overflow-hidden" style={{ backgroundColor: 'var(--surface-container)' }}>
          <div className="p-3 border-b border-white/5 flex-shrink-0">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                value={convSearch}
                onChange={e => setConvSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-8 pr-3 py-2 text-sm rounded-xl outline-none font-label placeholder-slate-600"
                style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {convsLoading && Array.from({ length: 4 }).map((_, i) => <ConversationSkeleton key={i} />)}

            {convsError && (
              <div className="p-4 text-center">
                <AlertCircle size={20} className="text-red-400 mx-auto mb-2" />
                <p className="text-xs text-red-400">Failed to load</p>
              </div>
            )}

            {!convsLoading && !convsError && filteredConvs.length === 0 && (
              <div className="p-6 text-center">
                <MessageSquare size={24} className="text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500">No conversations yet</p>
              </div>
            )}

            {filteredConvs.map((conv: any) => {
              const name = conversationName(conv);
              const isActive = conv.id === activeId;
              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedId(conv.id)}
                  className="w-full p-3 text-left transition-colors hover:bg-white/5 border-b border-white/5 last:border-b-0"
                  style={isActive ? { backgroundColor: 'rgba(0,229,255,0.06)' } : {}}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #00E5FF40, #7B2FFF40)', border: '1px solid rgba(0,229,255,0.2)' }}
                    >
                      {initials(name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold truncate" style={{ color: isActive ? '#00E5FF' : 'var(--on-surface)' }}>{name}</p>
                        {conv.lastMessage?.createdAt && (
                          <span className="text-xs text-slate-500 flex-shrink-0 ml-1">{formatTime(conv.lastMessage.createdAt)}</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{conv.lastMessage?.content ?? conv.lastMessage ?? ''}</p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="w-4 h-4 rounded-full bg-[#00E5FF] text-[#001f24] text-xs flex items-center justify-center font-bold flex-shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message thread */}
        <div className="md:col-span-2 xl:col-span-3 rounded-2xl border border-white/5 flex flex-col overflow-hidden" style={{ backgroundColor: 'var(--surface-container)' }}>
          {!activeId ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare size={40} className="text-slate-600 mx-auto mb-3" />
                <p className="text-white font-semibold mb-1">Select a conversation</p>
                <p className="text-slate-400 text-sm">Choose a conversation from the left to start messaging</p>
              </div>
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div className="px-5 py-3.5 border-b border-white/5 flex-shrink-0" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                {selectedConv && (
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #00E5FF60, #7B2FFF60)' }}
                    >
                      {initials(conversationName(selectedConv))}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--on-surface)' }}>{conversationName(selectedConv)}</p>
                      <p className="text-xs text-slate-400">{selectedConv?.participant?.role ?? 'Recruiter'}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {msgsLoading && (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : ''}`}>
                        <div className="h-8 rounded-2xl animate-pulse w-48" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                      </div>
                    ))}
                  </div>
                )}

                {!msgsLoading && messages.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-slate-500 text-sm">No messages yet. Say hello!</p>
                  </div>
                )}

                {messages.map((msg: any) => {
                  const isMe = (currentUser?.id && msg.senderId === currentUser.id) || msg.sender === 'me' || msg.isOwn;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className="max-w-xs md:max-w-sm px-4 py-2.5 rounded-2xl text-sm"
                        style={isMe
                          ? { background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }
                          : { backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }
                        }
                      >
                        <p>{msg.content ?? msg.text ?? msg.message ?? ''}</p>
                        {msg.createdAt && (
                          <p className="text-xs mt-1 opacity-60 text-right">{formatTime(msg.createdAt)}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-white/5 flex-shrink-0" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                {sendMutation.isError && (
                  <p className="text-xs text-red-400 mb-2 px-1">Failed to send. Please try again.</p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    value={messageText}
                    onChange={e => setMessageText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message… (Enter to send)"
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none font-label placeholder-slate-600"
                    style={{ backgroundColor: 'var(--surface-container)', color: 'var(--on-surface)', border: '1px solid rgba(255,255,255,0.06)' }}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!messageText.trim() || sendMutation.isPending}
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-opacity hover:opacity-90 disabled:opacity-40 flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)' }}
                    aria-label="Send message"
                  >
                    <Send size={16} style={{ color: '#001f24' }} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
