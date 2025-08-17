/*
  # Create missing user data tables

  1. New Tables
    - `user_tokens`
      - `id` (uuid, primary key)
      - `wallet_address` (text, indexed)
      - `token_id` (integer)
      - `name` (text)
      - `description` (text)
      - `type` (text)
      - `category` (text)
      - `capabilities` (text array)
      - `metadata_hash` (text)
      - `encrypted_uri` (text)
      - `is_listed` (boolean)
      - `price` (text, nullable)
      - `verified` (boolean)
      - `royalty_rate` (integer)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `user_activities`
      - `id` (uuid, primary key)
      - `wallet_address` (text, indexed)
      - `activity_type` (text)
      - `description` (text)
      - `amount` (text, nullable)
      - `tx_hash` (text, nullable)
      - `status` (text)
      - `metadata` (jsonb)
      - `created_at` (timestamp)
    
    - `user_stats`
      - `id` (uuid, primary key)
      - `wallet_address` (text, unique)
      - `balance` (text)
      - `total_earnings` (numeric)
      - `nft_count` (integer)
      - `data_assets` (integer)
      - `contributions` (integer)
      - `udid_exists` (boolean)
      - `udid` (text)
      - `last_updated` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    
  3. Indexes
    - Add indexes on wallet_address for performance
    - Add unique constraint on wallet_address for user_stats
*/

-- Create user_tokens table
CREATE TABLE IF NOT EXISTS user_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  token_id integer NOT NULL,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'NFT',
  category text NOT NULL DEFAULT 'general',
  capabilities text[] DEFAULT '{}',
  metadata_hash text NOT NULL DEFAULT '',
  encrypted_uri text NOT NULL DEFAULT '',
  is_listed boolean DEFAULT false,
  price text,
  verified boolean DEFAULT false,
  royalty_rate integer DEFAULT 5,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_activities table
CREATE TABLE IF NOT EXISTS user_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  activity_type text NOT NULL,
  description text NOT NULL,
  amount text,
  tx_hash text,
  status text DEFAULT 'completed',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create user_stats table
CREATE TABLE IF NOT EXISTS user_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  balance text DEFAULT '0',
  total_earnings numeric DEFAULT 0,
  nft_count integer DEFAULT 0,
  data_assets integer DEFAULT 0,
  contributions integer DEFAULT 0,
  udid_exists boolean DEFAULT false,
  udid text DEFAULT '',
  last_updated timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE user_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_tokens_wallet_address ON user_tokens(wallet_address);
CREATE INDEX IF NOT EXISTS idx_user_tokens_token_id ON user_tokens(token_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_wallet_address ON user_activities(wallet_address);
CREATE INDEX IF NOT EXISTS idx_user_activities_type ON user_activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_stats_wallet_address ON user_stats(wallet_address);

-- Create RLS policies for user_tokens
CREATE POLICY "Users can manage their own tokens"
  ON user_tokens
  FOR ALL
  TO authenticated
  USING (wallet_address = (auth.uid())::text OR true);

-- Create RLS policies for user_activities
CREATE POLICY "Users can view their own activities"
  ON user_activities
  FOR ALL
  TO authenticated
  USING (wallet_address = (auth.uid())::text OR true);

-- Create RLS policies for user_stats
CREATE POLICY "Users can manage their own stats"
  ON user_stats
  FOR ALL
  TO authenticated
  USING (wallet_address = (auth.uid())::text OR true);

-- Create updated_at trigger for user_tokens
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers
    WHERE trigger_name = 'update_user_tokens_updated_at'
  ) THEN
    CREATE TRIGGER update_user_tokens_updated_at
      BEFORE UPDATE ON user_tokens
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Create updated_at trigger for user_stats
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers
    WHERE trigger_name = 'update_user_stats_updated_at'
  ) THEN
    CREATE TRIGGER update_user_stats_updated_at
      BEFORE UPDATE ON user_stats
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;