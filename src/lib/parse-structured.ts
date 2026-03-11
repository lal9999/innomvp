import { z } from 'zod'

// Normalize source field — MiniMax sometimes outputs Chinese ("用户", "AI") instead of English
function normalizeSource(val: unknown): 'ai' | 'user' {
  if (typeof val === 'string') {
    const lower = val.toLowerCase()
    if (lower === 'ai' || lower === 'AI' || val === 'AI') return 'ai'
  }
  return 'user'
}

// Zod schema for AI structured output — lenient: coerce types for MiniMax compatibility
export const aiOutputSchema = z.object({
  sub_question_index: z.coerce.number().int().min(1),
  sub_question_completed: z.preprocess(v => v === 'true' || v === true, z.boolean()),
  consensus_keywords: z.array(z.object({
    text: z.string(),
    confirmed: z.preprocess(v => v === 'true' || v === true, z.boolean()),
    source: z.unknown().transform(normalizeSource),
  })).default([]),
  step_completed: z.preprocess(v => v === 'true' || v === true, z.boolean()),
  next_prompt: z.string().optional(),
  reasoning: z.string().optional(),
})

export type AIStructuredOutput = z.infer<typeof aiOutputSchema>

/**
 * Parse structured JSON from AI assistant message.
 * Handles ```json blocks, bare ``` blocks, and raw JSON at end of message.
 * ALWAYS strips JSON/code blocks from display — even if validation fails.
 */
export function parseStructuredOutput(content: string): {
  displayContent: string
  structuredData: AIStructuredOutput | null
} {
  // 0. Handle streaming: if there's an unclosed code fence (odd number of ```), strip from it to end
  const fenceCount = (content.match(/```/g) || []).length
  if (fenceCount % 2 !== 0) {
    const lastFenceIdx = content.lastIndexOf('```')
    const displayContent = content.substring(0, lastFenceIdx).trim()
    return { displayContent, structuredData: null }
  }

  // 1. Match any code-fenced block (```json, ```, or ```JSON — lenient whitespace)
  const codeBlockRegex = /```(?:json|JSON)?\s*\n?([\s\S]*?)\n?\s*```/g
  const blocks: Array<{ full: string; inner: string }> = []
  let m
  while ((m = codeBlockRegex.exec(content)) !== null) {
    blocks.push({ full: m[0], inner: m[1] })
  }

  if (blocks.length > 0) {
    // Try each block (prefer last one — most likely the structured output)
    for (let i = blocks.length - 1; i >= 0; i--) {
      const { full, inner } = blocks[i]
      try {
        const parsed = JSON.parse(inner.trim())
        const validated = aiOutputSchema.safeParse(parsed)
        // Always strip this code block
        const displayContent = content.replace(full, '').trim()
        if (validated.success) {
          return { displayContent, structuredData: validated.data }
        }
        // JSON parsed but schema mismatch — still strip it
        return { displayContent, structuredData: null }
      } catch {
        // Not valid JSON in this block — continue trying others
      }
    }
    // None valid — strip all code blocks from display anyway
    let cleaned = content
    for (const { full } of blocks) {
      cleaned = cleaned.replace(full, '')
    }
    return { displayContent: cleaned.trim(), structuredData: null }
  }

  // 2. Try raw JSON object at end of message (no code fence)
  const lastBraceIndex = content.lastIndexOf('}')
  if (lastBraceIndex !== -1) {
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
      const jsonStr = content.substring(startIndex, lastBraceIndex + 1)
      try {
        const parsed = JSON.parse(jsonStr)
        const validated = aiOutputSchema.safeParse(parsed)
        const displayContent = content.substring(0, startIndex).trim()
        if (validated.success) {
          return { displayContent, structuredData: validated.data }
        }
        // Strip if it looks like our schema (has sub_question_index)
        if (parsed && typeof parsed === 'object' && 'sub_question_index' in parsed) {
          return { displayContent, structuredData: null }
        }
      } catch {
        // Not valid JSON — leave content unchanged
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
