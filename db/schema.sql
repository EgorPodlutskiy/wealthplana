-- Wealth Plan MVP — PostgreSQL Schema
-- Ready for Supabase / Neon deployment

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1) users
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         TEXT UNIQUE NOT NULL,
  display_name  TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users (email);

-- 2) user_profile
CREATE TABLE user_profile (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  monthly_income      NUMERIC(14, 2) NOT NULL DEFAULT 0,
  monthly_expenses    NUMERIC(14, 2) NOT NULL DEFAULT 0,
  current_savings     NUMERIC(14, 2) NOT NULL DEFAULT 0,
  current_investments NUMERIC(14, 2) NOT NULL DEFAULT 0,
  liabilities         NUMERIC(14, 2) NOT NULL DEFAULT 0,
  risk_level          TEXT NOT NULL DEFAULT 'moderate'
    CHECK (risk_level IN ('conservative', 'moderate', 'aggressive')),
  annual_return_rate_pct NUMERIC(6, 3) NOT NULL DEFAULT 7.0,
  gamification_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_profile_user_id ON user_profile (user_id);

-- 3) goals
CREATE TABLE goals (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type            TEXT NOT NULL
    CHECK (type IN ('capital', 'apartment', 'education', 'retirement', 'passive_income', 'emergency')),
  title           TEXT NOT NULL,
  target_amount   NUMERIC(14, 2) NOT NULL,
  target_date     DATE NOT NULL,
  priority        INTEGER NOT NULL DEFAULT 1,
  current_amount  NUMERIC(14, 2) NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'paused', 'completed')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_goals_user_id ON goals (user_id);
CREATE INDEX idx_goals_user_status ON goals (user_id, status);

-- 4) scenarios
CREATE TABLE scenarios (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  goal_id               UUID REFERENCES goals(id) ON DELETE SET NULL,
  name                  TEXT NOT NULL,
  type                  TEXT NOT NULL DEFAULT 'base'
    CHECK (type IN ('base', 'optimistic', 'stress', 'custom')),
  monthly_contribution  NUMERIC(14, 2) NOT NULL,
  expected_return_pct   NUMERIC(6, 3) NOT NULL,
  inflation_pct         NUMERIC(6, 3) NOT NULL DEFAULT 2.5,
  stress_factor_pct     NUMERIC(6, 3),
  is_default            BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_scenarios_user_id ON scenarios (user_id);
CREATE INDEX idx_scenarios_goal_id ON scenarios (goal_id);

-- 5) projections
CREATE TABLE projections (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scenario_id     UUID NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  horizon_years   INTEGER NOT NULL,
  projected_value NUMERIC(14, 2) NOT NULL,
  gap_to_goal     NUMERIC(14, 2),
  progress_pct    NUMERIC(6, 2),
  computed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projections_scenario_id ON projections (scenario_id);

-- 6) coach_actions
CREATE TABLE coach_actions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_start    DATE NOT NULL,
  title         TEXT NOT NULL,
  description   TEXT,
  action_type   TEXT NOT NULL DEFAULT 'save'
    CHECK (action_type IN ('save', 'check', 'rebalance', 'review', 'challenge')),
  target_value  NUMERIC(14, 2),
  completed     BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_coach_actions_user_week ON coach_actions (user_id, week_start);
CREATE INDEX idx_coach_actions_user_completed ON coach_actions (user_id, completed);

-- 7) subscriptions
CREATE TABLE subscriptions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  tier            TEXT NOT NULL DEFAULT 'free'
    CHECK (tier IN ('free', 'pro', 'family')),
  billing_period  TEXT
    CHECK (billing_period IN ('monthly', 'yearly')),
  status          TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'canceled', 'past_due', 'trialing')),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_end TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions (user_id);
CREATE INDEX idx_subscriptions_tier ON subscriptions (tier);

-- 8) user_stats (gamification)
CREATE TABLE user_stats (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  total_points          INTEGER NOT NULL DEFAULT 0,
  current_streak        INTEGER NOT NULL DEFAULT 0,
  longest_streak        INTEGER NOT NULL DEFAULT 0,
  last_activity_date    DATE,
  level                 INTEGER NOT NULL DEFAULT 1
    CHECK (level BETWEEN 1 AND 5),
  completed_goals_count INTEGER NOT NULL DEFAULT 0,
  weekly_actions_streak INTEGER NOT NULL DEFAULT 0,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_stats_user_id ON user_stats (user_id);

-- 9) badges
CREATE TABLE badges (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug        TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  icon        TEXT NOT NULL DEFAULT '🏆',
  tier        TEXT NOT NULL DEFAULT 'basic'
    CHECK (tier IN ('basic', 'pro', 'family'))
);

CREATE TABLE user_badges (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id   UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_id)
);

CREATE INDEX idx_user_badges_user_id ON user_badges (user_id);

-- 10) challenges
CREATE TABLE challenges (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug        TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  duration_days INTEGER NOT NULL,
  tier        TEXT NOT NULL DEFAULT 'pro'
    CHECK (tier IN ('free', 'pro', 'family'))
);

CREATE TABLE user_challenges (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  started_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ends_at      TIMESTAMPTZ NOT NULL,
  progress_pct NUMERIC(6, 2) NOT NULL DEFAULT 0,
  status       TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'abandoned')),
  UNIQUE (user_id, challenge_id, started_at)
);

CREATE INDEX idx_user_challenges_user_id ON user_challenges (user_id);

-- Seed badges
INSERT INTO badges (slug, name, description, icon, tier) VALUES
  ('first_goal', 'First Goal', 'Created your first financial goal', '🎯', 'basic'),
  ('first_forecast', 'First Forecast', 'Viewed your personalized wealth forecast', '🔮', 'basic'),
  ('first_deposit', 'First Deposit', 'Logged your first savings deposit', '💰', 'basic'),
  ('streak_7', 'Streak 7 Days', 'Maintained a 7-day activity streak', '🔥', 'pro'),
  ('streak_30', 'Streak 30 Days', 'Maintained a 30-day activity streak', '⚡', 'pro'),
  ('goal_50', 'Halfway There', 'Reached 50% of a goal', '📈', 'pro'),
  ('goal_complete', 'Goal Complete', 'Fully achieved a financial goal', '🏁', 'pro'),
  ('family_planner', 'Family Planner', 'Set up a shared family goal', '👨‍👩‍👧', 'family'),
  ('business_builder', 'Business Builder', 'Modeled a business scenario', '🚀', 'pro'),
  ('weekly_warrior', 'Weekly Warrior', 'Completed coach actions for 4 weeks straight', '🛡️', 'pro');

-- Seed challenges
INSERT INTO challenges (slug, name, description, duration_days, tier) VALUES
  ('savings_30', '30-Day Savings Challenge', 'Save consistently for 30 days', 30, 'pro'),
  ('no_spend_week', 'No-Spend Week', 'Avoid discretionary spending for 7 days', 7, 'pro'),
  ('monthly_invest', 'Monthly Investment Challenge', 'Invest every week this month', 30, 'pro'),
  ('family_savings', 'Family Savings Challenge', 'Save together as a household', 30, 'family');
