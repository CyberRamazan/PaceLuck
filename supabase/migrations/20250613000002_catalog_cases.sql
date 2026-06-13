-- Catalog cases: deactivate old demo cases, add 4 sport category cases

UPDATE public.cases SET is_active = false
WHERE id IN (
  'a0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000002',
  'a0000000-0000-0000-0000-000000000003'
);

INSERT INTO public.cases (id, name, price_coins, type, image_url, is_active) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Marathon Hunter', 300, 'base', NULL, true),
  ('b0000000-0000-0000-0000-000000000002', 'Velodrome Elite', 500, 'base', NULL, true),
  ('b0000000-0000-0000-0000-000000000003', 'Liquid Oxygen', 400, 'base', NULL, true),
  ('b0000000-0000-0000-0000-000000000004', 'Iron Titan', 1500, 'premium', NULL, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price_coins = EXCLUDED.price_coins,
  type = EXCLUDED.type,
  is_active = EXCLUDED.is_active;

DELETE FROM public.case_items WHERE case_id IN (
  'b0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000002',
  'b0000000-0000-0000-0000-000000000003',
  'b0000000-0000-0000-0000-000000000004'
);

-- Marathon Hunter
INSERT INTO public.case_items (case_id, name, prize_type, drop_chance, rarity, sell_price) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Беговые носки', 'physical', 22.00, 'consumer', 25),
  ('b0000000-0000-0000-0000-000000000001', 'Энергетический гель', 'physical', 20.00, 'consumer', 20),
  ('b0000000-0000-0000-0000-000000000001', 'Фляга 500 мл', 'physical', 18.00, 'consumer', 30),
  ('b0000000-0000-0000-0000-000000000001', 'Шнурки для кроссовок', 'physical', 15.00, 'consumer', 15),
  ('b0000000-0000-0000-0000-000000000001', 'Беговая футболка', 'physical', 10.00, 'rare', 80),
  ('b0000000-0000-0000-0000-000000000001', 'Перчатки для бега', 'physical', 6.00, 'rare', 70),
  ('b0000000-0000-0000-0000-000000000001', 'Очки Arena Cobra', 'physical', 4.00, 'rare', 120),
  ('b0000000-0000-0000-0000-000000000001', 'Кепка Marathon', 'physical', 2.50, 'rare', 60),
  ('b0000000-0000-0000-0000-000000000001', 'Слот на забег', 'slot', 1.50, 'covert', 400),
  ('b0000000-0000-0000-0000-000000000001', 'Кроссовки Asics Gel-Nimbus', 'physical', 0.70, 'covert', 800),
  ('b0000000-0000-0000-0000-000000000001', 'Garmin Forerunner 265', 'physical', 0.20, 'covert', 2500),
  ('b0000000-0000-0000-0000-000000000001', 'Garmin Fenix 8', 'physical', 0.10, 'covert', 5000);

-- Velodrome Elite
INSERT INTO public.case_items (case_id, name, prize_type, drop_chance, rarity, sell_price) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'Изотоник велосипедиста', 'physical', 22.00, 'consumer', 25),
  ('b0000000-0000-0000-0000-000000000002', 'Энергобатончик', 'physical', 20.00, 'consumer', 20),
  ('b0000000-0000-0000-0000-000000000002', 'Фляга aero 750 мл', 'physical', 18.00, 'consumer', 35),
  ('b0000000-0000-0000-0000-000000000002', 'Набор заплаток', 'physical', 15.00, 'consumer', 15),
  ('b0000000-0000-0000-0000-000000000002', 'Велоперчатки', 'physical', 10.00, 'rare', 90),
  ('b0000000-0000-0000-0000-000000000002', 'Футболка велоклуба', 'physical', 6.00, 'rare', 85),
  ('b0000000-0000-0000-0000-000000000002', 'Очки Oakley', 'physical', 4.00, 'rare', 150),
  ('b0000000-0000-0000-0000-000000000002', 'Кепка Velodrome', 'physical', 2.50, 'rare', 65),
  ('b0000000-0000-0000-0000-000000000002', 'Слот на велогонку', 'slot', 1.50, 'covert', 600),
  ('b0000000-0000-0000-0000-000000000002', 'Велоджерси Castelli', 'physical', 0.70, 'covert', 1200),
  ('b0000000-0000-0000-0000-000000000002', 'Garmin Edge 540', 'physical', 0.20, 'covert', 3000),
  ('b0000000-0000-0000-0000-000000000002', 'Garmin Edge 1050', 'physical', 0.10, 'covert', 5500);

