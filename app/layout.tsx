import './globals.css';
import type { Metadata } from 'next';
import ServiceWorkerRegister from '../components/ServiceWorkerRegister';
import AuthStatus from '../components/AuthStatus';

export const metadata: Metadata = {
  title: 'Blinky',
  description: 'TDAH learning MVP with rewards',
  manifest: '/manifest.webmanifest'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <ServiceWorkerRegister />
        <header className="bg-sky-600 text-white">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <nav className="flex items-center gap-4 text-sm">
              <a href="/" className="font-semibold">Blinky</a>
              <a href="/dashboard" className="text-sky-50/90">Dashboard</a>
              <a href="/children" className="text-sky-50/90">Enfants</a>
              <a href="/session" className="text-sky-50/90">Séance</a>
            </nav>
            <AuthStatus />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
