ALTER TABLE public.bookings
  ADD COLUMN duration_hours integer;

ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_driver_duration_check
  CHECK (
    (service = 'Hire a Driver' AND duration_hours IS NOT NULL AND duration_hours >= 2)
    OR (service <> 'Hire a Driver' AND duration_hours IS NULL)
  );

CREATE OR REPLACE FUNCTION public.submit_booking(p_booking jsonb)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  ref text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  photo text := nullif(p_booking->>'item_photo', '');
  hours_text text := nullif(p_booking->>'duration_hours', '');
  hours_value integer := null;
BEGIN
  IF coalesce(p_booking->>'service','') NOT IN ('Staff booking','Event hiring','Private charter','Delivery','Hire a Driver')
    OR length(trim(coalesce(p_booking->>'full_name',''))) NOT BETWEEN 2 AND 120
    OR length(coalesce(p_booking->>'email','')) NOT BETWEEN 3 AND 200
    OR coalesce(p_booking->>'email','') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    OR length(coalesce(p_booking->>'phone','')) NOT BETWEEN 7 AND 20
    OR length(trim(coalesce(p_booking->>'origin',''))) NOT BETWEEN 2 AND 60
    OR length(trim(coalesce(p_booking->>'destination',''))) NOT BETWEEN 2 AND 60
    OR coalesce(p_booking->>'travel_date','') !~ '^\d{4}-\d{2}-\d{2}$'
    OR coalesce((p_booking->>'passengers')::integer,0) NOT BETWEEN 1 AND 60
    OR length(coalesce(p_booking->>'notes','')) NOT BETWEEN 1 AND 500
  THEN
    RAISE EXCEPTION 'Please check your booking details.';
  END IF;

  IF p_booking->>'service' = 'Hire a Driver' THEN
    IF hours_text IS NULL OR hours_text !~ '^[0-9]+$' OR length(hours_text) > 10 THEN
      RAISE EXCEPTION 'Hire a Driver bookings require a whole number of hours, with a minimum of 2.';
    END IF;
    IF hours_text::numeric < 2 OR hours_text::numeric > 2147483647 THEN
      RAISE EXCEPTION 'Hire a Driver bookings require a whole number of hours, with a minimum of 2.';
    END IF;
    hours_value := hours_text::integer;
  ELSIF hours_text IS NOT NULL THEN
    RAISE EXCEPTION 'Duration hours are only used for Hire a Driver bookings.';
  END IF;

  IF p_booking->>'service' = 'Delivery' AND photo IS NULL THEN
    RAISE EXCEPTION 'Add a photo of the item.';
  END IF;

  IF photo IS NOT NULL AND (photo !~ '^[a-f0-9-]{36}\.(jpeg|png|webp)$' OR NOT EXISTS (
    SELECT 1 FROM storage.objects WHERE bucket_id = 'delivery-photos' AND name = photo
  )) THEN
    RAISE EXCEPTION 'Please upload the item photo again.';
  END IF;

  INSERT INTO public.bookings(reference, service, full_name, email, phone, origin, destination, travel_date, passengers, notes, item_photo, duration_hours)
  VALUES(ref, p_booking->>'service', trim(p_booking->>'full_name'), p_booking->>'email', p_booking->>'phone', p_booking->>'origin', p_booking->>'destination', (p_booking->>'travel_date')::date, (p_booking->>'passengers')::integer, p_booking->>'notes', photo, hours_value);
  RETURN ref;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_booking(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_booking(jsonb) TO anon, authenticated;