-- Liquid Oxygen
INSERT INTO public.case_items (case_id, name, prize_type, drop_chance, rarity, sell_price) VALUES
  ('b0000000-0000-0000-0000-000000000003', 'Шапочка для плавания', 'physical', 22.00, 'consumer', 20),
  ('b0000000-0000-0000-0000-000000000003', 'Беруши Arena', 'physical', 20.00, 'consumer', 18),
  ('b0000000-0000-0000-0000-000000000003', 'Питьевая бутылка', 'physical', 18.00, 'consumer', 25),
  ('b0000000-0000-0000-0000-000000000003', 'Шнурки для ласт', 'physical', 15.00, 'consumer', 12),
  ('b0000000-0000-0000-0000-000000000003', 'Плавки Arena', 'physical', 10.00, 'rare', 75),
  ('b0000000-0000-0000-0000-000000000003', 'Перчатки для открытой воды', 'physical', 6.00, 'rare', 80),
  ('b0000000-0000-0000-0000-000000000003', 'Очки Arena Cobra Ultra', 'physical', 4.00, 'rare', 130),
  ('b0000000-0000-0000-0000-000000000003', 'Кепка Swim Club', 'physical', 2.50, 'rare', 55),
  ('b0000000-0000-0000-0000-000000000003', 'Слот на заплыв', 'slot', 1.50, 'covert', 500),
  ('b0000000-0000-0000-0000-000000000003', 'Гидрокостюм Orca', 'physical', 0.70, 'covert', 1500),
  ('b0000000-0000-0000-0000-000000000003', 'Умные очки FORM Smart Swim', 'physical', 0.20, 'covert', 4000),
  ('b0000000-0000-0000-0000-000000000003', 'Garmin Swim 2', 'physical', 0.10, 'covert', 2200);

-- Iron Titan
INSERT INTO public.case_items (case_id, name, prize_type, drop_chance, rarity, sell_price) VALUES
  ('b0000000-0000-0000-0000-000000000004', 'Триатлонные носки', 'physical', 18.00, 'consumer', 30),
  ('b0000000-0000-0000-0000-000000000004', 'Гель + электролиты', 'physical', 16.00, 'consumer', 25),
  ('b0000000-0000-0000-0000-000000000004', 'Фляга tri-bottle', 'physical', 14.00, 'consumer', 35),
  ('b0000000-0000-0000-0000-000000000004', 'Шнурки Quick-Lace', 'physical', 12.00, 'consumer', 20),
  ('b0000000-0000-0000-0000-000000000004', 'Триатлонная футболка', 'physical', 12.00, 'rare', 100),
  ('b0000000-0000-0000-0000-000000000004', 'Перчатки для велоэтапа', 'physical', 8.00, 'rare', 95),
  ('b0000000-0000-0000-0000-000000000004', 'Очки Arena + Oakley', 'physical', 6.00, 'rare', 180),
  ('b0000000-0000-0000-0000-000000000004', 'Кепка Ironman', 'physical', 4.00, 'rare', 80),
  ('b0000000-0000-0000-0000-000000000004', 'Слот на Ironman 70.3', 'slot', 3.00, 'covert', 2000),
  ('b0000000-0000-0000-0000-000000000004', 'Кроссовки Asics Metaspeed', 'physical', 2.50, 'covert', 2500),
  ('b0000000-0000-0000-0000-000000000004', 'Трисьют Orca Alpha', 'physical', 2.00, 'covert', 3000),
  ('b0000000-0000-0000-0000-000000000004', 'Garmin Fenix 8 Pro', 'physical', 1.50, 'covert', 6000),
  ('b0000000-0000-0000-0000-000000000004', 'Garmin Edge 1050 Solar', 'physical', 1.00, 'covert', 5500),
  ('b0000000-0000-0000-0000-000000000004', 'Умные очки FORM', 'physical', 0.50, 'covert', 4500);
