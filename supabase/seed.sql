-- ============================================================
-- QR-SaaS — Seed data (données de démonstration)
-- À exécuter APRÈS schema.sql dans l'éditeur SQL de Supabase
-- ============================================================
--
-- Hiérarchie :
--   auth.users → (trigger) → public_profile → organizations → businesses → categories / products
--
-- Identifiants du compte demo :
--   Email : demo@trattoria.com
--   Mot de passe : Demo1234!
-- ============================================================

DO $$
DECLARE
  v_user_id      uuid := 'a1111111-1111-4111-a111-111111111111';
  v_org_id       uuid := 'b0000000-0000-4000-a000-000000000001';
  v_biz_id       uuid := 'b2222222-2222-4222-a222-222222222222';
  v_cat_entrees   uuid := 'c3333333-3333-4333-a333-333333333001';
  v_cat_cocktails uuid := 'c3333333-3333-4333-a333-333333333002';
  v_cat_plats     uuid := 'c3333333-3333-4333-a333-333333333003';
  v_cat_desserts  uuid := 'c3333333-3333-4333-a333-333333333004';
BEGIN

  -- ══════════════════════════════════════════════════════════
  -- 1. Utilisateur demo dans auth.users
  --    Le trigger trg_sync_public_profile_on_user_insert crée
  --    automatiquement l'entrée dans public_profile.
  -- ══════════════════════════════════════════════════════════

  INSERT INTO auth.users (
    id, instance_id, aud, role, email,
    encrypted_password, email_confirmed_at,
    created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data
  ) VALUES (
    v_user_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated',
    'demo@trattoria.com',
    crypt('Demo1234!', gen_salt('bf')),
    now(), now(), now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Chef Demo"}'
  );

  -- ══════════════════════════════════════════════════════════
  -- 2. Organisation
  -- ══════════════════════════════════════════════════════════

  INSERT INTO public.organizations (id, owner_id, name, time_zone)
  VALUES (v_org_id, v_user_id, 'La Trattoria dei Sapori', 'Indian/Reunion');

  -- ══════════════════════════════════════════════════════════
  -- 3. Business (restaurant)
  -- ══════════════════════════════════════════════════════════

  INSERT INTO public.businesses (
    id, organization_id, type, name, slug, logo,
    phone, whatsapp_number, address, hours_summary,
    is_open, response_time_minutes,
    theme_accent_color, theme_accent_color_hover
  ) VALUES (
    v_biz_id, v_org_id, 'restaurant',
    'La Trattoria dei Sapori',
    'la-trattoria-dei-sapori',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200',
    '+262692828074', '262692828074',
    '12 Rue du Colisée, 75008 Paris',
    'Mar-Sam 12h-14h30, 19h-22h30 · Dim 12h-15h',
    true, 5,
    '#a16207', '#854d0e'
  );

  -- ══════════════════════════════════════════════════════════
  -- 4. Horaires hebdomadaires
  -- ══════════════════════════════════════════════════════════

  INSERT INTO public.business_schedules (business_id, day_of_week, hours, sort_order) VALUES
    (v_biz_id, 'Lundi',    null,                           0),
    (v_biz_id, 'Mardi',    '12h–14h30 · 19h–22h30',       1),
    (v_biz_id, 'Mercredi', '12h–14h30 · 19h–22h30',       2),
    (v_biz_id, 'Jeudi',    '12h–14h30 · 19h–22h30',       3),
    (v_biz_id, 'Vendredi', '12h–14h30 · 19h–22h30',       4),
    (v_biz_id, 'Samedi',   '12h–14h30 · 19h–22h30',       5),
    (v_biz_id, 'Dimanche', '12h–15h',                      6);

  -- ══════════════════════════════════════════════════════════
  -- 5. Catégories
  -- ══════════════════════════════════════════════════════════

  INSERT INTO public.categories (id, business_id, label, image, sort_order) VALUES
    (v_cat_entrees,   v_biz_id, 'Entrées',        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200',  1),
    (v_cat_cocktails, v_biz_id, 'Cocktails',      'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=200', 2),
    (v_cat_plats,     v_biz_id, 'Pâtes & plats',  'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=200', 3),
    (v_cat_desserts,  v_biz_id, 'Desserts',       'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200', 4);

  -- ══════════════════════════════════════════════════════════
  -- 6. Produits — Entrées
  -- ══════════════════════════════════════════════════════════

  INSERT INTO public.products (
    business_id, category_id, name, description, price,
    is_unavailable, is_featured, is_promoted, is_popular,
    promotion_price, images, ingredients, allergens, sort_order
  ) VALUES
  (
    v_biz_id, v_cat_entrees,
    'Burrata et tomates confites',
    'Burrata crémeuse, tomates confites, basilic frais, huile d''olive',
    14, false, true, false, true, null,
    ARRAY['https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=800',
          'https://images.unsplash.com/photo-1560180474-e8563fd75bab?w=800'],
    ARRAY['Burrata','Tomates confites','Basilic','Huile d''olive','Fleur de sel'],
    ARRAY['Lait'],
    1
  ),
  (
    v_biz_id, v_cat_entrees,
    'Carpaccio de bœuf à la roquette',
    'Tranches de bœuf, roquette, parmesan, copeaux de truffe',
    16, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=800'],
    ARRAY['Bœuf','Roquette','Parmesan','Truffe','Citron','Huile d''olive'],
    ARRAY['Lait','Poisson'],
    2
  ),
  (
    v_biz_id, v_cat_entrees,
    'Bruschetta pomodoro',
    'Pain grillé, tomates fraîches, ail, basilic, huile d''olive',
    9, false, false, true, false, 6,
    ARRAY['https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800'],
    ARRAY['Pain de campagne','Tomates','Ail','Basilic','Huile d''olive'],
    '{}',
    3
  ),
  (
    v_biz_id, v_cat_entrees,
    'Vitello tonnato',
    'Veau poché, sauce thon et câpres, citron',
    15, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=800'],
    ARRAY['Veau','Thon','Câpres','Mayonnaise maison','Citron','Anchois'],
    '{}',
    4
  );

  -- ══════════════════════════════════════════════════════════
  -- 6. Produits — Pâtes & plats
  -- ══════════════════════════════════════════════════════════

  INSERT INTO public.products (
    business_id, category_id, name, description, price,
    is_unavailable, is_featured, is_promoted, is_popular,
    promotion_price, images, ingredients, allergens, sort_order
  ) VALUES
  (
    v_biz_id, v_cat_plats,
    'Spaghetti alla carbonara',
    'Guanciale, pecorino, jaune d''œuf, poivre noir',
    18, false, true, false, true, null,
    ARRAY['https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800',
          'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800'],
    ARRAY['Spaghetti','Guanciale','Pecorino romano','Œufs','Poivre noir'],
    ARRAY['Gluten','Lait','Œuf'],
    1
  ),
  (
    v_biz_id, v_cat_plats,
    'Tagliatelles au ragù de bœuf',
    'Ragù maison longuement mijoté, parmesan',
    19, false, false, true, false, 14,
    ARRAY['https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800'],
    ARRAY['Tagliatelles fraîches','Bœuf','Tomates','Carottes','Céleri','Parmesan','Vin rouge'],
    '{}',
    2
  ),
  (
    v_biz_id, v_cat_plats,
    'Risotto aux cèpes',
    'Risotto crémeux, cèpes frais, parmesan, persil',
    22, false, true, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800'],
    ARRAY['Riz arborio','Cèpes','Parmesan','Beurre','Bouillon','Persil','Vin blanc'],
    '{}',
    3
  ),
  (
    v_biz_id, v_cat_plats,
    'Penne all''arrabbiata',
    'Sauce tomate pimentée, ail, basilic',
    15, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800'],
    ARRAY['Penne','Tomates','Piment','Ail','Basilic','Huile d''olive'],
    '{}',
    4
  ),
  (
    v_biz_id, v_cat_plats,
    'Osso buco milanese',
    'Tranche de jarret de veau braisé, gremolata, polenta',
    26, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800'],
    ARRAY['Jarret de veau','Vin blanc','Bouillon','Carottes','Oignons','Gremolata','Polenta'],
    '{}',
    5
  ),
  (
    v_biz_id, v_cat_plats,
    'Saltimbocca alla romana',
    'Escalope de veau, jambon de Parme, sauge, sauce au marsala',
    24, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800'],
    ARRAY['Veau','Jambon de Parme','Sauge','Marsala','Beurre'],
    '{}',
    6
  );

  -- ══════════════════════════════════════════════════════════
  -- 6. Produits — Desserts
  -- ══════════════════════════════════════════════════════════

  INSERT INTO public.products (
    business_id, category_id, name, description, price,
    is_unavailable, is_featured, is_promoted, is_popular,
    promotion_price, images, ingredients, allergens, sort_order
  ) VALUES
  (
    v_biz_id, v_cat_desserts,
    'Tiramisu maison',
    'Mascarpone, café, biscuits savoiardi, cacao',
    9, false, true, false, true, null,
    ARRAY['https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800'],
    ARRAY['Mascarpone','Œufs','Café','Savoiardi','Cacao','Marsala'],
    '{}',
    1
  ),
  (
    v_biz_id, v_cat_desserts,
    'Panna cotta aux fruits rouges',
    'Crème vanillée, coulis de fruits rouges',
    8, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1559847844-5315695dadae?w=800'],
    ARRAY['Crème','Sucre','Vanille','Gélatine','Framboises','Myrtilles'],
    '{}',
    2
  ),
  (
    v_biz_id, v_cat_desserts,
    'Cannoli siciliens',
    'Deux cannoli fourrés à la ricotta, éclats de pistache',
    10, false, false, true, false, 7,
    ARRAY['https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800'],
    ARRAY['Ricotta','Sucre','Pâte à cannoli','Pistaches','Chocolat'],
    '{}',
    3
  ),
  (
    v_biz_id, v_cat_desserts,
    'Affogato al caffè',
    'Boule de glace vanille noyée dans un espresso',
    7, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=800'],
    ARRAY['Glace vanille','Espresso','Amaretti (optionnel)'],
    '{}',
    4
  );

  -- ══════════════════════════════════════════════════════════
  -- 6. Produits — Cocktails
  -- ══════════════════════════════════════════════════════════

  INSERT INTO public.products (
    business_id, category_id, name, description, price,
    is_unavailable, is_featured, is_promoted, is_popular,
    promotion_price, images, ingredients, allergens, sort_order
  ) VALUES
  (
    v_biz_id, v_cat_cocktails,
    'Spritz Aperol',
    'Aperol, prosecco, soda, orange',
    10, false, true, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800'],
    ARRAY['Aperol','Prosecco','Soda','Orange'],
    '{}',
    1
  ),
  (
    v_biz_id, v_cat_cocktails,
    'Negroni',
    'Gin, Campari, vermouth rouge, zeste d''orange',
    12, false, false, true, false, 9,
    ARRAY['https://images.unsplash.com/photo-1575023782549-62ca0d244b39?w=800'],
    ARRAY['Gin','Campari','Vermouth rouge','Orange'],
    '{}',
    2
  ),
  (
    v_biz_id, v_cat_cocktails,
    'Bellini',
    'Purée de pêche, prosecco',
    11, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800'],
    ARRAY['Pêche','Prosecco','Sucre'],
    '{}',
    3
  ),
  (
    v_biz_id, v_cat_cocktails,
    'Americano',
    'Campari, vermouth rouge, soda',
    9, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1536935338788-846bb9981813?w=800'],
    ARRAY['Campari','Vermouth rouge','Soda','Citron'],
    '{}',
    4
  ),
  (
    v_biz_id, v_cat_cocktails,
    'Limoncello spritz',
    'Limoncello, prosecco, menthe fraîche',
    10, false, false, false, false, null,
    ARRAY['https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800'],
    ARRAY['Limoncello','Prosecco','Menthe','Glace'],
    '{}',
    5
  );

END $$;
