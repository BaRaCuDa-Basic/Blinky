"use client";
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function AuthStatus() {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setEmail(user?.email ?? null);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => { sub.subscription.unsubscribe(); };
  }, []);

  if (!email) {
    return <a href="/login" className="text-sky-50/90 hover:underline">Se connecter</a>;
  }
  return (
    <div className="flex items-center gap-3">
      <span className="text-sky-50/90 text-sm">{email}</span>
      <button onClick={() => supabase.auth.signOut()} className="text-sky-50 hover:underline text-sm">Se déconnecter</button>
    </div>
  );
}

