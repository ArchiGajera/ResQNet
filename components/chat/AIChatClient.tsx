'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic, Bot, User, Sparkles, RefreshCw, Zap, Shield, Copy, Check, AlertTriangle } from 'lucide-react'
import type { ChatMessage } from '@/types'

const SUGGESTED_PROMPTS = [
  { icon: '🔥', text: 'How to survive a building fire?', category: 'emergency' as const },
  { icon: '🌊', text: 'What should I do during a flash flood?', category: 'emergency' as const },
  { icon: '🏥', text: 'How to perform CPR on an adult?', category: 'guidance' as const },
  { icon: '⚡', text: 'Earthquake safety — what to do right now?', category: 'emergency' as const },
  { icon: '🧪', text: 'Chemical spill near my area — safety steps?', category: 'emergency' as const },
  { icon: '📋', text: 'Help me create a family emergency plan', category: 'info' as const },
]

export default function AIChatClient() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0', role: 'assistant', timestamp: new Date(),
      content: `Welcome to **ResQNet AI** — your tactical emergency intelligence assistant.\n\nI'm connected to the ResQNet platform and ready to help with:\n- 🔴 **Emergency procedures** — fire, flood, earthquake, chemical\n- 🏥 **First aid & triage** — CPR, burns, bleeding, shock\n- 📍 **Resource location** — hospitals, shelters, safe zones\n- 📊 **Risk analysis** — threat assessment & preparedness\n\nAsk me anything. I'm here 24/7.`,
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return
    
    // Clear input if this is a fresh message (not a retry)
    if (text === input) setInput('')

    const userMsg: ChatMessage = {
      id: Date.now().toString(), role: 'user', content: text, timestamp: new Date(),
    }
    const aiMsgId = (Date.now() + 1).toString()

    setMessages(prev => [...prev.filter(m => !m.isError), userMsg, {
      id: aiMsgId, role: 'assistant', content: '', timestamp: new Date(), isLoading: true,
    }])
    setLoading(true)

    try {
      // Build history from previous messages (skip system/welcome message and errors)
      const history = messages
        .filter(m => m.id !== '0' && !m.isError)
        .map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: m.content,
        }))

      abortRef.current = new AbortController()

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
        signal: abortRef.current.signal,
      })

      const contentType = res.headers.get('content-type') || ''

      // ── Handle Error Responses ──────────────────────────────
      if (!res.ok || contentType.includes('application/json')) {
        const data = await res.json()
        if (data.error) {
          setMessages(prev => prev.map(m =>
            m.id === aiMsgId ? { 
              ...m, 
              content: data.error.message, 
              isLoading: false, 
              isError: true,
              errorType: data.error.type 
            } : m
          ))
          setLoading(false)
          return
        }
      }

      // ── Handle SSE streaming ────────────────────────────────
      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''
      let buffer = ''

      if (reader) {
        setMessages(prev => prev.map(m =>
          m.id === aiMsgId ? { ...m, isLoading: false } : m
        ))

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const parts = buffer.split('\n\n')
          buffer = parts.pop() || ''

          for (const part of parts) {
            const line = part.trim()
            if (!line.startsWith('data: ')) continue
            try {
              const data = JSON.parse(line.slice(6))
              if (data.token) {
                fullContent += data.token
                setMessages(prev => prev.map(m =>
                  m.id === aiMsgId ? { ...m, content: fullContent } : m
                ))
              }
            } catch { /* skip */ }
          }
        }

        if (!fullContent) {
          setMessages(prev => prev.map(m =>
            m.id === aiMsgId ? { 
              ...m, 
              content: '⚠️ Empty response received. Please try again.', 
              isLoading: false,
              isError: true 
            } : m
          ))
        }
      }

    } catch (err: any) {
      if (err?.name === 'AbortError') return
      setMessages(prev => prev.map(m =>
        m.id === aiMsgId ? {
          ...m,
          content: 'Connection interrupted. Please check your network and try again.',
          isLoading: false,
          isError: true,
          errorType: 'connection'
        } : m
      ))
    }
    setLoading(false)
    abortRef.current = null
    inputRef.current?.focus()
  }, [loading, messages, input])

  const retryLastMessage = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')
    if (lastUserMsg) {
      sendMessage(lastUserMsg.content)
    }
  }

  const handleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) return
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SR()
    recognition.lang = 'en-IN'
    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript
      setInput(transcript)
      setTimeout(() => sendMessage(transcript), 200)
    }
    recognition.start()
  }

  const handleClear = () => {
    if (abortRef.current) abortRef.current.abort()
    setMessages(prev => [prev[0]])
    setLoading(false)
  }

  const formatMessage = (content: string) => {
    return content
      // Headers
      .replace(/^### (.+)$/gm, '<h3 class="text-cyan-400 font-bold text-sm mt-3 mb-1">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="text-cyan-400 font-bold text-base mt-3 mb-1">$2</h2>')
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Bullet points
      .replace(/^- (.+)$/gm, '<div class="flex gap-2 my-0.5 ml-1"><span class="text-cyan-400 mt-0.5 flex-shrink-0">▸</span><span>$1</span></div>')
      // Numbered lists
      .replace(/^(\d+)\. (.+)$/gm, '<div class="flex gap-2 my-0.5 ml-1"><span class="text-cyan-400 font-bold flex-shrink-0 min-w-[20px]">$1.</span><span>$2</span></div>')
      // Line breaks
      .replace(/\n/g, '<br />')
  }

  const messageCount = messages.length

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ───────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 flex-shrink-0 bg-[#020817]/60 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/30 to-blue-600/30 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.15)]">
              <Bot className="w-5 h-5 text-cyan-400" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-[#020817] animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-white font-bold text-base">ResQNet AI</h2>
              <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">Gemini</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-green-400 text-[11px] font-medium">Online</span>
              <span className="text-white/20 text-[11px]">•</span>
              <span className="text-white/30 text-[11px]">{loading ? 'Thinking...' : 'Ready to assist'}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors text-xs border border-white/5">
            <RefreshCw className="w-3 h-3" /> New Chat
          </button>
        </div>
      </div>

      {/* ── Messages ─────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-5">
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>

              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-lg ${
                msg.role === 'assistant'
                  ? 'bg-gradient-to-br from-cyan-500/25 to-blue-600/25 border border-cyan-500/30'
                  : 'bg-gradient-to-br from-violet-500/25 to-purple-600/25 border border-violet-500/30'
              }`}>
                {msg.role === 'assistant'
                  ? <Bot className="w-4 h-4 text-cyan-400" />
                  : <User className="w-4 h-4 text-violet-400" />
                }
              </div>

              {/* Bubble */}
              <div className={`relative group max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-violet-600/20 to-purple-700/20 border border-violet-500/20 text-white rounded-tr-sm'
                  : msg.isError
                    ? 'bg-red-500/10 border border-red-500/20 text-red-200 rounded-tl-sm'
                    : 'bg-white/[0.03] border border-white/[0.06] text-white/80 rounded-tl-sm'
              }`}>
                {msg.isLoading ? (
                  <div className="flex items-center gap-2 py-2 px-1">
                    <div className="flex items-center gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.span key={i} className="w-2 h-2 rounded-full bg-cyan-400"
                          animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
                          transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15, ease: 'easeInOut' }} />
                      ))}
                    </div>
                    <span className="text-cyan-400/60 text-xs font-medium animate-pulse">Analyzing...</span>
                  </div>
                ) : msg.isError ? (
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center flex-shrink-0">
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                      </div>
                      <div>
                        <p className="font-bold text-red-400 mb-1">System Error</p>
                        <p className="text-red-200/80 text-xs leading-normal">{msg.content}</p>
                      </div>
                    </div>
                    <button 
                      onClick={retryLastMessage}
                      className="w-full py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-bold transition-colors flex items-center justify-center gap-2 border border-red-500/20"
                    >
                      <RefreshCw className="w-3 h-3" /> Retry Prompt
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      className="prose-chat [&_h3]:text-cyan-400 [&_h3]:font-bold [&_strong]:text-white"
                      dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                    />
                    {/* Copy button for assistant messages */}
                    {msg.role === 'assistant' && msg.content && (
                      <button
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/30 hover:text-white/60"
                        title="Copy response"
                      >
                        {copiedId === msg.id
                          ? <Check className="w-3 h-3 text-green-400" />
                          : <Copy className="w-3 h-3" />
                        }
                      </button>
                    )}
                  </>
                )}
                <div className={`text-[10px] mt-2 flex items-center gap-1 ${msg.role === 'user' ? 'text-white/25 justify-end' : 'text-white/20'}`}>
                  {msg.role === 'assistant' && !msg.isLoading && !msg.isError && <Zap className="w-2.5 h-2.5" />}
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* ── Suggested Prompts ─────────────────────────────────── */}
      {messageCount <= 2 && (
        <div className="px-4 md:px-6 py-3 flex-shrink-0 border-t border-white/[0.03]">
          <p className="text-white/25 text-[10px] mb-2.5 flex items-center gap-1.5 uppercase tracking-widest font-bold">
            <Sparkles className="w-3 h-3 text-cyan-400/50" /> Quick Prompts
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {SUGGESTED_PROMPTS.map((p, i) => (
              <button key={i} onClick={() => sendMessage(p.text)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs text-left bg-white/[0.02] border border-white/[0.06] text-white/50 hover:text-white hover:border-cyan-500/30 hover:bg-cyan-500/5 transition-all duration-200 group">
                <span className="text-base flex-shrink-0">{p.icon}</span>
                <span className="truncate group-hover:text-white transition-colors">{p.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Input ────────────────────────────────────────────── */}
      <div className="px-4 md:px-6 py-4 border-t border-white/5 flex-shrink-0 bg-[#020817]/60 backdrop-blur-xl">
        <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 border transition-all duration-300 ${
          loading ? 'bg-cyan-500/[0.03] border-cyan-500/20' : 'bg-white/[0.03] border-white/10 focus-within:border-cyan-500/40'
        }`}>
          <input ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder={loading ? 'AI is responding...' : 'Ask about any emergency situation...'}
            disabled={loading}
            className="flex-1 bg-transparent text-white text-sm outline-none placeholder-white/25 disabled:opacity-50"
          />
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button onClick={handleVoice}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                listening
                  ? 'bg-red-500/20 text-red-400 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                  : 'hover:bg-white/5 text-white/30 hover:text-white'
              }`}
              title="Voice input">
              <Mic className="w-4 h-4" />
            </button>
            <button onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              title="Send message"
              aria-label="Send message"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-20 text-white shadow-lg active:scale-90 ${
                input.trim() && !loading
                  ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_4px_20px_rgba(6,182,212,0.3)]'
                  : 'bg-white/[0.04]'
              }`}>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between mt-2 px-1">
          <p className="text-white/15 text-[10px] flex items-center gap-1">
            <Shield className="w-2.5 h-2.5" />
            Powered by Google Gemini • For life-threatening emergencies, call 112
          </p>
          {messageCount > 1 && (
            <p className="text-white/15 text-[10px]">{messageCount - 1} messages</p>
          )}
        </div>
      </div>
    </div>
  )
}
