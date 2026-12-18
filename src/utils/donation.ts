import { DonationCurrency, DonationMethod } from '../types';

export interface DonationValidationInput {
  donorName: string;
  donorContact: string;
  donorEmail?: string;
  rawAmount: string;
  currency: DonationCurrency;
  method: DonationMethod;
}

export interface DonationValidationResult {
  valid: boolean;
  error?: string;
  amount?: number;
}

export const PRESET_AMOUNTS_BY_CURRENCY: Record<DonationCurrency, number[]> = {
  MT: [500, 1000, 2500, 5000],
  EUR: [10, 25, 50, 100],
  USD: [10, 25, 50, 100],
};

export const DONATION_METHOD_LABELS: Record<DonationMethod, string> = {
  mkesh: 'M-Kesh ((+258) 83 35 94 220)',
  emola: 'e-Mola ((+258) 83 35 94 220)',
  transferencia: 'Transferência Bancária (Dados via E-mail / WhatsApp)',
  apoio_directo: 'Apoio Directo / Presencial na Sede (Xai-Xai)',
};

export function parseDonationAmount(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.round(parsed * 100) / 100;
}

export function formatDonationAmount(amount: number, currency: DonationCurrency): string {
  const formatted = amount.toLocaleString('pt-PT', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} ${currency}`;
}

export function validateDonationForm(input: DonationValidationInput): DonationValidationResult {
  const amount = parseDonationAmount(input.rawAmount);
  if (amount === null) {
    return {
      valid: false,
      error: 'Indique um valor válido superior a zero para a sua contribuição.',
    };
  }

  if (input.currency === 'MT' && amount < 50) {
    return {
      valid: false,
      error: 'O valor mínimo para contribuições em Meticais é de 50 MT.',
    };
  }

  if ((input.currency === 'EUR' || input.currency === 'USD') && amount < 2) {
    return {
      valid: false,
      error: `O valor mínimo para contribuições em ${input.currency} é de 2 ${input.currency}.`,
    };
  }

  if (!input.donorName.trim()) {
    return {
      valid: false,
      error: 'Por favor indique o seu nome ou o nome da entidade apoiante.',
    };
  }

  if (!input.donorContact.trim()) {
    return {
      valid: false,
      error: 'Indique um número de telefone ou WhatsApp para confirmação do apoio.',
    };
  }

  if (input.donorEmail && input.donorEmail.trim()) {
    const email = input.donorEmail.trim();
    if (!email.includes('@') || !email.includes('.')) {
      return {
        valid: false,
        error: 'O endereço de e-mail informado não parece válido.',
      };
    }
  }

  return {
    valid: true,
    amount,
  };
}

export function buildDonationWhatsAppUrl(params: {
  reference: string;
  donorName: string;
  amount: number;
  currency: DonationCurrency;
  method: DonationMethod;
  purpose: string;
}): string {
  const methodLabel = DONATION_METHOD_LABELS[params.method];
  const amountLabel = formatDonationAmount(params.amount, params.currency);
  const message = `Olá equipa da G-EL Records! Gostaria de confirmar a minha doação de apoio à equipa.\n\nReferência: ${params.reference}\nApoiante: ${params.donorName}\nValor: ${amountLabel}\nMeio: ${methodLabel}\nDestino: ${params.purpose}`;
  return `https://wa.me/258833594220?text=${encodeURIComponent(message)}`;
}
