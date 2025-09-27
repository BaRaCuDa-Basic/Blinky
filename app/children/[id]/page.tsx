"use client";
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import RequireAuth from '../../../components/RequireAuth';

type Child = { id: string; name: string; avatar: string | null };
type Session = { id: string; started_at: string; duration_minutes: number | null; goal: string | null };
type RewardRow = { id: string; earned_at: string; rewards_catalog?: { name?: string | null } };

export default function ChildDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [child, setChild] = useState<Child | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [rewards, setRewards] = useState<RewardRow[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setStatus('Chargement…');
      const { data: c, error: ce } = await supabase.from('children').select('id,name,avatar').eq('id', id).single();
      if (ce) { setStatus('Erreur enfant: ' + ce.message); return; }
      setChild(c as any);
      const { data: ss } = await supabase
        .from('sessions')
        .select('id,started_at,duration_minutes,goal')
        .eq('child_id', id)
        .order('started_at', { ascending: false })
        .limit(20);
      setSessions((ss as any) || []);
      const { data: rr } = await supabase
        .from('child_rewards')
        .select('id,earned_at,rewards_catalog(name)')
        .eq('child_id', id)
        .order('earned_at', { ascending: false })
        .limit(20);
      setRewards((rr as any) || []);
      setStatus(null);
    })();
  }, [id]);

  return (
    <main className="min-h-screen p-6 max-w-2xl mx-auto">
      <RequireAuth />
      <h1 className="text-2xl font-bold mb-4">Détail de l'enfant</h1>
      {child && (
        <div className="bg-white shadow rounded p-4 flex items-center gap-4 mb-6">
          {child.avatar ? (
            <img className="w-16 h-16 rounded-full" src={child.avatar} alt={`Avatar de ${child.name}`} />
          ) : (
            <div className="w-16 h-16 rounded-full bg-slate-200" aria-hidden="true" />
          )}
          <div>
            <div className="text-lg font-medium">{child.name}</div>
            <a className="text-sky-700 text-sm" href={`/session?child=${child.id}`}>Démarrer une séance</a>
          </div>
        </div>
      )}
      <div aria-live="polite" className="sr-only">{status}</div>
      <div className="grid md:grid-cols-2 gap-6">
        <section>
          <h2 className="font-semibold mb-2">Séances récentes</h2>
          <ul className="space-y-2">
            {sessions.map(s => (
              <li key={s.id} className="bg-white shadow rounded p-3">
                <div className="text-sm text-slate-600">{new Date(s.started_at).toLocaleString()}</div>
                <div>{s.duration_minutes ?? 0} min • {s.goal || '—'}</div>
              </li>
            ))}
            {sessions.length === 0 && <li className="text-slate-600 text-sm">Aucune séance encore.</li>}
          </ul>
        </section>
        <section>
          <h2 className="font-semibold mb-2">Récompenses</h2>
          <ul className="space-y-2">
            {rewards.map(r => (
              <li key={r.id} className="bg-white shadow rounded p-3">
                <div className="text-sm text-slate-600">{new Date(r.earned_at).toLocaleString()}</div>
                <div>{r.rewards_catalog?.name || 'Récompense'}</div>
              </li>
            ))}
            {rewards.length === 0 && <li className="text-slate-600 text-sm">Pas encore de récompenses.</li>}
          </ul>
        </section>
      </div>
    </main>
  );
}

