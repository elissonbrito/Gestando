import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import type { Role } from '@/application/model';

export interface CloudConfig {
  url: string;
  anonKey: string;
}

export function cloudConfigFromEnv(): CloudConfig | undefined {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  return url && anonKey ? { url, anonKey } : undefined;
}

export interface Membership {
  pregnancyId: string;
  inviteCode: string;
  role: Role;
}

const friendly = (message: string) => {
  if (/invalid login/i.test(message)) return 'E-mail ou senha não conferem.';
  if (/already registered/i.test(message)) return 'Este e-mail já tem conta. Que tal entrar?';
  if (/convite inválido/.test(message)) return 'Não encontramos esse código de convite. Confira as letras e números.';
  if (/dois membros/.test(message)) return 'Esta gestação já tem duas pessoas conectadas.';
  if (/password/i.test(message)) return 'A senha precisa ter pelo menos 6 caracteres.';
  return 'Algo não deu certo. Verifique sua conexão e tente de novo.';
};

/** Autenticação e vínculo à gestação compartilhada. */
export class CloudSession {
  readonly client: SupabaseClient;

  constructor(config: CloudConfig) {
    this.client = createClient(config.url, config.anonKey);
  }

  async currentSession(): Promise<Session | null> {
    return (await this.client.auth.getSession()).data.session;
  }

  onAuthChange(cb: (session: Session | null) => void) {
    const { data } = this.client.auth.onAuthStateChange((_event, session) => cb(session));
    return () => data.subscription.unsubscribe();
  }

  async signIn(email: string, password: string) {
    const { error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendly(error.message));
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.client.auth.signUp({
      email,
      password,
      // O link de confirmação volta para onde o app está publicado (localhost ou GitHub Pages).
      options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL },
    });
    if (error) throw new Error(friendly(error.message));
    return { needsConfirmation: !data.session };
  }

  async signOut() {
    await this.client.auth.signOut();
  }

  async membership(): Promise<Membership | undefined> {
    const { data, error } = await this.client
      .from('gestando_members')
      .select('pregnancy_id, role, gestando_pregnancies(invite_code)')
      .eq('user_id', (await this.currentSession())?.user.id ?? '')
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(friendly(error.message));
    if (!data) return undefined;
    const pregnancy = data.gestando_pregnancies as unknown as { invite_code: string } | null;
    return { pregnancyId: data.pregnancy_id, role: data.role as Role, inviteCode: pregnancy?.invite_code ?? '' };
  }

  async createPregnancy(role: Role): Promise<void> {
    const { error } = await this.client.rpc('gestando_create_pregnancy', { p_role: role });
    if (error) throw new Error(friendly(error.message));
  }

  async joinPregnancy(code: string, role: Role): Promise<void> {
    const { error } = await this.client.rpc('gestando_join_pregnancy', { p_code: code, p_role: role });
    if (error) throw new Error(friendly(error.message));
  }
}
