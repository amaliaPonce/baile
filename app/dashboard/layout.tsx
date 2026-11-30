import Navbar from "@/components/Navbar";
import { getSingleProfessorProfile } from "@/lib/professor";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await getSingleProfessorProfile();

  return (
    <div className="panel min-h-screen">
      <Navbar name={profile.name ?? "Profesor"} publicSlug={profile.slug} />
      <main className="panel-main">
        {children}
      </main>
    </div>
  );
}
