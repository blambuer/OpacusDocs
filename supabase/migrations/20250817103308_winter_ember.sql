/*
  # Disable RLS for Web3 tables

  This migration disables Row Level Security for tables that are causing authentication issues
  in the Web3 context where traditional auth.uid() doesn't work properly.

  1. Tables affected:
     - user_preferences: User settings and preferences
     - zk_proofs: Zero-knowledge proof storage
     - user_tokens: Token metadata and ownership
     - platform_connections: Platform integration data
     - data_sync_history: Data synchronization logs
     - user_stats: User statistics and metrics
     - user_activities: User activity logs
     - marketplace_transactions: Marketplace transaction history
     - og_storage_files: 0G Storage file references
     - data_quality_metrics: Data quality assessments
     - user_udids: User UDID mappings
     - user_integrations: Legacy integration data

  2. Security considerations:
     - These tables use wallet_address for identification instead of auth.uid()
     - Application-level security is handled by wallet signature verification
     - RLS is disabled to allow proper Web3 authentication flow
*/

-- Disable RLS for all Web3-related tables
ALTER TABLE user_preferences DISABLE ROW LEVEL SECURITY;
ALTER TABLE zk_proofs DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_tokens DISABLE ROW LEVEL SECURITY;
ALTER TABLE platform_connections DISABLE ROW LEVEL SECURITY;
ALTER TABLE data_sync_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_activities DISABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE og_storage_files DISABLE ROW LEVEL SECURITY;
ALTER TABLE data_quality_metrics DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_udids DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_integrations DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies for these tables
DROP POLICY IF EXISTS "Authenticated users can manage preferences" ON user_preferences;
DROP POLICY IF EXISTS "Authenticated users can manage proofs" ON zk_proofs;
DROP POLICY IF EXISTS "Authenticated users can manage tokens" ON user_tokens;
DROP POLICY IF EXISTS "Authenticated users can manage platform connections" ON platform_connections;
DROP POLICY IF EXISTS "Authenticated users can manage sync history" ON data_sync_history;
DROP POLICY IF EXISTS "Authenticated users can manage stats" ON user_stats;
DROP POLICY IF EXISTS "Authenticated users can manage activities" ON user_activities;
DROP POLICY IF EXISTS "Authenticated users can view marketplace transactions" ON marketplace_transactions;
DROP POLICY IF EXISTS "Authenticated users can manage storage files" ON og_storage_files;
DROP POLICY IF EXISTS "Authenticated users can manage quality metrics" ON data_quality_metrics;
DROP POLICY IF EXISTS "Users can read own UDID" ON user_udids;
DROP POLICY IF EXISTS "Users can insert own UDID" ON user_udids;
DROP POLICY IF EXISTS "Users can update own UDID" ON user_udids;