import ProfessorCalendar from "@/components/Calendar/ProfessorCalendar";
import { getSingleProfessorProfile } from "@/lib/professor";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function DashboardPage() {
  const profile = await getSingleProfessorProfile();
  const supabase = createAdminClient();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("professor_id", profile.id)
    .order("date")
    .order("start_time");

  const now = new Date();
  const bookingList = bookings ?? [];
  const confirmedCount = bookingList.filter(
    (booking) => booking.status !== "cancelled",
  ).length;
  const cancelledCount = bookingList.filter(
    (booking) => booking.status === "cancelled",
  ).length;
  const upcomingCount = bookingList.filter((booking) => {
    const start = new Date(`${booking.date}T${booking.start_time}`);
    return booking.status !== "cancelled" && start >= now;
  }).length;

  return (
    <section className="panel-page">
      <div className="panel-heading"><p className="panel-kicker"><span /> TU ESPACIO / 01</p><div className="panel-title-row"><div><h1>Tu agenda<span>.</span></h1><p>Las clases, a tu ritmo. Consulta tus próximas reservas de un vistazo.</p></div><span className="panel-heading-mark">PC / CLASES</span></div></div>
      <div className="panel-stats"><div><span>PRÓXIMAS CLASES</span><strong>{upcomingCount.toString().padStart(2,"0")}</strong><small>Por venir ↗</small></div><div><span>RESERVAS ACTIVAS</span><strong>{confirmedCount.toString().padStart(2,"0")}</strong><small>En total</small></div><div><span>CANCELADAS</span><strong>{cancelledCount.toString().padStart(2,"0")}</strong><small>Historial</small></div></div>
      <div className="panel-section-heading"><div><p className="panel-kicker">CALENDARIO / CLASES</p><h2>Tu semana<span>.</span></h2></div><p>Pulsa una clase para ver sus detalles.</p></div>
      <ProfessorCalendar professorId={profile.id} initialBookings={bookingList} />
    </section>
  );
}
