"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import RequireAuth from '../../../components/RequireAuth';

export default function NewChildPage() {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) { setStatus('Le nom est requis.'); return; }
    setStatus('Création…');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setStatus('Connexion requise'); return; }
    await supabase.from('guardians').upsert({ id: user.id, email: user.email ?? null });
    const { error } = await supabase.from('children').insert({ guardian_id: user.id, name, avatar: avatar || null });
    if (error) setStatus('Erreur: ' + error.message);
    else { setStatus('Créé'); router.push('/children'); }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <RequireAuth />
      <form onSubmit={onSubmit} className="max-w-sm w-full bg-white shadow rounded-xl p-6">
        <h1 className="text-xl font-bold mb-4">Nouveau profil enfant</h1>
        <label htmlFor="child-name" className="block text-sm text-slate-600 mb-1">Nom</label>
        <input id="child-name" className="w-full border rounded px-3 py-2 mb-3" value={name} onChange={(e)=>setName(e.target.value)} required aria-required />
        <label htmlFor="child-avatar" className="block text-sm text-slate-600 mb-1">Avatar (URL, optionnel)</label>
        <input id="child-avatar" className="w-full border rounded px-3 py-2 mb-4" value={avatar} onChange={(e)=>setAvatar(e.target.value)} />
        <button className="w-full bg-sky-600 text-white rounded px-4 py-2">Enregistrer</button>
        <div aria-live="polite" className="sr-only">{status}</div>
        {status && <p className="mt-3 text-sm text-slate-600">{status}</p>}
      </form>
    </main>
  );
}
