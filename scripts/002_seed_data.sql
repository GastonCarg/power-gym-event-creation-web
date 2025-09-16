-- Insert sample admin user (this will be created when the first admin signs up)
-- For now, we'll create sample events and data

-- Insert sample events
INSERT INTO public.events (title, description, event_type, start_date, end_date, max_participants, price, is_active) VALUES
('Torneo de Taekwondo Principiantes', 'Torneo para cinturones blancos y amarillos. Incluye competencias de formas y combate.', 'taekwondo', '2024-02-15 10:00:00+00', '2024-02-15 18:00:00+00', 20, 25.00, true),
('Simulación de Tiro Táctico', 'Entrenamiento de simulación de disparos con equipos láser. Ideal para principiantes.', 'shooting_simulation', '2024-02-20 14:00:00+00', '2024-02-20 17:00:00+00', 15, 35.00, true),
('Clase de Defensa Personal', 'Aprende técnicas básicas de defensa personal en un ambiente seguro y controlado.', 'self_defense', '2024-02-25 16:00:00+00', '2024-02-25 18:00:00+00', 12, 20.00, true),
('Torneo de Taekwondo Avanzado', 'Competencia para cinturones rojos y negros. Combates de alto nivel.', 'taekwondo', '2024-03-01 09:00:00+00', '2024-03-01 19:00:00+00', 16, 40.00, true);
