import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Radio } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { currentPeriodNumber, schoolSeconds, schoolTime } from "@/lib/attendance-time";
import { schoolDayIndex, TIMETABLE_DAYS, TIMETABLE_PERIODS } from "@/components/class-timetable";

/** Teacher's classes for the current day and period; re-evaluates every 30s so it switches when the bell changes. */
export function TeacherNow({ userId }: { userId: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  const day = schoolDayIndex(schoolTime(now).date);
  const period = currentPeriodNumber(schoolSeconds(now));
  const { data } = useQuery({
    queryKey: ["teacher-today", userId, day],
    enabled: day !== null,
    queryFn: async () => {
      const { data, error } = await supabase.from("class_timetable")
        .select("period,subject,class_id,classes(name)").eq("teacher_id", userId).eq("day", day!).order("period");
      if (error) throw error;
      return data;
    },
  });
  const active = data?.filter((r) => r.period === period) ?? [];
  return (
    <section className="mb-6 rounded-2xl border bg-card p-4 shadow-card">
      <h2 className="mb-3 flex items-center gap-2 font-semibold"><Radio className="size-5 text-primary" />کلاس فعال من</h2>
      {day === null ? <p className="text-sm text-muted-foreground">امروز کلاسی برگزار نمی‌شود.</p>
        : period === null ? <p className="text-sm text-muted-foreground">الان زنگ کلاس نیست.</p>
        : active.length === 0 ? <p className="text-sm text-muted-foreground">در {TIMETABLE_PERIODS[period - 1]?.name} کلاسی برای شما ثبت نشده است.</p>
        : <div className="flex flex-wrap gap-2">{active.map((r) => (
            <Link key={r.class_id} to="/classes/$classId" params={{ classId: r.class_id }} className="rounded-xl bg-primary px-4 py-3 text-primary-foreground">
              <p className="font-semibold">{r.classes?.name}</p><p className="text-xs opacity-80">{r.subject} · {TIMETABLE_PERIODS[period - 1]?.name}</p>
            </Link>))}</div>}
      {day !== null && !!data?.length && (
        <p className="mt-3 text-xs text-muted-foreground">برنامه {TIMETABLE_DAYS[day]}: {data.map((r) => `${TIMETABLE_PERIODS[r.period - 1]?.name} ${r.classes?.name}`).join("، ")}</p>
      )}
    </section>
  );
}
