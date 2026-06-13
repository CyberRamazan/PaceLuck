-- Enums
CREATE TYPE subscription_status AS ENUM ('free', 'premium');
CREATE TYPE activity_type AS ENUM ('run', 'ride', 'swim');
CREATE TYPE case_type AS ENUM ('base', 'premium');
CREATE TYPE prize_type AS ENUM ('digital_code', 'physical', 'slot');
CREATE TYPE rarity AS ENUM ('consumer', 'rare', 'covert');
CREATE TYPE inventory_status AS ENUM ('in_inventory', 'claimed', 'sold');

-- Users (extends auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  strava_id BIGINT UNIQUE,
  sport_coins INTEGER NOT NULL DEFAULT 0 CHECK (sport_coins >= 0),
  subscription_status subscription_status NOT NULL DEFAULT 'free',
  strava_access_token TEXT,
  strava_refresh_token TEXT,
  strava_token_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Activities
CREATE TABLE public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  strava_activity_id BIGINT NOT NULL UNIQUE,
  type activity_type NOT NULL,
  distance_meters NUMERIC(12, 2) NOT NULL DEFAULT 0,
  activity_date TIMESTAMPTZ NOT NULL,
  coins_earned INTEGER NOT NULL DEFAULT 0 CHECK (coins_earned >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activities_user_id ON public.activities(user_id);

-- Cases
CREATE TABLE public.cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  price_coins INTEGER NOT NULL CHECK (price_coins > 0),
  type case_type NOT NULL DEFAULT 'base',
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Case items
CREATE TABLE public.case_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  prize_type prize_type NOT NULL,
  drop_chance NUMERIC(5, 2) NOT NULL CHECK (drop_chance > 0 AND drop_chance <= 100),
  rarity rarity NOT NULL DEFAULT 'consumer',
  image_url TEXT,
  sell_price INTEGER NOT NULL DEFAULT 0 CHECK (sell_price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_case_items_case_id ON public.case_items(case_id);

-- User inventory
CREATE TABLE public.user_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.case_items(id) ON DELETE RESTRICT,
  status inventory_status NOT NULL DEFAULT 'in_inventory',
  dropped_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_inventory_user_id ON public.user_inventory(user_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RPC: credit activity (idempotent)
CREATE OR REPLACE FUNCTION public.credit_activity(
  p_user_id UUID,
  p_strava_activity_id BIGINT,
  p_type activity_type,
  p_distance_meters NUMERIC,
  p_activity_date TIMESTAMPTZ,
  p_coins_earned INTEGER
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inserted_id UUID;
BEGIN
  IF p_coins_earned < 0 THEN
    RAISE EXCEPTION 'Invalid coins amount';
  END IF;

  INSERT INTO public.activities (
    user_id, strava_activity_id, type, distance_meters, activity_date, coins_earned
  )
  VALUES (
    p_user_id, p_strava_activity_id, p_type, p_distance_meters, p_activity_date, p_coins_earned
  )
  ON CONFLICT (strava_activity_id) DO NOTHING
  RETURNING id INTO v_inserted_id;

  IF v_inserted_id IS NULL THEN
    RETURN json_build_object('status', 'duplicate');
  END IF;

  UPDATE public.users
  SET sport_coins = sport_coins + p_coins_earned
  WHERE id = p_user_id;

  RETURN json_build_object(
    'status', 'credited',
    'coins', p_coins_earned,
    'activityId', v_inserted_id
  );
END;
$$;

-- RPC: open case (atomic balance deduction + weighted roll)
CREATE OR REPLACE FUNCTION public.open_case(
  p_user_id UUID,
  p_case_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_case RECORD;
  v_user RECORD;
  v_total_chance NUMERIC;
  v_roll NUMERIC;
  v_cumulative NUMERIC := 0;
  v_won_item RECORD;
  v_inventory_id UUID;
  v_new_balance INTEGER;
  v_found BOOLEAN := FALSE;
BEGIN
  IF auth.uid() IS NOT NULL AND p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_user FROM public.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  SELECT * INTO v_case FROM public.cases WHERE id = p_case_id AND is_active = true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Case not found';
  END IF;

  IF v_user.sport_coins < v_case.price_coins THEN
    RAISE EXCEPTION 'Insufficient coins';
  END IF;

  UPDATE public.users
  SET sport_coins = sport_coins - v_case.price_coins
  WHERE id = p_user_id
  RETURNING sport_coins INTO v_new_balance;

  SELECT COALESCE(SUM(drop_chance), 0) INTO v_total_chance
  FROM public.case_items WHERE case_id = p_case_id;

  IF v_total_chance <= 0 THEN
    RAISE EXCEPTION 'Case has no items';
  END IF;

  v_roll := random() * v_total_chance;

  FOR v_won_item IN
    SELECT * FROM public.case_items WHERE case_id = p_case_id ORDER BY id
  LOOP
    v_cumulative := v_cumulative + v_won_item.drop_chance;
    IF v_roll <= v_cumulative THEN
      v_found := TRUE;
      EXIT;
    END IF;
  END LOOP;

  IF NOT v_found THEN
    SELECT * INTO v_won_item
    FROM public.case_items WHERE case_id = p_case_id ORDER BY id DESC LIMIT 1;
  END IF;

  INSERT INTO public.user_inventory (user_id, item_id, status)
  VALUES (p_user_id, v_won_item.id, 'in_inventory')
  RETURNING id INTO v_inventory_id;

  RETURN json_build_object(
    'inventoryId', v_inventory_id,
    'item', json_build_object(
      'id', v_won_item.id,
      'name', v_won_item.name,
      'rarity', v_won_item.rarity,
      'prizeType', v_won_item.prize_type,
      'imageUrl', v_won_item.image_url,
      'sellPrice', v_won_item.sell_price
    ),
    'newBalance', v_new_balance
  );
END;
$$;

-- RPC: sell inventory item
CREATE OR REPLACE FUNCTION public.sell_inventory_item(
  p_user_id UUID,
  p_inventory_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv RECORD;
  v_new_balance INTEGER;
BEGIN
  IF auth.uid() IS NOT NULL AND p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT ui.id, ui.status, ci.sell_price
  INTO v_inv
  FROM public.user_inventory ui
  JOIN public.case_items ci ON ci.id = ui.item_id
  WHERE ui.id = p_inventory_id AND ui.user_id = p_user_id
  FOR UPDATE OF ui;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inventory item not found';
  END IF;

  IF v_inv.status != 'in_inventory' THEN
    RAISE EXCEPTION 'Item cannot be sold';
  END IF;

  UPDATE public.user_inventory SET status = 'sold' WHERE id = p_inventory_id;

  UPDATE public.users
  SET sport_coins = sport_coins + v_inv.sell_price
  WHERE id = p_user_id
  RETURNING sport_coins INTO v_new_balance;

  RETURN json_build_object(
    'newBalance', v_new_balance,
    'sellPrice', v_inv.sell_price
  );
END;
$$;

-- RPC: claim inventory item
CREATE OR REPLACE FUNCTION public.claim_inventory_item(
  p_user_id UUID,
  p_inventory_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status inventory_status;
BEGIN
  IF auth.uid() IS NOT NULL AND p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT status INTO v_status
  FROM public.user_inventory
  WHERE id = p_inventory_id AND user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inventory item not found';
  END IF;

  IF v_status != 'in_inventory' THEN
    RAISE EXCEPTION 'Item cannot be claimed';
  END IF;

  UPDATE public.user_inventory SET status = 'claimed' WHERE id = p_inventory_id;

  RETURN json_build_object('success', true);
END;
$$;

-- RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_inventory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can view own activities"
  ON public.activities FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view active cases"
  ON public.cases FOR SELECT
  USING (is_active = true);

CREATE POLICY "Anyone can view case items"
  ON public.case_items FOR SELECT
  USING (true);

CREATE POLICY "Users can view own inventory"
  ON public.user_inventory FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own inventory"
  ON public.user_inventory FOR UPDATE
  USING (auth.uid() = user_id);

-- Grant RPC execute to authenticated users (functions validate user internally)
GRANT EXECUTE ON FUNCTION public.open_case(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sell_inventory_item(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_inventory_item(UUID, UUID) TO authenticated;

-- credit_activity only for service_role (webhook)
REVOKE ALL ON FUNCTION public.credit_activity(UUID, BIGINT, activity_type, NUMERIC, TIMESTAMPTZ, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.credit_activity(UUID, BIGINT, activity_type, NUMERIC, TIMESTAMPTZ, INTEGER) TO service_role;
