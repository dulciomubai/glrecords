import type {
  PortfolioItem,
  Publication,
  MultimediaItem,
  LibraryBook,
  Opportunity,
  RegistrationSubmission,
  QuoteRequest,
  DonationRecord,
} from '../types';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const FIELD_LIMITS = {
  ID_MAX: 128,
  IMAGE_MAX: 300000,
  PORTFOLIO_TITLE_MAX: 200,
  PORTFOLIO_DESC_MAX: 2000,
  CLIENT_MAX: 150,
  YEAR_MAX: 20,
  PUB_TITLE_MAX: 240,
  PUB_EXCERPT_MAX: 600,
  PUB_CONTENT_MAX: 30000,
  MEDIA_URL_MAX: 1000,
  MEDIA_NOTE_MAX: 1000,
  BOOK_SYNOPSIS_MAX: 3000,
  RIGHTS_MAX: 500,
  OP_DESC_MAX: 3000,
  OP_BENEFITS_MAX: 1000,
  PERSON_NAME_MAX: 150,
  EMAIL_MAX: 160,
  PHONE_MAX: 60,
  QUOTE_DESC_MAX: 3000,
  DONATION_MSG_MAX: 500,
} as const;

export function isValidDocumentId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= FIELD_LIMITS.ID_MAX && ID_PATTERN.test(id);
}

export function sanitizeDocumentId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
  return cleaned.slice(0, FIELD_LIMITS.ID_MAX) || `item-${Date.now()}`;
}

export function validatePortfolioInput(item: Omit<PortfolioItem, 'id'>): string | null {
  if (!item.title || item.title.trim().length < 2) return 'O título deve ter pelo menos 2 caracteres.';
  if (item.title.trim().length > FIELD_LIMITS.PORTFOLIO_TITLE_MAX) return 'O título excede o limite permitido.';
  if (!item.client || item.client.trim().length < 1) return 'Indique o cliente ou marca.';
  if (!item.description || item.description.trim().length < 2) return 'A descrição deve ter pelo menos 2 caracteres.';
  if (item.description.trim().length > FIELD_LIMITS.PORTFOLIO_DESC_MAX) return 'A descrição excede 2000 caracteres.';
  if (!item.image || item.image.trim().length < 1) return 'A imagem é obrigatória.';
  if (item.image.length > FIELD_LIMITS.IMAGE_MAX) {
    return 'A foto excede o limite máximo suportado na nuvem. Tente uma imagem mais leve.';
  }
  return null;
}

export function validatePublicationInput(item: Omit<Publication, 'id' | 'views'>): string | null {
  if (!item.title || item.title.trim().length < 2) return 'O título da publicação é obrigatório.';
  if (item.title.trim().length > FIELD_LIMITS.PUB_TITLE_MAX) return 'O título excede o limite permitido.';
  if (!item.content || item.content.trim().length < 2) return 'O conteúdo integral é obrigatório.';
  if (item.content.trim().length > FIELD_LIMITS.PUB_CONTENT_MAX) return 'O conteúdo excede o limite de 30.000 caracteres.';
  if (!item.coverImage || item.coverImage.length > FIELD_LIMITS.IMAGE_MAX) {
    return 'A foto de capa é inválida ou demasiado pesada.';
  }
  return null;
}

export function validateMultimediaInput(item: Omit<MultimediaItem, 'id'>): string | null {
  if (!item.title || item.title.trim().length < 2) return 'O título do vídeo é obrigatório.';
  if (item.title.trim().length > FIELD_LIMITS.PUB_TITLE_MAX) return 'O título excede o limite permitido.';
  if (!item.client || item.client.trim().length < 1) return 'O cliente é obrigatório.';
  if (!item.videoUrl || item.videoUrl.trim().length < 1) return 'O ficheiro ou link do vídeo é obrigatório.';
  if (item.videoUrl.length > FIELD_LIMITS.MEDIA_URL_MAX) return 'O endereço do vídeo é demasiado longo.';
  if (!item.thumbnail || item.thumbnail.length > FIELD_LIMITS.IMAGE_MAX) {
    return 'A miniatura do vídeo excede o tamanho máximo permitido.';
  }
  if (!item.description || item.description.trim().length < 2) return 'A descrição do vídeo é obrigatória.';
  return null;
}

export function validateLibraryBookInput(item: Omit<LibraryBook, 'id'>): string | null {
  if (!item.title || item.title.trim().length < 2) return 'O título da obra é obrigatório.';
  if (!item.author || item.author.trim().length < 1) return 'O autor da obra é obrigatório.';
  if (!item.coverImage || item.coverImage.length > FIELD_LIMITS.IMAGE_MAX) {
    return 'A foto da capa excede o limite permitido.';
  }
  if (!Number.isFinite(item.pages) || item.pages < 1 || item.pages > 10000) {
    return 'O número de páginas deve estar entre 1 e 10.000.';
  }
  return null;
}

export function validateOpportunityInput(item: Omit<Opportunity, 'id'>): string | null {
  if (!item.title || item.title.trim().length < 2) return 'O título da convocatória é obrigatório.';
  if (!item.description || item.description.trim().length < 2) return 'A descrição da convocatória é obrigatória.';
  if (!item.deadline || item.deadline.trim().length < 1) return 'O prazo limite é obrigatório.';
  return null;
}

export function validateRegistrationInput(
  sub: Omit<RegistrationSubmission, 'id' | 'submittedAt' | 'status'>
): string | null {
  if (!isValidDocumentId(sub.opportunityId)) return 'Identificador da convocatória inválido.';
  if (!sub.candidateName || sub.candidateName.trim().length < 2) return 'Nome do candidato obrigatório.';
  if (!sub.candidateEmail || !sub.candidateEmail.includes('@')) return 'E-mail inválido.';
  if (!sub.candidatePhone || sub.candidatePhone.trim().length < 4) return 'Contacto telefónico inválido.';
  return null;
}

export function validateQuoteInput(
  quote: Omit<QuoteRequest, 'id' | 'submittedAt' | 'status'>
): string | null {
  if (!quote.clientName || quote.clientName.trim().length < 2) return 'Nome ou empresa obrigatório.';
  if (!quote.clientEmail || !quote.clientEmail.includes('@')) return 'E-mail inválido.';
  if (!quote.clientPhone || quote.clientPhone.trim().length < 4) return 'Telefone obrigatório.';
  if (!quote.description || quote.description.trim().length < 2) return 'Descrição do projecto obrigatória.';
  return null;
}

export function validateDonationInput(
  donation: Omit<DonationRecord, 'id' | 'submittedAt' | 'status'>
): string | null {
  if (!donation.donorName || donation.donorName.trim().length < 2) return 'Nome obrigatório.';
  if (!donation.donorContact || donation.donorContact.trim().length < 4) return 'Contacto obrigatório.';
  if (!Number.isFinite(donation.amount) || donation.amount <= 0) return 'Valor da doação inválido.';
  return null;
}

/**
 * Pure helper to merge initial fallback showcase items only when the database
 * has not yet been seeded, while always prioritizing live Firestore records.
 */
export function resolveCatalogList<T extends { id: string }>(
  firestoreItems: T[],
  initialItems: T[],
  isSeeded: boolean,
  hasLoadedRemote: boolean
): T[] {
  if (!hasLoadedRemote) {
    return initialItems;
  }
  if (isSeeded || firestoreItems.length > 0) {
    return firestoreItems;
  }
  return initialItems;
}
