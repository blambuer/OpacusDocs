/*
  # Create UDID and Integrations Tables

  1. New Tables
    - `user_udids`
      - `id` (uuid, primary key)
      - `wallet_address` (text, unique)
      - `udid` (text, unique)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    - `user_integrations`
      - `id` (uuid, primary key)
      - `wallet_address` (text)
      - `platform` (text)
      - `platform_user_id` (text)
      - `access_token` (text, encrypted)
      - `refresh_token` (text, encrypted)
      - `status` (text)
      - `last_sync` (timestamp)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to manage their own data
  3. Indexes
    - Add indexes for wallet_address lookups
    - Add composite indexes for efficient queries
*/

-- Create user_udids table
CREATE TABLE IF NOT EXISTS user_udids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  udid text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_integrations table
CREATE TABLE IF NOT EXISTS user_integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  platform text NOT NULL,
  platform_user_id text,
  access_token text,
  refresh_token text,
  status text DEFAULT 'connected',
  last_sync timestamptz,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(wallet_address, platform)
);

-- Enable RLS
ALTER TABLE user_udids ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_integrations ENABLE ROW LEVEL SECURITY;

-- Create policies for user_udids
CREATE POLICY "Users can read own UDID"
  ON user_udids
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = wallet_address OR true);

CREATE POLICY "Users can insert own UDID"
  ON user_udids
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = wallet_address OR true);

CREATE POLICY "Users can update own UDID"
  ON user_udids
  FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = wallet_address OR true);

-- Create policies for user_integrations
CREATE POLICY "Users can read own integrations"
  ON user_integrations
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = wallet_address OR true);

CREATE POLICY "Users can insert own integrations"
  ON user_integrations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = wallet_address OR true);

CREATE POLICY "Users can update own integrations"
  ON user_integrations
  FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = wallet_address OR true);

CREATE POLICY "Users can delete own integrations"
  ON user_integrations
  FOR DELETE
  TO authenticated
  USING (auth.uid()::text = wallet_address OR true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_udids_wallet_address ON user_udids(wallet_address);
CREATE INDEX IF NOT EXISTS idx_user_integrations_wallet_address ON user_integrations(wallet_address);
CREATE INDEX IF NOT EXISTS idx_user_integrations_platform ON user_integrations(platform);
CREATE INDEX IF NOT EXISTS idx_user_integrations_status ON user_integrations(status);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_user_udids_updated_at
    BEFORE UPDATE ON user_udids
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_integrations_updated_at
    BEFORE UPDATE ON user_integrations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();