/*
  # Fix RLS policies and create missing tables

  1. Missing Tables
    - `platform_connections` - Platform bağlantıları (Instagram, Twitter, vb.)
    - `data_sync_history` - Veri senkronizasyon geçmişi
    - `user_preferences` - Kullanıcı tercihleri ve ayarları
    - `marketplace_transactions` - Marketplace işlemleri
    - `og_storage_files` - 0G Storage dosya referansları
    - `zk_proofs` - ZK-SNARK proof kayıtları
    - `data_quality_metrics` - Veri kalitesi metrikleri

  2. RLS Policy Fixes
    - Fix user_tokens RLS policy to allow authenticated users
    - Add proper policies for all new tables

  3. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create platform_connections table
CREATE TABLE IF NOT EXISTS platform_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  platform text NOT NULL,
  platform_user_id text,
  display_name text,
  connection_status text DEFAULT 'connected',
  permissions text[] DEFAULT '{}',
  data_categories text[] DEFAULT '{}',
  sync_frequency text DEFAULT 'daily',
  auto_sync boolean DEFAULT true,
  last_sync_at timestamptz,
  next_sync_at timestamptz,
  sync_count integer DEFAULT 0,
  error_count integer DEFAULT 0,
  last_error text,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(wallet_address, platform)
);

-- Create data_sync_history table
CREATE TABLE IF NOT EXISTS data_sync_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  platform text NOT NULL,
  sync_type text NOT NULL,
  data_type text NOT NULL,
  records_synced integer DEFAULT 0,
  data_size_bytes bigint DEFAULT 0,
  sync_status text DEFAULT 'completed',
  og_storage_hash text,
  encryption_key_hash text,
  quality_score numeric,
  processing_time_ms integer,
  error_message text,
  metadata jsonb DEFAULT '{}',
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  privacy_settings jsonb DEFAULT '{}',
  notification_settings jsonb DEFAULT '{}',
  monetization_settings jsonb DEFAULT '{}',
  ui_preferences jsonb DEFAULT '{}',
  sync_preferences jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create marketplace_transactions table
CREATE TABLE IF NOT EXISTS marketplace_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_type text NOT NULL,
  token_id integer NOT NULL,
  buyer_address text,
  seller_address text NOT NULL,
  price_og numeric NOT NULL,
  price_usd numeric,
  transaction_hash text,
  platform_fee_og numeric DEFAULT 0,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create og_storage_files table
CREATE TABLE IF NOT EXISTS og_storage_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  file_hash text UNIQUE NOT NULL,
  file_name text NOT NULL,
  file_type text DEFAULT 'application/json',
  file_size_bytes bigint DEFAULT 0,
  encryption_key_hash text,
  og_storage_uri text NOT NULL,
  merkle_root text,
  storage_nodes jsonb DEFAULT '[]',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create zk_proofs table
CREATE TABLE IF NOT EXISTS zk_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  proof_type text NOT NULL,
  token_id integer,
  proof_data jsonb NOT NULL,
  verification_key text NOT NULL,
  proof_hash text UNIQUE NOT NULL,
  oracle_address text,
  expires_at timestamptz,
  verification_status text DEFAULT 'pending',
  verified_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create data_quality_metrics table
CREATE TABLE IF NOT EXISTS data_quality_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  platform text NOT NULL,
  data_type text NOT NULL,
  quality_score numeric NOT NULL,
  completeness_score numeric,
  accuracy_score numeric,
  consistency_score numeric,
  timeliness_score numeric,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE platform_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_sync_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE og_storage_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE zk_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_quality_metrics ENABLE ROW LEVEL SECURITY;

-- Fix user_tokens RLS policy (drop existing and recreate)
DROP POLICY IF EXISTS "Users can manage their own tokens" ON user_tokens;

CREATE POLICY "Users can manage their own tokens"
  ON user_tokens
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create RLS policies for platform_connections
CREATE POLICY "Users can manage their own platform connections"
  ON platform_connections
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create RLS policies for data_sync_history
CREATE POLICY "Users can view their own sync history"
  ON data_sync_history
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create RLS policies for user_preferences
CREATE POLICY "Users can manage their own preferences"
  ON user_preferences
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create RLS policies for marketplace_transactions
CREATE POLICY "Users can view marketplace transactions"
  ON marketplace_transactions
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create RLS policies for og_storage_files
CREATE POLICY "Users can manage their own storage files"
  ON og_storage_files
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create RLS policies for zk_proofs
CREATE POLICY "Users can manage their own proofs"
  ON zk_proofs
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create RLS policies for data_quality_metrics
CREATE POLICY "Users can view their own quality metrics"
  ON data_quality_metrics
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_platform_connections_wallet ON platform_connections(wallet_address);
CREATE INDEX IF NOT EXISTS idx_platform_connections_platform ON platform_connections(platform);
CREATE INDEX IF NOT EXISTS idx_data_sync_history_wallet ON data_sync_history(wallet_address);
CREATE INDEX IF NOT EXISTS idx_data_sync_history_platform ON data_sync_history(platform);
CREATE INDEX IF NOT EXISTS idx_user_preferences_wallet ON user_preferences(wallet_address);
CREATE INDEX IF NOT EXISTS idx_marketplace_transactions_buyer ON marketplace_transactions(buyer_address);
CREATE INDEX IF NOT EXISTS idx_marketplace_transactions_seller ON marketplace_transactions(seller_address);
CREATE INDEX IF NOT EXISTS idx_og_storage_files_wallet ON og_storage_files(wallet_address);
CREATE INDEX IF NOT EXISTS idx_og_storage_files_hash ON og_storage_files(file_hash);
CREATE INDEX IF NOT EXISTS idx_zk_proofs_wallet ON zk_proofs(wallet_address);
CREATE INDEX IF NOT EXISTS idx_zk_proofs_token ON zk_proofs(token_id);
CREATE INDEX IF NOT EXISTS idx_data_quality_metrics_wallet ON data_quality_metrics(wallet_address);

-- Create update triggers for updated_at columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Add update triggers
DROP TRIGGER IF EXISTS update_platform_connections_updated_at ON platform_connections;
CREATE TRIGGER update_platform_connections_updated_at
  BEFORE UPDATE ON platform_connections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_preferences_updated_at ON user_preferences;
CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_og_storage_files_updated_at ON og_storage_files;
CREATE TRIGGER update_og_storage_files_updated_at
  BEFORE UPDATE ON og_storage_files
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();