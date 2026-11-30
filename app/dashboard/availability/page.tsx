import AvailabilityForm from "@/components/AvailabilityForm";
import { getSingleProfessorProfile } from "@/lib/professor";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function AvailabilityPage() {
  const profile = await getSingleProfessorProfile();
  const supabase = createAdminClient();

  const [{ data: slots }, { data: currentProfile }] = await Promise.all([
    supabase
      .from("availability_slots")
      .select("*")
      .eq("professor_id", profile.id)
      .order("day_of_week"),
    supabase
      .from("profiles")
      .select("session_duration_minutes")
      .eq("id", profile.id)
      .single(),
  ]);

  return (
    <section className="space-y-6">
      <div className="panel-heading"><p className="panel-kicker"><span /> TU DISPONIBILIDAD / 02</p><div className="panel-title-row"><div><h1>Horarios<span>.</span></h1><p>Elige los días, las horas y la duración de tus clases.</p></div><span className="panel-heading-mark">PC / CLASES</span></div></div>

      <AvailabilityForm
        initialSlots={slots ?? []}
        sessionDurationMinutes={currentProfile?.session_duration_minutes ?? 60}
      />
    </section>
  );
}
