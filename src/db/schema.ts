import { pgTable, uuid, text, integer, timestamp, jsonb, pgEnum } from 'drizzle-orm/pg-core'

// Enums
export const userTierEnum = pgEnum('user_tier', ['free', 'premium', 'flagship', 'business'])
export const stepStatusEnum = pgEnum('step_status', ['locked', 'active', 'done'])
export const gateStatusEnum = pgEnum('gate_status', ['locked', 'ready', 'passed', 'failed'])
export const projectStatusEnum = pgEnum('project_status', ['active', 'completed', 'archived'])
export const projectModeEnum = pgEnum('project_mode', ['standard', 'expert'])

// Users (extends Supabase auth.users)
export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey(), // matches auth.users.id
  email: text('email').notNull(),
  name: text('name'),
  avatarUrl: text('avatar_url'),
  tier: userTierEnum('tier').notNull().default('free'),
  credits: integer('credits').notNull().default(100),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// Projects
export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  mode: projectModeEnum('mode').notNull().default('standard'),
  currentStep: integer('current_step').notNull().default(1),
  status: projectStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// Step Results (one per step per project)
export const stepResults = pgTable('step_results', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  stepNumber: integer('step_number').notNull(), // 1-24
  status: stepStatusEnum('status').notNull().default('locked'),
  consensusKeywords: jsonb('consensus_keywords').$type<ConsensusKeyword[]>().default([]),
  outputArtifact: jsonb('output_artifact').$type<Record<string, unknown>>(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

// Gate Decisions
export const gateDecisions = pgTable('gate_decisions', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  gateNumber: integer('gate_number').notNull(), // 1-3
  status: gateStatusEnum('status').notNull().default('locked'),
  decisionSummary: text('decision_summary'),
  artifacts: jsonb('artifacts').$type<GateArtifact[]>().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

// Conversation Logs
export const conversationLogs = pgTable('conversation_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  stepResultId: uuid('step_result_id').notNull().references(() => stepResults.id, { onDelete: 'cascade' }),
  messages: jsonb('messages').$type<ChatMessage[]>().notNull().default([]),
  frameworkState: jsonb('framework_state').$type<Record<string, unknown>>(),
  model: text('model').notNull().default('minimax'), // 'claude' | 'minimax'
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// TypeScript types
export type ConsensusKeyword = {
  text: string
  confirmed: boolean
  source: 'ai' | 'user'
}

export type GateArtifact = {
  type: 'pdf' | 'html' | 'png' | 'json'
  name: string
  url?: string
  data?: Record<string, unknown>
  version: number
}

export type ChatMessage = {
  role: 'coach' | 'user' | 'system'
  content: string
  structuredData?: Record<string, unknown>
  timestamp: string
}

// Inferred types
export type Profile = typeof profiles.$inferSelect
export type Project = typeof projects.$inferSelect
export type StepResult = typeof stepResults.$inferSelect
export type GateDecision = typeof gateDecisions.$inferSelect
export type ConversationLog = typeof conversationLogs.$inferSelect
