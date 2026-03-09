import { z } from 'zod'

// Normalize source field — MiniMax sometimes outputs Chinese ("用户", "AI") instead of English
function normalizeSource(val: unknown): 'ai' | 'user' {
  if (typeof val === 'string') {
    const lower = val.toLowerCase()
    if (lower === 'ai' || lower === 'AI' || val === 'AI') return 'ai'
  }
  return 'user'
}

// Zod schema for AI structured output
export const aiOutputSchema = z.object({
  sub_question_index: z.number().int().min(1),
  sub_question_completed: z.boolean(),
  consensus_keywords: z.array(z.object({
    text: z.string(),
    confirmed: z.boolean(),
    source: z.unknown().transform(normalizeSource),
  })),
  step_completed: z.boolean(),
  next_prompt: z.string().optional(),
})

export type AIStructuredOutput = z.infer<typeof aiOutputSchema>

/**
 * Parse structured JSON from AI assistant message.
 * Handles both ```json blocks and raw JSON at end of message.
 * Returns null if no valid structured data found.
 */
export function parseStructuredOutput(content: string): {
  displayContent: string
  structuredData: AIStructuredOutput | null
} {
  // Try ```json block first
  const jsonBlockMatch = content.match(/```json\n([\s\S]*?)\n```/)
  if (jsonBlockMatch) {
    try {
      const parsed = JSON.parse(jsonBlockMatch[1])
      const validated = aiOutputSchema.safeParse(parsed)
      if (validated.success) {
        const displayContent = content.replace(/```json\n[\s\S]*?\n```/, '').trim()
        return { displayContent, structuredData: validated.data }
      }
    } catch {
      // Fall through
    }
  }

  // Try to find JSON object at the end of message
  const lastBraceIndex = content.lastIndexOf('}')
  if (lastBraceIndex !== -1) {
    // Walk backwards to find matching opening brace
    let depth = 0
    let startIndex = -1
    for (let i = lastBraceIndex; i >= 0; i--) {
      if (content[i] === '}') depth++
      if (content[i] === '{') depth--
      if (depth === 0) {
        startIndex = i
        break
      }
    }
    if (startIndex !== -1) {
      try {
        const jsonStr = content.substring(startIndex, lastBraceIndex + 1)
        const parsed = JSON.parse(jsonStr)
        const validated = aiOutputSchema.safeParse(parsed)
        if (validated.success) {
          const displayContent = content.substring(0, startIndex).trim()
          return { displayContent, structuredData: validated.data }
        }
      } catch {
        // Fall through
      }
    }
  }

  return { displayContent: content, structuredData: null }
}

/**
 * Merge new consensus keywords with existing ones.
 * Preserves user confirmations and deduplicates by text.
 */
export function mergeKeywords(
  existing: Array<{ text: string; confirmed: boolean; source: 'ai' | 'user' }>,
  incoming: Array<{ text: string; confirmed: boolean; source: 'ai' | 'user' }>
): Array<{ text: string; confirmed: boolean; source: 'ai' | 'user' }> {
  const map = new Map<string, { text: string; confirmed: boolean; source: 'ai' | 'user' }>()

  // Add existing first (preserves user confirmations)
  for (const kw of existing) {
    map.set(kw.text, kw)
  }

  // Merge incoming, but don't override user confirmations
  for (const kw of incoming) {
    const existing = map.get(kw.text)
    if (existing) {
      // Keep user confirmation if already confirmed
      if (existing.confirmed && !kw.confirmed) continue
    }
    map.set(kw.text, kw)
  }

  return Array.from(map.values())
}
