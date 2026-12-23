import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderApp } from '@/test/renderApp';

const ana = { motherName: 'Ana', partnerName: 'Léo', lastPeriod: '2026-06-01' };

describe('Primeiro acesso', () => {
  it('acolhe e guia o cadastro até a tela de hoje', async () => {
    const { user } = await renderApp({ today: '2026-10-19' });
    expect(await screen.findByRole('heading', { name: /que alegria ter vocês aqui/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /eu estou grávida/i }));
    await user.type(screen.getByLabelText('Seu nome'), 'Ana');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));

    const data = screen.getByLabelText(/1º dia da última menstruação/i);
    await user.type(data, '2026-06-01');
    expect(await screen.findByText(/20 semanas e 0 dias/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /começar a acompanhar/i }));
    expect(await screen.findByRole('heading', { name: /você está com 20 semanas/i })).toBeInTheDocument();
  });

  it('avisa quando a data informada está no futuro', async () => {
    const { user } = await renderApp({ today: '2026-10-19' });
    await user.click(await screen.findByRole('button', { name: /eu estou grávida/i }));
    await user.type(screen.getByLabelText('Seu nome'), 'Ana');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    await user.type(screen.getByLabelText(/1º dia da última menstruação/i), '2026-11-01');
    expect(await screen.findByRole('alert')).toHaveTextContent(/futuro/);
    expect(screen.getByRole('button', { name: /começar a acompanhar/i })).toBeDisabled();
  });
});

describe('Tela de hoje', () => {
  it('mostra a semana, o tamanho do bebê e os dias que faltam', async () => {
    await renderApp({ today: '2026-10-19', profile: ana });
    expect(await screen.findByRole('heading', { name: /você está com 20 semanas/i })).toBeInTheDocument();
    expect(screen.getByText(/uma banana/)).toBeInTheDocument();
    expect(screen.getByText('140')).toBeInTheDocument();
  });

  it('fala com o pai/parceria em terceira pessoa e com carinho', async () => {
    await renderApp({ today: '2026-10-19', profile: ana, role: 'parceria' });
    expect(await screen.findByRole('heading', { name: /ana está com 20 semanas/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /para você, que cuida junto/i })).toBeInTheDocument();
    expect(screen.getByText(/bom dia, léo/i)).toBeInTheDocument();
  });

  it('marca um cuidado como feito direto na tela inicial', async () => {
    const { user, app } = await renderApp({ today: '2026-10-19', profile: ana });
    const secao = await screen.findByRole('region', { name: /cuidados para agora/i });
    const primeiro = within(secao).getAllByRole('checkbox')[0]!;
    await user.click(primeiro);
    expect((await app.getCareDone()).length).toBe(1);
  });
});

describe('Diário', () => {
  it('registrar sangramento mostra orientação de emergência', async () => {
    const { user } = await renderApp({ profile: ana, route: '/diario' });
    await user.click(await screen.findByRole('button', { name: /sinais de alerta/i }));
    await user.click(screen.getByRole('button', { name: /sangramento pela vagina/i }));
    await user.click(screen.getByRole('button', { name: /salvar registro/i }));
    expect(await screen.findByText(/procure atendimento agora/i)).toBeInTheDocument();
  });

  it('sugere alívio para sintomas comuns', async () => {
    const { user } = await renderApp({ profile: ana, route: '/diario' });
    await user.click(await screen.findByRole('button', { name: /azia/i }));
    expect(screen.getByText(/refeições menores/i)).toBeInTheDocument();
  });
});

describe('Semanas', () => {
  it('navega para a próxima semana', async () => {
    const { user } = await renderApp({ profile: ana, route: '/semanas' });
    expect(await screen.findByRole('heading', { name: 'Semana 20' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /semana 21 →/i }));
    expect(await screen.findByRole('heading', { name: 'Semana 21' })).toBeInTheDocument();
  });
});
