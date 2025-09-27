"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabaseClient';

export default function RequireAuth() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace('/login');
      }
      setChecking(false);
    })();
  }, [router]);

  if (checking) {
    return <div className="p-4 text-sm text-slate-600">Vérification de la session…</div>;
  }
  return null;
}

