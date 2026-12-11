-- ============================================================================
-- HomeSync Demo Seed Data
-- Run this in the Supabase SQL Editor AFTER creating at least one user in
-- Authentication -> Users (replace the placeholder UUID below with that user's ID).
-- ============================================================================

DO $$
DECLARE
  v_user_id uuid;
  v_household_id uuid;
BEGIN
  -- Automatically pick the first registered auth user if available
  SELECT id INTO v_user_id FROM auth.users ORDER BY created_at ASC LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE NOTICE 'No auth.users found yet. Sign up once in the app, then re-run seed.sql.';
    RETURN;
  END IF;

  -- Create a demo household if none exists for this user
  INSERT INTO public.households (name, currency, locale, created_by)
  VALUES ('Maple Street Home', 'USD', 'en-US', v_user_id)
  RETURNING id INTO v_household_id;

  INSERT INTO public.household_members (household_id, user_id, role)
  VALUES (v_household_id, v_user_id, 'admin')
  ON CONFLICT DO NOTHING;

  -- Sample Tasks
  INSERT INTO public.tasks (household_id, title, is_completed, created_by)
  VALUES
    (v_household_id, 'Weekly grocery run', false, v_user_id),
    (v_household_id, 'Pay electricity & internet bills', false, v_user_id),
    (v_household_id, 'Schedule HVAC filter replacement', true, v_user_id);

  -- Sample Expenses (stored in integer cents for accuracy)
  INSERT INTO public.expenses (household_id, title, amount_cents, category, paid_by)
  VALUES
    (v_household_id, 'Supermarket Groceries', 14850, 'Groceries', v_user_id),
    (v_household_id, 'Fiber Internet', 6500, 'Utilities', v_user_id),
    (v_household_id, 'Household Supplies', 4225, 'Supplies', v_user_id);

  -- Sample Bills
  INSERT INTO public.bills (household_id, title, amount_cents, due_date, is_paid)
  VALUES
    (v_household_id, 'Monthly Rent', 185000, CURRENT_DATE + INTERVAL '5 days', false),
    (v_household_id, 'Electricity Utility', 11240, CURRENT_DATE + INTERVAL '10 days', false),
    (v_household_id, 'Water & Sewer', 4800, CURRENT_DATE - INTERVAL '2 days', true);
END $$;
