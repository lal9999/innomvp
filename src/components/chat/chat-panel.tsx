'use client'

import { useRef, useEffect, useState } from 'react'
import type { UIMessage } from 'ai'
import { cn } from '@/lib/utils'
import { Bot, User, Loader2, Brain, ChevronDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { parseStructuredOutput } from '@/lib/parse-structured'

/** Extract text content from UIMessage parts */
function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map(p => p.text)
    .join('')
}

/** Strip markdown syntax and render as clean plain text */
function renderContent(text: string) {
  let cleaned = text
    // Remove markdown headers: ### Title → Title
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold: **text** → text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    // Remove italic: *text* or _text_ → text
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '$1')
    .replace(/(?<!_)_([^_]+)_(?!_)/g, '$1')
    // Remove inline code: `text` → text
    .replace(/`([^`]+)`/g, '$1')
    // Remove blockquote markers: > text → text
    .replace(/^>\s+/gm, '')
    // Remove unordered list markers: - text or * text → text
    .replace(/^[-*]\s+/gm, '')
    // Collapse multiple blank lines into one
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return <span>{cleaned}</span>
}

export function ChatPanel({
  messages,
  isLoading,
  cotVisible = false,
}: {
  messages: UIMessage[]
  isLoading: boolean
  cotVisible?: boolean
}) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin">
      {messages.length === 0 && !isLoading && (
        <div className="flex flex-col items-center justify-center h-full text-center px-8">
          <Bot className="h-10 w-10 text-primary/30 mb-3" />
          <p className="text-sm text-muted-foreground">
            AI 教练准备就绪
          </p>
          <div className="grid grid-cols-3 gap-3 mt-6 max-w-md text-left">
            <div className="rounded-lg border border-border/50 p-3">
              <p className="text-[10px] font-medium text-primary mb-1">左侧 -- 对话区</p>
              <p className="text-[10px] text-muted-foreground/70">与 AI 教练逐步讨论</p>
            </div>
            <div className="rounded-lg border border-border/50 p-3">
              <p className="text-[10px] font-medium text-primary mb-1">下方 -- 输入区</p>
              <p className="text-[10px] text-muted-foreground/70">输入想法，点击话题建议</p>
            </div>
            <div className="rounded-lg border border-border/50 p-3">
              <p className="text-[10px] font-medium text-primary mb-1">右侧 -- 共识面板</p>
              <p className="text-[10px] text-muted-foreground/70">自动提取关键词，可确认</p>
            </div>
          </div>
        </div>
      )}
      {messages
        .filter((msg, i) => {
          // Hide the auto-trigger "开始" message (first user message if its only content is "开始")
          if (i === 0 && msg.role === 'user') {
            const text = getMessageText(msg).trim()
            if (text === '开始') return false
          }
          return true
        })
        .map(message => (
          <ChatBubble key={message.id} message={message} cotVisible={cotVisible} />
        ))}
      {isLoading && (
        <div className="flex items-center gap-2 text-muted-foreground text-sm pl-10">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>AI 教练思考中...</span>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}

function ChatBubble({ message, cotVisible }: { message: UIMessage; cotVisible?: boolean }) {
  const isCoach = message.role === 'assistant'
  const rawContent = getMessageText(message)
  const [reasoningOpen, setReasoningOpen] = useState(false)

  let displayContent = rawContent
  let keywords: Array<{ text: string; confirmed: boolean }> | null = null
  let questionProgress: { current: number; completed: boolean } | null = null
  let reasoning: string | undefined

  if (isCoach && rawContent) {
    const parsed = parseStructuredOutput(rawContent)
    displayContent = parsed.displayContent
    if (parsed.structuredData) {
      if (parsed.structuredData.consensus_keywords?.length > 0) {
        keywords = parsed.structuredData.consensus_keywords
      }
      questionProgress = {
        current: parsed.structuredData.sub_question_index,
        completed: parsed.structuredData.sub_question_completed,
      }
      reasoning = parsed.structuredData.reasoning
    }
  }

  return (
    <div className={cn('flex gap-3', isCoach ? 'items-start' : 'items-start flex-row-reverse')}>
      <div
        className={cn(
          'flex items-center justify-center w-8 h-8 rounded-full shrink-0',
          isCoach ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
        )}
      >
        {isCoach ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
      </div>
      <div
        className={cn(
          'max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed',
          isCoach ? 'bg-card border' : 'bg-primary/10 text-foreground'
        )}
      >
        {displayContent ? (
          <div className="whitespace-pre-wrap">{renderContent(displayContent)}</div>
        ) : (
          !questionProgress && !keywords && (
            <div className="whitespace-pre-wrap text-muted-foreground italic">AI 正在组织回复...</div>
          )
        )}

        {/* CoT reasoning (visible for premium+ tiers) */}
        {reasoning && cotVisible && (
          <div className="mt-2 pt-2 border-t border-border/30">
            <button
              onClick={() => setReasoningOpen(v => !v)}
              className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <Brain className="h-3 w-3" />
              查看推理过程
              <ChevronDown className={cn('h-3 w-3 transition-transform', reasoningOpen && 'rotate-180')} />
            </button>
            {reasoningOpen && (
              <div className="mt-1.5 p-2 rounded-md bg-muted/30 text-xs text-muted-foreground border border-muted">
                {reasoning}
              </div>
            )}
          </div>
        )}

        {questionProgress && (
          <div className={cn('pt-1', displayContent && 'mt-2 border-t border-border/30')}>
            <span className="text-[11px] text-muted-foreground">
              子问题 {questionProgress.current}
              {questionProgress.completed ? ' ✓ 已完成' : ' · 讨论中'}
            </span>
          </div>
        )}

        {keywords && keywords.length > 0 && (
          <div className="mt-2 pt-2 border-t border-border/30">
            <p className="text-[11px] text-muted-foreground mb-1.5">提取的共识</p>
            <div className="flex flex-wrap gap-1">
              {keywords.map((kw, i) => (
                <Badge
                  key={i}
                  variant={kw.confirmed ? 'default' : 'outline'}
                  className="text-[10px] px-1.5 py-0"
                >
                  {kw.text}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
