"use client";
import { useEffect, useRef, useState } from 'react';

export default function Timer({ minutes, onDone }:{ minutes:number; onDone: ()=>void }){
  const [remaining, setRemaining] = useState(minutes*60);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(()=>{
    ref.current = setInterval(()=>setRemaining((s)=>s-1), 1000);
    return ()=>{ if (ref.current) clearInterval(ref.current); };
  },[]);
  useEffect(()=>{ if (remaining<=0){ if (ref.current) clearInterval(ref.current); onDone(); }},[remaining,onDone]);
  const m = Math.max(0, Math.floor(remaining/60));
  const s = Math.max(0, remaining%60);
  return <div className="text-4xl font-mono mt-4">{m.toString().padStart(2,'0')}:{s.toString().padStart(2,'0')}</div>;
}
