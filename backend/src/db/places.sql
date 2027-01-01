-- Sample places in Cebu City. Run schema.sql first.
-- Safe to run again: places that already exist are left unchanged.
INSERT INTO restaurants
  (id, name, description, category, latitude, longitude, logo, price, "createdAt")
VALUES
  ('default-jollibee', 'Jollibee', 'Chicken, burgers, rice meals, and Filipino favorites.', 'Food', 10.32, 123.892, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-starbucks', 'Starbucks', 'Coffee, pastries, and refreshing drinks.', 'Food', 10.31, 123.878, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-mang-inasal', 'Mang Inasal', 'Chicken inasal, rice meals, and Filipino food.', 'Food', 10.316, 123.89, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-chowking', 'Chowking', 'Chinese-style Filipino fast food.', 'Food', 10.322, 123.883, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-cebu-grand-hotel', 'Cebu Grand Hotel', 'Comfortable rooms in the heart of the city.', 'Hotels', 10.31, 123.89, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-harbor-view-hotel', 'Harbor View Hotel', 'Relaxing accommodation with city views.', 'Hotels', 10.32, 123.88, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-city-garden-hotel', 'City Garden Hotel', 'Modern rooms and convenient amenities.', 'Hotels', 10.315, 123.895, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-grand-central-suites', 'Grand Central Suites', 'Stylish suites close to major attractions.', 'Hotels', 10.313, 123.884, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-golocal-delivery', 'GoLocal Delivery', 'Fast and convenient local deliveries.', 'Delivery', 10.325, 123.885, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-quickdrop', 'QuickDrop', 'Affordable same-day delivery service.', 'Delivery', 10.315, 123.875, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-dash-express', 'Dash Express', 'Fast delivery around the city.', 'Delivery', 10.31, 123.9, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-citysend', 'CitySend', 'Local package and document delivery.', 'Delivery', 10.308, 123.892, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-golocal-rides', 'GoLocal Rides', 'Convenient rides around the city.', 'Rides', 10.312, 123.882, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-citycab', 'CityCab', 'Reliable city transportation.', 'Rides', 10.322, 123.89, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-quickride', 'QuickRide', 'Fast rides whenever you need them.', 'Rides', 10.32, 123.9, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-metro-transport', 'Metro Transport', 'Affordable transportation around Cebu.', 'Rides', 10.318, 123.878, '', NULL, '2026-08-25T15:06:42.257Z'),
  ('default-mcdonalds', 'McDonald''s', 'Burgers, fries, chicken, and more.', 'Food', 10.3157, 123.8854, '', NULL, '2026-08-25T15:06:42.256Z')
ON CONFLICT (id) DO NOTHING;
