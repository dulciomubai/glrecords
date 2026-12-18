import type { QuoteRequest } from '../types';

export type ConsultationModality =
  | 'Presencial (Xai-Xai EN1)'
  | 'Videochamada Online'
  | 'Chamada Telefónica / WhatsApp';

export interface ConsultationBookingInput {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  organization?: string;
  serviceTopic: string;
  preferredDate: string;
  preferredTime: string;
  modality: string;
  notes?: string;
}

export interface ConsultationReceipt extends ConsultationBookingInput {
  referenceCode: string;
  bookedAt: string;
}

export function validateConsultationBooking(input: ConsultationBookingInput): string | null {
  if (!input.clientName || input.clientName.trim().length < 2) {
    return 'Indique o seu nome completo ou empresa (mínimo 2 caracteres).';
  }
  if (!input.clientEmail || !input.clientEmail.includes('@') || !input.clientEmail.includes('.')) {
    return 'Indique um endereço de e-mail válido para confirmação.';
  }
  if (!input.clientPhone || input.clientPhone.trim().length < 6) {
    return 'Indique um número de telefone ou WhatsApp válido.';
  }
  if (!input.serviceTopic || input.serviceTopic.trim().length < 2) {
    return 'Selecione ou indique o tema da consulta.';
  }
  if (!input.preferredDate || input.preferredDate.trim().length < 4) {
    return 'Indique a data pretendida para a consulta.';
  }
  if (!input.preferredTime || input.preferredTime.trim().length < 3) {
    return 'Indique o horário pretendido.';
  }
  if (!input.modality || input.modality.trim().length < 3) {
    return 'Selecione a modalidade de atendimento.';
  }
  return null;
}

export function buildQuotePayloadFromConsultation(
  booking: ConsultationBookingInput,
  referenceCode: string
): Omit<QuoteRequest, 'id' | 'submittedAt' | 'status'> {
  const detailsParts = [
    `[Consulta Marcada · Ref. ${referenceCode}]`,
    `Data: ${booking.preferredDate.trim()} às ${booking.preferredTime.trim()}`,
    `Modalidade: ${booking.modality.trim()}`,
  ];
  if (booking.notes && booking.notes.trim()) {
    detailsParts.push(`Notas: ${booking.notes.trim()}`);
  }

  return {
    clientName: booking.clientName.trim(),
    clientEmail: booking.clientEmail.trim(),
    clientPhone: booking.clientPhone.trim(),
    organization: booking.organization?.trim() || undefined,
    serviceType: `Consulta: ${booking.serviceTopic.trim()}`.slice(0, 155),
    budgetRange: booking.modality.trim().slice(0, 95),
    timeline: `${booking.preferredDate.trim()} · ${booking.preferredTime.trim()}`.slice(0, 95),
    description: detailsParts.join('\n').slice(0, 2900),
  };
}

export function generateConsultationRef(): string {
  return `CONS-${Math.floor(100000 + Math.random() * 900000)}`;
}
