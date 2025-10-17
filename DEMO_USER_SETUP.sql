-- Insert demo user for testing
INSERT INTO users (id, email, name)
VALUES ('demo-user-001', 'demo@fridgelist.com', 'Ivana')
ON CONFLICT (id) DO NOTHING;

-- Temporarily make RLS policies more permissive for demo
-- (In production, you'd use proper authentication)

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Users can view own inventory" ON inventory_items;
DROP POLICY IF EXISTS "Users can view own shopping list" ON shopping_list;
DROP POLICY IF EXISTS "Users can view own history" ON history;
DROP POLICY IF EXISTS "Users can view own suggestions" ON suggestions;

-- Create permissive policies for demo (allows all operations)
CREATE POLICY "Allow all for demo" ON users FOR ALL USING (true);
CREATE POLICY "Allow all for demo" ON inventory_items FOR ALL USING (true);
CREATE POLICY "Allow all for demo" ON shopping_list FOR ALL USING (true);
CREATE POLICY "Allow all for demo" ON history FOR ALL USING (true);
CREATE POLICY "Allow all for demo" ON suggestions FOR ALL USING (true);
