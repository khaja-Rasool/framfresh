USE farmfresh;

-- Seed Categories
INSERT IGNORE INTO categories (name, description) VALUES 
('Vegetables', 'Fresh organic vegetables from local farms'),
('Fruits', 'Seasonal fresh fruits picked at peak ripeness'),
('Dairy', 'Farm-fresh dairy products'),
('Grains', 'Organic whole grains and cereals'),
('Pantry', 'Artisanal pantry staples'),
('Poultry', 'Free-range poultry and eggs');

-- Get farmer ID
SET @farmer_id = (SELECT farmer_id FROM farmers LIMIT 1);

-- Seed Products (using farmer_id from the registered farmer)
INSERT IGNORE INTO products (farmer_id, category_id, name, description, unit_price, unit_type, available_quantity, image_url, is_active) VALUES
(@farmer_id, (SELECT category_id FROM categories WHERE name='Vegetables' LIMIT 1), 'Organic Tomatoes', 'Freshly picked red tomatoes from Sunny Ville Farm.', 38, 'KG', 100, 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500', true),
(@farmer_id, (SELECT category_id FROM categories WHERE name='Fruits' LIMIT 1), 'Fresh Strawberries', 'Sweet and juicy organic strawberries.', 245, 'BOX', 75, 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500', true),
(@farmer_id, (SELECT category_id FROM categories WHERE name='Poultry' LIMIT 1), 'Farm Eggs (Dozen)', 'Free-range brown eggs.', 84, 'DOZEN', 200, 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=500', true),
(@farmer_id, (SELECT category_id FROM categories WHERE name='Vegetables' LIMIT 1), 'Green Spinach', 'Crisp and healthy spinach bunches.', 28, 'BUNCH', 150, 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500', true),
(@farmer_id, (SELECT category_id FROM categories WHERE name='Pantry' LIMIT 1), 'Raw Honey (500g)', '100% natural raw honey.', 499, 'BOTTLE', 50, 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=500', true),
(@farmer_id, (SELECT category_id FROM categories WHERE name='Vegetables' LIMIT 1), 'Russet Potatoes', 'Perfect for mashing or baking.', 35, 'KG', 300, 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500', true),
(@farmer_id, (SELECT category_id FROM categories WHERE name='Dairy' LIMIT 1), 'Farm Fresh Milk', 'Unpasteurized whole milk from grass-fed cows.', 65, 'LITRE', 80, 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500', true),
(@farmer_id, (SELECT category_id FROM categories WHERE name='Fruits' LIMIT 1), 'Organic Mangoes', 'Hand-picked Alphonso mangoes, naturally ripened.', 450, 'KG', 60, 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=500', true),
(@farmer_id, (SELECT category_id FROM categories WHERE name='Grains' LIMIT 1), 'Brown Rice', 'Organic unpolished brown rice, high fiber.', 95, 'KG', 120, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500', true);

SELECT 'Seed data inserted successfully!' AS status;
SELECT COUNT(*) AS product_count FROM products;
SELECT COUNT(*) AS category_count FROM categories;
