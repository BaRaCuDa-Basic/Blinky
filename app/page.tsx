export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white shadow rounded-xl p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Blinky</h1>
        <p className="text-slate-600">Apprentissage ludique pour enfants TDAH</p>
        <div className="mt-6 text-sm text-slate-500">
          <p>Stack: Next.js + Tailwind + Supabase</p>
        </div>
        <div className="mt-6 flex flex-col gap-2 text-sky-700">
          <a href="/login">Connexion parent</a>
          <a href="/children">Profils enfants</a>
          <a href="/dashboard">Tableau de bord</a>
          <a href="/session">Démarrer une séance</a>
        </div>
      </div>
    </main>
  );
}
