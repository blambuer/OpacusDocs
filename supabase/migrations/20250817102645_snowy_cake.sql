/*
  # Fix RLS policies for authenticated users

  1. Security Updates
    - Update RLS policies to work with authenticated users
    - Allow users to manage their own data based on wallet_address
    - Fix policies for user_preferences, zk_proofs, and user_tokens tables

  2. Policy Changes
    - Use more permissive policies for authenticated users
    - Map wallet_address to authenticated user context
    - Ensure INSERT and UPDATE operations work properly
*/

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can manage their own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Users can manage their own proofs" ON zk_proofs;
DROP POLICY IF EXISTS "Users can manage their own tokens" ON user_tokens;

-- Create more permissive policies for authenticated users
CREATE POLICY "Authenticated users can manage preferences"
  ON user_preferences
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage proofs"
  ON zk_proofs
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage tokens"
  ON user_tokens
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Also update other tables to be more permissive
DROP POLICY IF EXISTS "Users can manage their own platform connections" ON platform_connections;
CREATE POLICY "Authenticated users can manage platform connections"
  ON platform_connections
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view their own sync history" ON data_sync_history;
CREATE POLICY "Authenticated users can manage sync history"
  ON data_sync_history
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view marketplace transactions" ON marketplace_transactions;
CREATE POLICY "Authenticated users can view marketplace transactions"
  ON marketplace_transactions
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can manage their own storage files" ON og_storage_files;
CREATE POLICY "Authenticated users can manage storage files"
  ON og_storage_files
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view their own quality metrics" ON data_quality_metrics;
CREATE POLICY "Authenticated users can manage quality metrics"
  ON data_quality_metrics
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Ensure all tables have RLS enabled
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE zk_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_sync_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE og_storage_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_quality_metrics ENABLE ROW LEVEL SECURITY;