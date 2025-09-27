"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import RequireAuth from '../../components/RequireAuth';

type Child = { id: string; name: string; avatar: string | null };

export default function ChildrenPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: { user }, error: uerr } = await supabase.auth.getUser();
      if (uerr || !user) { setError('Connexion requise.'); setLoading(false); return; }
      // Ensure guardian row exists
      await supabase.from('guardians').upsert({ id: user.id, email: user.email ?? null }).select().single();
      // Fetch children
      const { data, error } = await supabase.from('children').select('id,name,avatar').order('created_at', { ascending: true });
      if (error) setError(error.message); else setChildren((data as any) || []);
      setLoading(false);
    })();
  }, []);

  return (
    <main className="min-h-screen p-6 max-w-2xl mx-auto">
      <RequireAuth />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Profils enfants</h1>
        <Link href="/children/new" className="bg-sky-600 text-white rounded px-4 py-2">Nouveau</Link>
      </div>
      {loading && <p>Chargement…</p>}
      {error && <p className="text-red-600">{error}</p>}
      <ul className="grid gap-3">
        {children.map((c) => (
          <li key={c.id} className="bg-white shadow rounded p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {c.avatar ? <img src={c.avatar} alt="avatar" className="w-10 h-10 rounded-full"/> : <div className="w-10 h-10 rounded-full bg-slate-200"/>}
              <span className="font-medium">{c.name}</span>
            </div>
            <div className="flex items-center gap-3 text-sky-700">
              <Link href={`/children/${c.id}`}>Détails</Link>
              <Link href={`/session?child=${c.id}`}>Démarrer</Link>
            </div>
          </li>
        ))}
      </ul>
      {!loading && children.length === 0 && <p className="text-slate-600">Aucun enfant. Ajoutez un profil pour commencer.</p>}
    </main>
  );
}
