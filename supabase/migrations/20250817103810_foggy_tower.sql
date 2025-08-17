/*
  # Add missing updated_at column to user_stats table

  1. Schema Changes
    - Add `updated_at` column to `user_stats` table with default value
    - Add trigger to automatically update the timestamp on row updates

  2. Trigger Setup
    - Create trigger to automatically update `updated_at` when row is modified
    - Ensures consistency with other tables that have update triggers
*/

-- Add updated_at column to user_stats if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_stats' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE user_stats ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Create trigger to automatically update updated_at column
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