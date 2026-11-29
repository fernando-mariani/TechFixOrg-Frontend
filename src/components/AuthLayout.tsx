import type { ReactNode } from 'react';
import { Brand } from './PortalUI';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="login-page">
      <a className="skip-link" href="#auth-content">Ir para o formulário</a>
      <aside className="login-story" aria-label="TechFixOrg">
        <Brand />
        <div className="story-copy" data-enter>
          <p className="section-label">Assistência técnica</p>
          <p className="story-title">Do diagnóstico<br /><em>ao reparo.</em></p>
          <p className="story-description">Acompanhe as solicitações e organize os reparos da equipe.</p>
        </div>
        <ol className="repair-flow" aria-label="Etapas da assistência técnica">
          <li>Solicitação</li>
          <li>Diagnóstico</li>
          <li>Reparo</li>
        </ol>
      </aside>
      <div className="auth-content" id="auth-content" tabIndex={-1}>
        {children}
        <footer className="login-footer">Portal interno da equipe</footer>
      </div>
    </main>
  );
}
