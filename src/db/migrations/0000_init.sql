-- innolab initial schema
-- Run this in Supabase SQL Editor

-- Enums
CREATE TYPE user_tier AS ENUM ('free', 'premium', 'flagship', 'business');
CREATE TYPE step_status AS ENUM ('locked', 'active', 'done');
CREATE TYPE gate_status AS ENUM ('locked', 'ready', 'passed', 'failed');
CREATE TYPE project_status AS ENUM ('active', 'completed', 'archived');

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  avatar_url TEXT,
  tier user_tier NOT NULL DEFAULT 'free',
  credits INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  current_step INTEGER NOT NULL DEFAULT 1,
  status project_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Step Results
CREATE TABLE step_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL CHECK (step_number BETWEEN 1 AND 24),
  status step_status NOT NULL DEFAULT 'locked',
  consensus_keywords JSONB DEFAULT '[]'::jsonb,
  output_artifact JSONB,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, step_number)
);

-- Gate Decisions
CREATE TABLE gate_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  gate_number INTEGER NOT NULL CHECK (gate_number BETWEEN 1 AND 3),
  status gate_status NOT NULL DEFAULT 'locked',
  decision_summary TEXT,
  artifacts JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, gate_number)
);

-- Conversation Logs
CREATE TABLE conversation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  step_result_id UUID NOT NULL REFERENCES step_results(id) ON DELETE CASCADE,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  framework_state JSONB,
  model TEXT NOT NULL DEFAULT 'minimax',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE step_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE gate_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Projects: users can CRUD their own projects
CREATE POLICY "Users can view own projects" ON projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create projects" ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own projects" ON projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own projects" ON projects FOR DELETE USING (auth.uid() = user_id);

-- Step Results: access through project ownership
CREATE POLICY "Users can view own step results" ON step_results FOR SELECT
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = step_results.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can insert own step results" ON step_results FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM projects WHERE projects.id = step_results.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can update own step results" ON step_results FOR UPDATE
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = step_results.project_id AND projects.user_id = auth.uid()));

-- Gate Decisions: access through project ownership
CREATE POLICY "Users can view own gate decisions" ON gate_decisions FOR SELECT
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = gate_decisions.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can insert own gate decisions" ON gate_decisions FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM projects WHERE projects.id = gate_decisions.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can update own gate decisions" ON gate_decisions FOR UPDATE
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = gate_decisions.project_id AND projects.user_id = auth.uid()));

-- Conversation Logs: access through step result -> project ownership
CREATE POLICY "Users can view own conversations" ON conversation_logs FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM step_results sr
    JOIN projects p ON p.id = sr.project_id
    WHERE sr.id = conversation_logs.step_result_id AND p.user_id = auth.uid()
  ));
CREATE POLICY "Users can insert own conversations" ON conversation_logs FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM step_results sr
    JOIN projects p ON p.id = sr.project_id
    WHERE sr.id = conversation_logs.step_result_id AND p.user_id = auth.uid()
  ));
CREATE POLICY "Users can update own conversations" ON conversation_logs FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM step_results sr
    JOIN projects p ON p.id = sr.project_id
    WHERE sr.id = conversation_logs.step_result_id AND p.user_id = auth.uid()
  ));

-- Indexes
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_step_results_project_id ON step_results(project_id);
CREATE INDEX idx_gate_decisions_project_id ON gate_decisions(project_id);
CREATE INDEX idx_conversation_logs_step_result_id ON conversation_logs(step_result_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER conversation_logs_updated_at BEFORE UPDATE ON conversation_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
