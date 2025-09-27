"use client";
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import Timer from '../../components/Timer';
import RequireAuth from '../../components/RequireAuth';

type Child = { id: string; name: string };

export default function SessionPage(){
  const params = useSearchParams();
  const selectedChild = params.get('child');
  const [children, setChildren] = useState<Child[]>([]);
  const [childId, setChildId] = useState<string | null>(selectedChild);
  const [goal, setGoal] = useState('Objectif simple');
  const [minutes, setMinutes] = useState(10);
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [rewardShown, setRewardShown] = useState(false);

  useEffect(()=>{
    (async()=>{
      const { data, error } = await supabase.from('children').select('id,name').order('created_at');
      if (!error && data) setChildren(data as any);
    })();
  },[]);

  const child = useMemo(()=>children.find(c=>c.id===childId)||null,[children,childId]);

  async function start(){
    if (!childId){ setStatus('Choisissez un enfant'); return; }
    setStarted(true);
    setStatus('SÃ©ance dÃ©marrÃ©e');
  }
  async function complete(){
    if (!childId) return;
    // Save session
    const { error: sErr } = await supabase.from('sessions').insert({ child_id: childId, duration_minutes: minutes, goal, completed: true, completed_at: new Date().toISOString() });
    if (sErr){ setStatus('Erreur enregistrement sÃ©ance: '+sErr.message); return; }
    // Ensure a default reward exists
    const { data: rc } = await supabase.from('rewards_catalog').select('id').limit(1);
    const rewardId = (rc && rc[0]?.id) || null;
    if (rewardId){ await supabase.from('child_rewards').insert({ child_id: childId, reward_id: rewardId }); }
    setStatus('Bravo! RÃ©compense accordÃ©e.');
    setRewardShown(true);
    setStarted(false);
  }

  return (
    <main className="min-h-screen p-6 max-w-xl mx-auto">
      <RequireAuth />
      <h1 className="text-2xl font-bold mb-4">SÃ©ance</h1>
      <div className="bg-white shadow rounded p-4">
        <label htmlFor="child" className="block text-sm mb-2">Enfant</label>
        <select id="child" className="border rounded px-3 py-2 mb-3 w-full" value={childId ?? ''} onChange={(e)=>setChildId(e.target.value)} aria-required>
          <option value="">â€” Choisir â€”</option>
          {children.map(c=> <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label htmlFor="goal" className="block text-sm mb-2">Objectif</label>
        <input id="goal" className="border rounded px-3 py-2 mb-3 w-full" value={goal} onChange={(e)=>setGoal(e.target.value)} />
        <label htmlFor="duration" className="block text-sm mb-2">DurÃ©e (min)</label>
        <input id="duration" type="range" min={10} max={15} value={minutes} onChange={(e)=>setMinutes(parseInt(e.target.value))} className="w-full" aria-valuemin={10} aria-valuemax={15} aria-valuenow={minutes} />
        <div className="text-sm text-slate-600">{minutes} minutes</div>

        {!started && <button onClick={start} className="mt-4 bg-sky-600 text-white rounded px-4 py-2">DÃ©marrer</button>}
        {started && (
          <div className="mt-4">
            <Timer minutes={minutes} onDone={complete} />
            <button onClick={complete} className="mt-4 bg-emerald-600 text-white rounded px-4 py-2">Terminer maintenant</button>
          </div>
        )}
        <div aria-live="polite" className="sr-only">{status}</div>
        {status && <p className="mt-4 text-sm text-slate-600">{status}</p>}
      </div>
      {rewardShown && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-sm w-full">
            <div className="text-6xl mb-4">🌟</div>
            <h2 className="text-xl font-bold mb-2">Bravo !</h2>
            <p className="text-slate-600 mb-6">Tu as gagné une récompense.</p>
            <button className="bg-sky-600 text-white rounded px-4 py-2" onClick={() => setRewardShown(false)}>OK</button>
          </div>
        </div>
      )}
    </main>
  );
}

