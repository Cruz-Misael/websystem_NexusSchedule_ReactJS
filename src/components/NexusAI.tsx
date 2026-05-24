import { useState, useRef, useEffect } from 'react'
import { X, Send, Sparkles, Bot, User, Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`

const SYSTEM_INSTRUCTION = `Você é o Nexus AI, assistente inteligente integrado ao Nexus Scheduling — uma plataforma profissional de agendamentos online. Você ajuda proprietários de negócios, profissionais e clientes com dúvidas sobre: agendamentos, gestão de agenda, gerenciamento de equipe, configuração de serviços, relatórios e como usar as funcionalidades do sistema. Seja direto, objetivo e amigável. Responda sempre em português brasileiro. Mantenha respostas concisas.`

const QUICK_PROMPTS = [
  'Como adicionar um serviço?',
  'Como ver minha agenda do dia?',
  'Como gerenciar minha equipe?',
  'Como analisar meus relatórios?',
]

interface GeminiResponse {
  candidates?: { content: { parts: { text: string }[] } }[]
  error?: { message: string }
}

export function NexusAI() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: 'Olá! Sou o **Nexus AI**, seu assistente de agendamentos. Como posso te ajudar hoje?',
      }])
    }
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: trimmed }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      if (!GEMINI_KEY) {
        await new Promise(r => setTimeout(r, 600))
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'assistant',
          content: 'Chave de API não configurada. Adicione `VITE_GEMINI_API_KEY` no arquivo `.env` do projeto.',
        }])
        return
      }

      const history = newMessages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        }))

      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: history,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 512,
          },
        }),
      })

      const data = await res.json() as GeminiResponse

      if (data.error) {
        throw new Error(data.error.message)
      }

      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text
        ?? 'Não consegui gerar uma resposta. Tente novamente.'

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: reply,
      }])
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro desconhecido'
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Erro ao conectar com a IA: ${msg}`,
      }])
    } finally {
      setLoading(false)
    }
  }

  function renderContent(text: string) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>')
  }

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] flex flex-col bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-zinc-950 border-b border-zinc-800">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-600 to-brand-900 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white">Nexus AI</p>
              <p className="text-[10px] text-zinc-500">Assistente de agendamentos</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-500 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 max-h-[380px] min-h-[200px] bg-zinc-50">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={cn('flex gap-2.5 items-start', msg.role === 'user' && 'flex-row-reverse')}
              >
                <div className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white',
                  msg.role === 'assistant'
                    ? 'bg-gradient-to-br from-brand-600 to-brand-900'
                    : 'bg-zinc-700',
                )}>
                  {msg.role === 'assistant'
                    ? <Bot className="w-3.5 h-3.5" />
                    : <User className="w-3.5 h-3.5" />}
                </div>
                <div
                  className={cn(
                    'max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                    msg.role === 'assistant'
                      ? 'bg-white border border-zinc-200 text-zinc-800 rounded-tl-sm'
                      : 'bg-brand-700 text-white rounded-tr-sm',
                  )}
                  dangerouslySetInnerHTML={{ __html: renderContent(msg.content) }}
                />
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 items-start">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-600 to-brand-900 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-white border border-zinc-200 rounded-2xl rounded-tl-sm px-3.5 py-3">
                  <Loader2 className="w-4 h-4 text-brand-600 animate-spin" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick prompts */}
          {messages.length <= 1 && !loading && (
            <div className="px-3 py-2 flex gap-1.5 flex-wrap border-t border-zinc-100 bg-white">
              {QUICK_PROMPTS.map(p => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100 transition-colors font-medium"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="flex items-center gap-2 px-3 py-3 border-t border-zinc-100 bg-white">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
              placeholder="Pergunte ao Nexus AI..."
              className="flex-1 text-sm bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400 placeholder-zinc-400"
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-40 flex items-center justify-center text-white transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={cn(
          'fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl font-bold text-sm transition-all',
          open
            ? 'bg-zinc-900 text-white hover:bg-zinc-800'
            : 'bg-brand-700 text-white hover:bg-brand-800 shadow-brand-900/30',
        )}
      >
        {open
          ? <><X className="w-4 h-4" /> Fechar</>
          : <><Sparkles className="w-4 h-4" /> Nexus AI</>}
      </button>
    </>
  )
}
