export type SectionId = 
  | 'inicio' 
  | 'sobre' 
  | 'servicos' 
  | 'portfolio' 
  | 'publicacoes' 
  | 'multimedia' 
  | 'biblioteca' 
  | 'inscricoes' 
  | 'contactos'
  | 'admin';

export type PortfolioCategory = 
  | 'todos'
  | 'publicidade'
  | 'cartazes' 
  | 'livros' 
  | 'capas' 
  | 'revistas_jornais' 
  | 'audiovisual' 
  | 'cultural';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'todos'>;
  client: string;
  year: string;
  description: string;
  image: string;
  tags: string[];
  featured?: boolean;
  scope: string[];
  testimonial?: {
    quote: string;
    author: string;
    role: string;
  };
}

export type PublicationType = 'noticia' | 'reportagem' | 'artigo' | 'revista_digital' | 'jornal_digital';

export interface Publication {
  id: string;
  title: string;
  type: PublicationType;
  author: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string;
  coverImage: string;
  downloadAllowed: boolean;
  downloadUrl?: string;
  pdfFileName?: string;
  views: number;
  digitalPages?: string[];
  createdAt?: unknown;
}

export type MediaCategory = 'spot' | 'institucional' | 'documentario' | 'entrevista' | 'cultural';

export interface MultimediaItem {
  id: string;
  title: string;
  category: MediaCategory;
  duration: string;
  videoUrl: string;
  thumbnail: string;
  client: string;
  releaseYear: string;
  description: string;
  directorsNote?: string;
  featured?: boolean;
}

export type BookCategory = 'livro' | 'antologia' | 'revista_literaria' | 'ensaio';

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  isbn: string;
  year: string;
  pages: number;
  synopsis: string;
  coverImage: string;
  fullReadingAvailable: boolean;
  downloadAllowed: boolean;
  downloadUrl?: string;
  fileFormat: 'PDF' | 'EPUB';
  rightsNotice: string;
  samplePages: { title: string; content: string }[];
}

export type OpportunityType = 'concurso' | 'formacao' | 'casting' | 'festival' | 'edital';
export type OpportunityStatus = 'aberto' | 'encerrado' | 'em_breve';

export interface OpportunityFormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'file';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export interface Opportunity {
  id: string;
  title: string;
  type: OpportunityType;
  deadline: string;
  status: OpportunityStatus;
  description: string;
  requirements: string[];
  benefits: string;
  formFields: OpportunityFormField[];
}

export interface RegistrationSubmission {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  submittedAt: string;
  status: 'pendente' | 'em_analise' | 'aprovado' | 'rejeitado';
  notes?: string;
  formData: Record<string, string>;
}

export interface QuoteRequest {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  organization?: string;
  serviceType: string;
  budgetRange: string;
  timeline: string;
  description: string;
  submittedAt: string;
  status: 'novo' | 'em_contacto' | 'respondido';
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo?: string;
  bio: string;
  speciality: string;
  experience: string;
}

export type DonationCurrency = 'MT' | 'EUR' | 'USD';
export type DonationMethod = 'mkesh' | 'emola' | 'transferencia' | 'apoio_directo';

export interface DonationRecord {
  id: string;
  donorName: string;
  donorContact: string;
  donorEmail?: string;
  amount: number;
  currency: DonationCurrency;
  method: DonationMethod;
  purpose: string;
  message?: string;
  submittedAt: string;
  status: 'pendente' | 'confirmado' | 'agradecido';
}

