ALTER TABLE public.reservations
  ADD COLUMN IF NOT EXISTS inicio_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS fin_at TIMESTAMPTZ;

ALTER TABLE public.reservations
  ADD CONSTRAINT ck_reservations_time_window
  CHECK (inicio_at < fin_at) NOT VALID;

CREATE OR REPLACE FUNCTION public.validate_reservation_time_window()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.inicio_at IS NULL OR NEW.fin_at IS NULL OR NEW.inicio_at >= NEW.fin_at THEN
    RAISE EXCEPTION 'Reservation must have a valid start and end time'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_reservation_time_window ON public.reservations;
CREATE TRIGGER validate_reservation_time_window
  BEFORE INSERT OR UPDATE OF inicio_at, fin_at
  ON public.reservations
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_reservation_time_window();

DO $$
DECLARE
  v_conflicting_reservations TEXT;
BEGIN
  SELECT format('Reservation IDs %s and %s overlap for employee %s.',
    first_reservation.id,
    second_reservation.id,
    first_reservation.employee_id
  )
  INTO v_conflicting_reservations
  FROM public.reservations AS first_reservation
  JOIN public.reservations AS second_reservation
    ON first_reservation.employee_id = second_reservation.employee_id
   AND first_reservation.id < second_reservation.id
  WHERE first_reservation.status NOT IN ('cancelled', 'no_show')
    AND second_reservation.status NOT IN ('cancelled', 'no_show')
    AND first_reservation.inicio_at IS NOT NULL
    AND first_reservation.fin_at IS NOT NULL
    AND second_reservation.inicio_at IS NOT NULL
    AND second_reservation.fin_at IS NOT NULL
    AND tstzrange(first_reservation.inicio_at, first_reservation.fin_at, '[)')
      && tstzrange(second_reservation.inicio_at, second_reservation.fin_at, '[)')
  LIMIT 1;

  IF v_conflicting_reservations IS NOT NULL THEN
    RAISE EXCEPTION 'Cannot enforce the reservation overlap constraint until existing overlaps are resolved.'
      USING ERRCODE = '23P01', DETAIL = v_conflicting_reservations;
  END IF;
END;
$$;

ALTER TABLE public.reservations
  DROP CONSTRAINT IF EXISTS reservations_employee_time_no_overlap;

ALTER TABLE public.reservations
  ADD CONSTRAINT reservations_employee_time_no_overlap
  EXCLUDE USING gist (
    employee_id WITH =,
    tstzrange(inicio_at, fin_at, '[)') WITH &&
  )
  WHERE (
    status NOT IN ('cancelled', 'no_show')
    AND inicio_at IS NOT NULL
    AND fin_at IS NOT NULL
  );
