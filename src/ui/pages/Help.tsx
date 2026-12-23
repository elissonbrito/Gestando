import { WARNING_SIGNS } from '@/content/care';

export function Help() {
  return (
    <>
      <h1>Precisa de ajuda?</h1>
      <p>Respire. Vocês não estão sozinhos. Se algo abaixo está acontecendo, procure atendimento agora.</p>
      <a className="btn danger block" href="tel:192" style={{ marginBottom: 16 }}>
        📞 Ligar para o SAMU · 192
      </a>
      <section className="card danger">
        <h2>Vá à maternidade ou ao pronto-atendimento se houver</h2>
        <ul style={{ marginBottom: 0 }}>
          {WARNING_SIGNS.filter((w) => w.urgency === 'agora').map((w) => (
            <li key={w.id}>{w.label}</li>
          ))}
          <li>Contrações a cada 5 minutos, durando cerca de 1 minuto, por 1 hora</li>
        </ul>
      </section>
      <section className="card sun">
        <h2>Ligue para sua equipe ainda hoje se houver</h2>
        <ul style={{ marginBottom: 0 }}>
          {WARNING_SIGNS.filter((w) => w.urgency === 'hoje').map((w) => (
            <li key={w.id}>{w.label}</li>
          ))}
        </ul>
      </section>
      <section className="card lavender">
        <h2>💜 Saúde emocional</h2>
        <p>
          Tristeza que não passa, falta de vontade de fazer as coisas ou pensamentos de se machucar merecem cuidado, e têm tratamento.
          Fale com sua equipe de pré-natal.
        </p>
        <p style={{ margin: 0 }}>
          <strong>CVV · 188</strong> (ligação gratuita, 24 horas) ou <a href="https://cvv.org.br" target="_blank" rel="noreferrer">cvv.org.br</a>.
        </p>
      </section>
      <p className="small muted">Leve sempre a caderneta da gestante e um documento com foto.</p>
    </>
  );
}
