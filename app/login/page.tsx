"use client";
import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setStatus('Veuillez entrer une adresse email valide.');
      return;
    }
    setBusy(true);
    setStatus('Envoi du lien de connexion…');
    const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
    if (error) setStatus(`Erreur: ${error.message}`);
    else setStatus("Lien de connexion envoyé. Vérifie ta boîte mail.");
    setBusy(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setStatus('Déconnecté.');
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-sm w-full bg-white shadow rounded-xl p-6">
        <h1 className="text-xl font-bold mb-4">Connexion parent</h1>
        <label htmlFor="email" className="block text-sm text-slate-600 mb-2">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-4"
          placeholder="votre@email.com"
          aria-required
        />
        <button disabled={busy} onClick={signIn} className="w-full bg-sky-600 text-white rounded px-4 py-2 disabled:opacity-60">Se connecter</button>
        <button onClick={signOut} className="w-full mt-2 bg-slate-100 text-slate-800 rounded px-4 py-2">Se déconnecter</button>
        <div aria-live="polite" className="sr-only">{status}</div>
        {status && <p className="mt-4 text-sm text-slate-600">{status}</p>}
      </div>
    </main>
  );
}
