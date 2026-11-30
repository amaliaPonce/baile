"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
const links = [{href:"/dashboard", label:"Agenda", number:"01"}, {href:"/dashboard/availability", label:"Horarios", number:"02"}, {href:"/dashboard/bookings", label:"Reservas", number:"03"}];
export default function Navbar({name, publicSlug}:{name:string; publicSlug:string}) {
 const path=usePathname(), router=useRouter();
 function logout(){ document.cookie="professor_access=; Max-Age=0; path=/"; router.push("/profesor"); router.refresh(); }
 return <header className="panel-header"><div className="panel-header-top"><Link className="panel-brand" href="/dashboard">PC<span>.</span></Link><div className="panel-identity"><span>ÁREA PRIVADA / PROFESOR</span><strong>{name}</strong></div><div className="panel-actions"><Link href={`/book/${publicSlug}`}>Ver reservas ↗</Link><button onClick={logout}>Salir ↗</button></div></div><nav className="panel-nav" aria-label="Navegación del panel">{links.map(l=><Link key={l.href} href={l.href} aria-current={path===l.href?"page":undefined}><span>{l.number}</span>{l.label}</Link>)}</nav></header>;
}
