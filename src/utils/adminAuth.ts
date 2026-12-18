import { isBootstrappedAdminEmail } from '../firebase';

export type AdminAccessStatus =
  | 'unauthenticated'
  | 'authorized'
  | 'needs_email_verification'
  | 'unauthorized_email';

export interface MinimalAuthUser {
  email?: string | null;
  emailVerified?: boolean | null;
}

export function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateAdminEmailPasswordInput(email: string, password: string): string | null {
  const cleanEmail = normalizeAdminEmail(email);
  if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
    return 'Introduza um endereço de e-mail válido.';
  }
  if (!password || password.length < 6) {
    return 'A palavra-passe deve ter pelo menos 6 caracteres.';
  }
  if (password.length > 128) {
    return 'A palavra-passe excede o limite permitido.';
  }
  return null;
}

export function resolveAdminAccessStatus(
  user: MinimalAuthUser | null | undefined,
  hasAdminDoc: boolean
): AdminAccessStatus {
  if (!user) return 'unauthenticated';

  const isBootstrapped = isBootstrappedAdminEmail(user.email);
  if (user.emailVerified && (isBootstrapped || hasAdminDoc)) {
    return 'authorized';
  }

  if (!user.emailVerified && isBootstrapped) {
    return 'needs_email_verification';
  }

  return 'unauthorized_email';
}

export function mapFirebaseEmailAuthError(
  code: string,
  email?: string
): { message: string; providerDisabled: boolean } {
  const normalized = email ? normalizeAdminEmail(email) : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return {
        providerDisabled: true,
        message:
          'O método E-mail/Palavra-passe ainda não está activado na Consola Firebase. Active o provedor "Email/Password" em Authentication > Sign-in method na Consola Firebase ou entre com a Conta Google da Gerência abaixo.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        providerDisabled: false,
        message:
          'E-mail ou palavra-passe incorrectos, ou a conta ainda não foi criada para acesso por senha no Firebase Authentication.',
      };
    case 'auth/email-already-in-use':
      return {
        providerDisabled: false,
        message: normalized
          ? `A conta "${normalized}" já existe. Utilize "Entrar com E-mail e Senha", "Recuperar Senha" ou o botão Google.`
          : 'Este e-mail já está registado. Utilize o início de sessão ou recupere a senha.',
      };
    case 'auth/weak-password':
      return {
        providerDisabled: false,
        message: 'A palavra-passe escolhida é demasiado fraca. Utilize pelo menos 6 caracteres.',
      };
    case 'auth/too-many-requests':
      return {
        providerDisabled: false,
        message: 'Demasiadas tentativas seguidas. Aguarde alguns minutos antes de tentar novamente.',
      };
    case 'auth/network-request-failed':
      return {
        providerDisabled: false,
        message: 'Sem ligação estável à rede. Verifique a sua internet e tente novamente.',
      };
    default:
      return {
        providerDisabled: false,
        message: 'Não foi possível autenticar com e-mail e palavra-passe. Verifique os dados e tente novamente.',
      };
  }
}
