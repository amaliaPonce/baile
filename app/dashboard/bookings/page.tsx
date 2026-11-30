import BookingsTable from "@/components/BookingsTable";
import { getSingleProfessorProfile } from "@/lib/professor";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function BookingsPage() {
  const profile = await getSingleProfessorProfile();
  const supabase = createAdminClient();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("professor_id", profile.id)
    .order("date", { ascending: true })
    .order("start_time", { ascending: true });

  return (
    <section className="space-y-6">
      <div className="panel-heading"><p className="panel-kicker"><span /> TUS CLASES / 03</p><div className="panel-title-row"><div><h1>Reservas<span>.</span></h1><p>Consulta los datos y el estado de cada reserva.</p></div><span className="panel-heading-mark">PC / CLASES</span></div></div>

      <BookingsTable professorId={profile.id} initialBookings={bookings ?? []} />
    </section>
  );
}
