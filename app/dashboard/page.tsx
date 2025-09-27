"use client";
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import RequireAuth from '../../components/RequireAuth';

type Child = { id: string; name: string; avatar: string | null };
type Session = { id: string; child_id: string; duration_minutes: number | null };
type ChildReward = { id: string; child_id: string };

export default function DashboardPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [rewards, setRewards] = useState<ChildReward[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setStatus('Chargement…');
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setStatus('Veuillez vous connecter.'); return; }
      await supabase.from('guardians').upsert({ id: user.id, email: user.email ?? null }).select().single();
      const [cRes, sRes, rRes] = await Promise.all([
        supabase.from('children').select('id,name,avatar').order('created_at'),
        supabase.from('sessions').select('id,child_id,duration_minutes'),
        supabase.from('child_rewards').select('id,child_id')
      ]);
      if (cRes.error) { setStatus('Erreur enfants: ' + cRes.error.message); return; }
      if (sRes.error) { setStatus('Erreur séances: ' + sRes.error.message); return; }
      if (rRes.error) { setStatus('Erreur récompenses: ' + rRes.error.message); return; }
      setChildren((cRes.data as any) || []);
      setSessions((sRes.data as any) || []);
      setRewards((rRes.data as any) || []);
      setStatus(null);
    })();
  }, []);

  const stats = useMemo(() => {
    const byChild: Record<string, { sessions: number; minutes: number; rewards: number }> = {};
    for (const c of children) byChild[c.id] = { sessions: 0, minutes: 0, rewards: 0 };
    for (const s of sessions) {
      if (!byChild[s.child_id]) byChild[s.child_id] = { sessions: 0, minutes: 0, rewards: 0 };
      byChild[s.child_id].sessions += 1;
      byChild[s.child_id].minutes += Math.max(0, s.duration_minutes || 0);
    }
    for (const r of rewards) {
      if (!byChild[r.child_id]) byChild[r.child_id] = { sessions: 0, minutes: 0, rewards: 0 };
      byChild[r.child_id].rewards += 1;
    }
    return byChild;
  }, [children, sessions, rewards]);

  return (
    <main className="min-h-screen p-6 max-w-3xl mx-auto">
      <RequireAuth />
      <h1 className="text-2xl font-bold mb-4">Tableau de bord parent</h1>
      <p className="text-slate-600 mb-6">Vue d'ensemble des séances et récompenses.</p>
      <div aria-live="polite" className="sr-only">{status}</div>
      {status && <p className="text-sm text-slate-600">{status}</p>}
      <div className="grid gap-3">
        {children.map((c) => {
          const st = stats[c.id] || { sessions: 0, minutes: 0, rewards: 0 };
          return (
            <div key={c.id} className="bg-white shadow rounded p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {c.avatar ? (
                  <img src={c.avatar} alt={`Avatar de ${c.name}`} className="w-10 h-10 rounded-full" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-200" aria-hidden="true" />
                )}
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-sm text-slate-600">{st.sessions} séances • {st.minutes} min • {st.rewards} récompenses</div>
                </div>
              </div>
              <div className="text-sm">
                <a className="text-sky-700 mr-3" href={`/session?child=${c.id}`}>Démarrer</a>
                <a className="text-sky-700" href={`/children`}>Enfants</a>
              </div>
            </div>
          );
        })}
      </div>
      {children.length === 0 && !status && (
        <p className="text-slate-600">Aucun enfant trouvé. Créez un profil depuis la page Enfants.</p>
      )}
    </main>
  );
}
