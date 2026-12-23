import { Link } from 'react-router-dom';
import type { Urgency } from '@/domain/journal/warningSigns';

export function UrgencyBanner({ urgency }: { urgency: Urgency }) {
  if (urgency === 'nenhuma') return null;
  if (urgency === 'agora') {
    return (
      <div className="alert-banner" role="alert">
        <strong>🚨 Procure atendimento agora</strong>
        <p className="small" style={{ margin: '0 0 8px' }}>
          O que foi registrado hoje é um sinal de alerta. Vá à maternidade ou ao pronto-atendimento. Em emergência, ligue 192 (SAMU).
        </p>
        <Link to="/ajuda" className="btn danger small">
          O que fazer agora
        </Link>
      </div>
    );
  }
  return (
    <div className="alert-banner hoje" role="alert">
      <strong>💛 Fale com sua equipe ainda hoje</strong>
      <p className="small" style={{ margin: 0 }}>
        Algo registrado hoje merece atenção. Ligue para seu obstetra, UBS ou maternidade e conte o que está sentindo.
      </p>
    </div>
  );
}
