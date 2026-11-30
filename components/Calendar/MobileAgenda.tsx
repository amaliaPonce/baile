"use client";
import { useState } from "react";
import { addDays, format, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";

type AgendaBooking = { id:string; date:string; start_time:string; end_time:string; student_name:string; student_dance_style:string|null; status:string };
export default function MobileAgenda<T extends AgendaBooking>({bookings,onSelect,initialDate}:{bookings:T[];onSelect:(booking:T)=>void;initialDate?:Date}) {
 const [selected,setSelected]=useState(()=>initialDate ?? new Date());
 const start=startOfWeek(selected,{weekStartsOn:1});
 const selectedKey=format(selected,"yyyy-MM-dd");
 const todayKey=format(new Date(),"yyyy-MM-dd");
 const dayBookings=bookings.filter(b=>b.date===selectedKey).sort((a,b)=>a.start_time.localeCompare(b.start_time));
 return <div className="mobile-agenda">
   <div className="mobile-agenda-top"><div><span className="mobile-agenda-label">TU AGENDA</span><h3>{format(selected,"MMMM yyyy",{locale:es})}</h3></div><button type="button" className="mobile-today" onClick={()=>setSelected(new Date())}>Hoy</button></div>
   <div className="mobile-week-nav"><button type="button" aria-label="Semana anterior" onClick={()=>setSelected(addDays(selected,-7))}>‹</button><div className="mobile-week">{Array.from({length:7},(_,i)=>{const day=addDays(start,i);const key=format(day,"yyyy-MM-dd");return <button key={key} type="button" aria-label={format(day,"EEEE d 'de' MMMM",{locale:es})} aria-pressed={key===selectedKey} onClick={()=>setSelected(day)}><span>{format(day,"EEEEE",{locale:es})}</span><strong>{format(day,"d")}</strong><i className={bookings.some(b=>b.date===key&&b.status!=="cancelled")?"has-booking":""}/></button>})}</div><button type="button" aria-label="Semana siguiente" onClick={()=>setSelected(addDays(selected,7))}>›</button></div>
   <div className="mobile-day-heading"><div><span>{selectedKey===todayKey?"HOY · ":""}{format(selected,"EEEE",{locale:es}).toUpperCase()}</span><strong>{format(selected,"d 'de' MMMM",{locale:es})}</strong></div><small>{dayBookings.length} {dayBookings.length===1?"clase":"clases"}</small></div>
   {dayBookings.length ? <div className="mobile-booking-list">{dayBookings.map(b=><button type="button" className="mobile-booking" key={b.id} onClick={()=>onSelect(b)}><div className="mobile-booking-time"><strong>{b.start_time.slice(0,5)}</strong><span>{b.end_time.slice(0,5)}</span></div><div className="mobile-booking-info"><strong>{b.student_name}</strong><span>{b.student_dance_style || "Clase particular"} <b>·</b> {b.status==="cancelled"?"Cancelada":"Confirmada"}</span></div><span className="mobile-booking-arrow" aria-hidden="true">↗</span></button>)}</div>:<div className="mobile-empty"><span>✳</span><strong>Sin clases este día</strong><p>Elige otra fecha para consultar tu agenda.</p></div>}
 </div>;
}
