import { lazy, Suspense } from 'react';
import type { ReactElement, ReactNode } from 'react';

// the 3D scene is loaded only when needed, so the app opens fast
const FloatingPlanet = lazy(() => import('./FloatingPlanet'));

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  footer,
  children,
}: AuthLayoutProps): ReactElement {
  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="planet-wrap">
          <Suspense fallback={<div className="planet-fallback" aria-hidden="true" />}>
            <FloatingPlanet />
          </Suspense>
        </div>

        <h1 className="brand-name">Notes App</h1>

        <div className="auth-card">
          <h2>{title}</h2>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>

        <p className="auth-switch">{footer}</p>
      </div>
    </div>
  );
}
