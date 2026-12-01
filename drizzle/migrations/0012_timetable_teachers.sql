ALTER TABLE public.class_timetable ADD COLUMN IF NOT EXISTS teacher_id uuid;
CREATE INDEX IF NOT EXISTS class_timetable_teacher_idx ON public.class_timetable (teacher_id, day, period);
CREATE UNIQUE INDEX IF NOT EXISTS class_timetable_slot_uq ON public.class_timetable (class_id, day, period);
CREATE OR REPLACE FUNCTION public.timetable_assign_teacher()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.teacher_id IS NOT NULL THEN
    INSERT INTO public.teacher_classes (user_id, class_id)
    SELECT NEW.teacher_id, NEW.class_id
    WHERE NOT EXISTS (SELECT 1 FROM public.teacher_classes WHERE user_id = NEW.teacher_id AND class_id = NEW.class_id);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS timetable_assign_teacher ON public.class_timetable;
CREATE TRIGGER timetable_assign_teacher AFTER INSERT OR UPDATE OF teacher_id ON public.class_timetable
FOR EACH ROW EXECUTE FUNCTION public.timetable_assign_teacher();