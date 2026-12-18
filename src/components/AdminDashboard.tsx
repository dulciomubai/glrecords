import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  PublicationType,
  BookCategory,
  Opportunity,
  PortfolioItem,
  MediaCategory,
  SectionId
} from '../types';
import { 
  ShieldCheck, 
  Lock, 
  Download, 
  Upload, 
  RotateCcw, 
  Plus, 
  Trash2, 
  FileText, 
  BookOpen, 
  Film, 
  Briefcase, 
  Users, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle,
  LogOut,
  Sparkles,
  Heart,
  ImagePlus,
  Video,
  X,
  Cloud,
  ExternalLink,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  RefreshCw
} from 'lucide-react';
import { EDITORIAL_IMAGE, AUDIOVISUAL_IMAGE } from '../data/initialData';
import { DONATION_METHOD_LABELS, formatDonationAmount } from '../utils/donation';
import {
  formatPublicationDateTime,
  resolvePublicationDisplayDate,
} from '../utils/publicationSort';
import {
  isValidImageFile,
  isValidVideoFile,
  formatVideoDuration,
  formatFileSize,
  isFsMediaRef,
  isIdbMediaRef,
  normalizeVideoEmbedUrl
} from '../utils/mediaUpload';
import {
  processImageFileToDataUrl,
  extractVideoMetadata,
  uploadVideoToFirestore
} from '../utils/mediaStorage';

function formatCloudError(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    if (error.message.startsWith('{')) {
      try {
        const parsed = JSON.parse(error.message) as { error?: string };
        if (parsed?.error?.includes('PERMISSION_DENIED') || parsed?.error?.includes('Missing or insufficient permissions')) {
          return 'Permissão negada na nuvem. Confirme que iniciou sessão com a conta Google autorizada da gerência.';
        }
      } catch {
        // ignore JSON parse failure
      }
      return fallback;
    }
    return error.message || fallback;
  }
  return fallback;
}

export const AdminDashboard: React.FC = () => {
  const {
    authReady,
    authUser,
    isAdminAuthenticated,
    adminAccessStatus,
    authError,
    isCatalogSyncing,
    loginWithGoogle,
    loginWithEmailPassword,
    registerAdminWithEmailPassword,
    resendAdminVerificationEmail,
    refreshAdminVerificationStatus,
    sendAdminPasswordReset,
    logoutAdmin,
    navigateTo,
    portfolio,
    addPortfolioItem,
    deletePortfolioItem,
    publications,
    addPublication,
    deletePublication,
    multimedia,
    addMultimediaItem,
    deleteMultimediaItem,
    library,
    addLibraryBook,
    deleteLibraryBook,
    opportunities,
    addOpportunity,
    deleteOpportunity,
    registrations,
    updateRegistrationStatus,
    deleteRegistration,
    quotes,
    updateQuoteStatus,
    deleteQuoteRequest,
    donations,
    updateDonationStatus,
    deleteDonation,
    exportBackupData,
    importBackupData,
    resetToFactoryDefaults
  } = useApp();

  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [emailAuthMode, setEmailAuthMode] = useState<'signin' | 'activate'>('signin');
  const [emailFeedback, setEmailFeedback] = useState<{ success: boolean; text: string } | null>(null);
  const [isSendingReset, setIsSendingReset] = useState<boolean>(false);
  const [isResendingVerification, setIsResendingVerification] = useState<boolean>(false);
  const [isRefreshingVerification, setIsRefreshingVerification] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'publicacoes' | 'biblioteca' | 'portfolio' | 'multimedia' | 'inscricoes' | 'orcamentos' | 'doacoes' | 'seguranca'
  >('dashboard');

  const [publishBanner, setPublishBanner] = useState<{ message: string; section: SectionId } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<{ success: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  const [showAddPubModal, setShowAddPubModal] = useState<boolean>(false);
  const [newPubTitle, setNewPubTitle] = useState<string>('');
  const [newPubType, setNewPubType] = useState<PublicationType>('noticia');
  const [newPubAuthor, setNewPubAuthor] = useState<string>('Redacção G-EL Records');
  const [newPubExcerpt, setNewPubExcerpt] = useState<string>('');
  const [newPubContent, setNewPubContent] = useState<string>('');
  const [newPubAllowDownload, setNewPubAllowDownload] = useState<boolean>(true);
  const [newPubCoverImage, setNewPubCoverImage] = useState<string>('');
  const [newPubCoverError, setNewPubCoverError] = useState<string | null>(null);
  const [pubModalError, setPubModalError] = useState<string | null>(null);
  const [isSubmittingPub, setIsSubmittingPub] = useState<boolean>(false);

  const [showAddBookModal, setShowAddBookModal] = useState<boolean>(false);
  const [newBookTitle, setNewBookTitle] = useState<string>('');
  const [newBookAuthor, setNewBookAuthor] = useState<string>('');
  const [newBookCategory, setNewBookCategory] = useState<BookCategory>('livro');
  const [newBookIsbn, setNewBookIsbn] = useState<string>('978-989-8123-00-0');
  const [newBookYear, setNewBookYear] = useState<string>('2026');
  const [newBookPages, setNewBookPages] = useState<number>(180);
  const [newBookSynopsis, setNewBookSynopsis] = useState<string>('');
  const [newBookSample, setNewBookSample] = useState<string>('');
  const [newBookCoverImage, setNewBookCoverImage] = useState<string>('');
  const [newBookCoverError, setNewBookCoverError] = useState<string | null>(null);
  const [bookModalError, setBookModalError] = useState<string | null>(null);
  const [isSubmittingBook, setIsSubmittingBook] = useState<boolean>(false);

  const [showAddOpModal, setShowAddOpModal] = useState<boolean>(false);
  const [newOpTitle, setNewOpTitle] = useState<string>('');
  const [newOpType, setNewOpType] = useState<Opportunity['type']>('concurso');
  const [newOpDeadline, setNewOpDeadline] = useState<string>('31 Dezembro 2026');
  const [newOpDescription, setNewOpDescription] = useState<string>('');
  const [newOpBenefits, setNewOpBenefits] = useState<string>('');
  const [newOpRequirement1, setNewOpRequirement1] = useState<string>('');
  const [newOpRequirement2, setNewOpRequirement2] = useState<string>('');
  const [opModalError, setOpModalError] = useState<string | null>(null);
  const [isSubmittingOp, setIsSubmittingOp] = useState<boolean>(false);

  // Portfolio / Publicidade com Foto Modal state
  const [showAddPortfolioModal, setShowAddPortfolioModal] = useState<boolean>(false);
  const [newPortTitle, setNewPortTitle] = useState<string>('');
  const [newPortCategory, setNewPortCategory] = useState<PortfolioItem['category']>('publicidade');
  const [newPortClient, setNewPortClient] = useState<string>('');
  const [newPortYear, setNewPortYear] = useState<string>('2026');
  const [newPortDescription, setNewPortDescription] = useState<string>('');
  const [newPortScope, setNewPortScope] = useState<string>('Direcção de arte, Fotografia publicitária, Design gráfico');
  const [newPortImageDataUrl, setNewPortImageDataUrl] = useState<string>('');
  const [newPortImageUrlFallback, setNewPortImageUrlFallback] = useState<string>('');
  const [newPortImageMeta, setNewPortImageMeta] = useState<string>('');
  const [newPortError, setNewPortError] = useState<string | null>(null);
  const [isProcessingPortImage, setIsProcessingPortImage] = useState<boolean>(false);
  const [isSubmittingPort, setIsSubmittingPort] = useState<boolean>(false);

  // Multimedia / Vídeo Publicitário Modal state
  const [showAddMediaModal, setShowAddMediaModal] = useState<boolean>(false);
  const [newMediaTitle, setNewMediaTitle] = useState<string>('');
  const [newMediaCategory, setNewMediaCategory] = useState<MediaCategory>('spot');
  const [newMediaClient, setNewMediaClient] = useState<string>('');
  const [newMediaYear, setNewMediaYear] = useState<string>('2026');
  const [newMediaDuration, setNewMediaDuration] = useState<string>('0:30');
  const [newMediaDescription, setNewMediaDescription] = useState<string>('');
  const [newMediaDirectorsNote, setNewMediaDirectorsNote] = useState<string>('');
  const [newMediaVideoFile, setNewMediaVideoFile] = useState<File | null>(null);
  const [newMediaVideoPreviewUrl, setNewMediaVideoPreviewUrl] = useState<string>('');
  const [newMediaVideoUrlFallback, setNewMediaVideoUrlFallback] = useState<string>('');
  const [newMediaThumbnailDataUrl, setNewMediaThumbnailDataUrl] = useState<string>('');
  const [newMediaError, setNewMediaError] = useState<string | null>(null);
  const [isProcessingMedia, setIsProcessingMedia] = useState<boolean>(false);
  const [isSubmittingMedia, setIsSubmittingMedia] = useState<boolean>(false);

  const showPublishSuccess = (message: string, section: SectionId) => {
    setActionError(null);
    setPublishBanner({ message, section });
  };

  const runAdminMutation = async (fn: () => Promise<void>, errorFallback: string) => {
    setActionError(null);
    try {
      await fn();
    } catch (err) {
      setActionError(formatCloudError(err, errorFallback));
    }
  };

  const handleGoogleLogin = async () => {
    setLocalAuthError(null);
    setEmailFeedback(null);
    setIsLoggingIn(true);
    try {
      const res = await loginWithGoogle();
      if (!res.success && res.error) {
        setLocalAuthError(res.error);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    setEmailFeedback(null);
    setIsLoggingIn(true);
    try {
      const res =
        emailAuthMode === 'activate'
          ? await registerAdminWithEmailPassword(loginEmail, loginPassword)
          : await loginWithEmailPassword(loginEmail, loginPassword);

      if (!res.success && res.error) {
        setLocalAuthError(res.error);
      } else if (res.needsVerification) {
        setEmailFeedback({
          success: true,
          text: 'Verifique a sua caixa de entrada e clique no link de confirmação antes de entrar no painel.',
        });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handlePasswordReset = async () => {
    setLocalAuthError(null);
    setEmailFeedback(null);
    setIsSendingReset(true);
    try {
      const res = await sendAdminPasswordReset(loginEmail);
      if (res.success) {
        setEmailFeedback({ success: true, text: res.message });
      } else {
        setLocalAuthError(res.message);
      }
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleResendVerification = async () => {
    setLocalAuthError(null);
    setEmailFeedback(null);
    setIsResendingVerification(true);
    try {
      const res = await resendAdminVerificationEmail();
      setEmailFeedback({ success: res.success, text: res.message });
    } finally {
      setIsResendingVerification(false);
    }
  };

  const handleRefreshVerification = async () => {
    setLocalAuthError(null);
    setEmailFeedback(null);
    setIsRefreshingVerification(true);
    try {
      const verified = await refreshAdminVerificationStatus();
      if (!verified) {
        setLocalAuthError(
          'O e-mail ainda não aparece como verificado. Abra o link enviado para a sua caixa de entrada e tente novamente.'
        );
      }
    } finally {
      setIsRefreshingVerification(false);
    }
  };

  const handleExportBackup = () => {
    const dataStr = exportBackupData();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_gel_records_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = await importBackupData(content);
        setBackupMessage({ success: res.success, text: res.message });
        setTimeout(() => setBackupMessage(null), 5000);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmReset = async () => {
    setIsResetting(true);
    setBackupMessage(null);
    try {
      await resetToFactoryDefaults();
      setConfirmReset(false);
      setBackupMessage({ success: true, text: 'Catálogo inicial reposto na nuvem com sucesso.' });
    } catch (err) {
      setBackupMessage({
        success: false,
        text: formatCloudError(err, 'Não foi possível repor os dados originais na nuvem.')
      });
    } finally {
      setIsResetting(false);
    }
  };

  const handleCreatePublication = async (e: React.FormEvent) => {
    e.preventDefault();
    setPubModalError(null);
    if (!newPubTitle.trim() || !newPubContent.trim()) {
      setPubModalError('Preencha o título e o conteúdo integral da publicação.');
      return;
    }

    const contentTrimmed = newPubContent.trim();
    const safeExcerpt =
      newPubExcerpt.trim() ||
      (contentTrimmed.length > 140 ? `${contentTrimmed.slice(0, 137)}...` : contentTrimmed);
    const safeSlug = newPubTitle.trim().slice(0, 20).replace(/\s+/g, '_') || 'publicacao';

    setIsSubmittingPub(true);
    try {
      await addPublication({
        title: newPubTitle.trim(),
        type: newPubType,
        author: newPubAuthor.trim() || 'Redacção G-EL Records',
        date: formatPublicationDateTime(new Date()),
        readTime: '4 min de leitura',
        excerpt: safeExcerpt,
        content: contentTrimmed,
        coverImage: newPubCoverImage || EDITORIAL_IMAGE,
        downloadAllowed: newPubAllowDownload,
        pdfFileName: `${safeSlug}.pdf`,
        digitalPages: [contentTrimmed.slice(0, 15000)]
      });

      setNewPubTitle('');
      setNewPubExcerpt('');
      setNewPubContent('');
      setNewPubCoverImage('');
      setNewPubCoverError(null);
      setPubModalError(null);
      setShowAddPubModal(false);
      showPublishSuccess(
        'Publicação gravada na nuvem e já disponível para todos os visitantes.',
        'publicacoes'
      );
    } catch (err) {
      setPubModalError(formatCloudError(err, 'Não foi possível publicar na nuvem. Verifique os campos e tente novamente.'));
    } finally {
      setIsSubmittingPub(false);
    }
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookModalError(null);
    if (!newBookTitle.trim() || !newBookAuthor.trim()) {
      setBookModalError('Preencha o título e o autor da obra.');
      return;
    }

    const safeSynopsis = newBookSynopsis.trim() || 'Obra literária publicada pela G-EL Records.';
    const safeSample = (newBookSample.trim() || safeSynopsis).slice(0, 15000);
    const safeYear = newBookYear.trim().length >= 2 ? newBookYear.trim() : '2026';
    const safePages = Math.min(10000, Math.max(1, Number(newBookPages) || 120));

    setIsSubmittingBook(true);
    try {
      await addLibraryBook({
        title: newBookTitle.trim(),
        author: newBookAuthor.trim(),
        category: newBookCategory,
        isbn: newBookIsbn.trim() || '978-989-8123-00-0',
        year: safeYear,
        pages: safePages,
        synopsis: safeSynopsis,
        coverImage: newBookCoverImage || EDITORIAL_IMAGE,
        fullReadingAvailable: true,
        downloadAllowed: true,
        fileFormat: 'PDF',
        rightsNotice: 'Obra registada pela G-EL Records Editorial.',
        samplePages: [
          {
            title: 'Primeiro Capítulo / Trecho',
            content: safeSample
          }
        ]
      });

      setNewBookTitle('');
      setNewBookAuthor('');
      setNewBookSynopsis('');
      setNewBookSample('');
      setNewBookCoverImage('');
      setNewBookCoverError(null);
      setBookModalError(null);
      setShowAddBookModal(false);
      showPublishSuccess(
        'Livro publicado na Biblioteca Digital na nuvem e visível para todos os visitantes.',
        'biblioteca'
      );
    } catch (err) {
      setBookModalError(formatCloudError(err, 'Não foi possível adicionar a obra na nuvem. Tente novamente.'));
    } finally {
      setIsSubmittingBook(false);
    }
  };

  const handleCreateOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    setOpModalError(null);
    if (!newOpTitle.trim() || !newOpDescription.trim()) {
      setOpModalError('Preencha o título e a descrição da convocatória.');
      return;
    }

    const reqs = [newOpRequirement1, newOpRequirement2].filter(r => r.trim().length > 0);
    setIsSubmittingOp(true);
    try {
      await addOpportunity({
        title: newOpTitle.trim(),
        type: newOpType,
        deadline: newOpDeadline.trim() || '31 Dezembro 2026',
        status: 'aberto',
        description: newOpDescription.trim(),
        requirements: reqs.length > 0 ? reqs : ['Candidatura online formal com documentação comprovativa.'],
        benefits: newOpBenefits.trim() || 'Apoio de produção e divulgação institucional pela G-EL Records.',
        formFields: [
          { name: 'nome', label: 'Nome Completo', type: 'text', required: true },
          { name: 'email', label: 'E-mail', type: 'email', required: true },
          { name: 'telefone', label: 'Contacto Telefónico / WhatsApp', type: 'tel', required: true },
          { name: 'detalhes', label: 'Informações Adicionais ou Sinopse', type: 'textarea', required: false }
        ]
      });

      setNewOpTitle('');
      setNewOpDescription('');
      setNewOpBenefits('');
      setNewOpRequirement1('');
      setNewOpRequirement2('');
      setOpModalError(null);
      setShowAddOpModal(false);
      showPublishSuccess(
        'Convocatória publicada na nuvem e já disponível em Inscrições.',
        'inscricoes'
      );
    } catch (err) {
      setOpModalError(formatCloudError(err, 'Não foi possível criar a convocatória na nuvem.'));
    } finally {
      setIsSubmittingOp(false);
    }
  };

  const handleGenericImageUpload = async (
    file: File | undefined,
    onSuccess: (dataUrl: string, label: string) => void,
    onError: (msg: string | null) => void,
    setBusy?: (busy: boolean) => void
  ) => {
    onError(null);
    if (!file) return;

    const validation = isValidImageFile(file);
    if (!validation.valid) {
      onError(validation.error || 'Imagem inválida.');
      return;
    }

    try {
      setBusy?.(true);
      const dataUrl = await processImageFileToDataUrl(file);
      onSuccess(dataUrl, `${file.name} (${formatFileSize(file.size)})`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Não foi possível processar a imagem selecionada.');
    } finally {
      setBusy?.(false);
    }
  };

  const closePortfolioModal = () => {
    setShowAddPortfolioModal(false);
    setNewPortError(null);
  };

  const handleCreatePortfolioItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewPortError(null);

    if (!newPortTitle.trim() || !newPortClient.trim() || !newPortDescription.trim()) {
      setNewPortError('Preencha o título, o cliente e a descrição da publicidade ou projecto.');
      return;
    }

    const finalImage = newPortImageDataUrl || newPortImageUrlFallback.trim();
    if (!finalImage) {
      setNewPortError('Carregue uma foto da publicidade ou indique o link da imagem.');
      return;
    }

    const scopeItems = newPortScope
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const safeYear = newPortYear.trim().length >= 2 ? newPortYear.trim() : '2026';

    setIsSubmittingPort(true);
    try {
      await addPortfolioItem({
        title: newPortTitle.trim(),
        category: newPortCategory,
        client: newPortClient.trim(),
        year: safeYear,
        description: newPortDescription.trim(),
        image: finalImage,
        tags: [newPortCategory === 'publicidade' ? 'Publicidade com Foto' : newPortCategory, 'G-EL Records'],
        featured: true,
        scope: scopeItems.length > 0 ? scopeItems : ['Produção Publicitária', 'Direcção de Arte']
      });

      setNewPortTitle('');
      setNewPortClient('');
      setNewPortDescription('');
      setNewPortImageDataUrl('');
      setNewPortImageUrlFallback('');
      setNewPortImageMeta('');
      setNewPortError(null);
      setShowAddPortfolioModal(false);
      showPublishSuccess(
        'Publicidade com foto publicada na nuvem e já visível no Portfólio público.',
        'portfolio'
      );
    } catch (err) {
      setNewPortError(formatCloudError(err, 'Não foi possível publicar a fotografia na nuvem. Verifique a ligação e tente novamente.'));
    } finally {
      setIsSubmittingPort(false);
    }
  };

  const clearSelectedVideoFile = () => {
    if (newMediaVideoPreviewUrl) {
      URL.revokeObjectURL(newMediaVideoPreviewUrl);
    }
    setNewMediaVideoFile(null);
    setNewMediaVideoPreviewUrl('');
  };

  const closeMediaModal = () => {
    clearSelectedVideoFile();
    setNewMediaError(null);
    setShowAddMediaModal(false);
  };

  const handleVideoFileChange = async (file: File | undefined) => {
    setNewMediaError(null);
    if (!file) return;

    const validation = isValidVideoFile(file);
    if (!validation.valid) {
      setNewMediaError(validation.error || 'Ficheiro de vídeo inválido.');
      return;
    }

    if (newMediaVideoPreviewUrl) {
      URL.revokeObjectURL(newMediaVideoPreviewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    setNewMediaVideoFile(file);
    setNewMediaVideoPreviewUrl(previewUrl);
    setIsProcessingMedia(true);

    try {
      const meta = await extractVideoMetadata(file);
      if (meta.durationSeconds > 0) {
        setNewMediaDuration(formatVideoDuration(meta.durationSeconds));
      }
      if (meta.thumbnailDataUrl && !newMediaThumbnailDataUrl) {
        setNewMediaThumbnailDataUrl(meta.thumbnailDataUrl);
      }
    } finally {
      setIsProcessingMedia(false);
    }
  };

  const handleCreateMediaItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewMediaError(null);

    if (!newMediaTitle.trim() || !newMediaClient.trim() || !newMediaDescription.trim()) {
      setNewMediaError('Preencha o título, o cliente e a descrição do vídeo publicitário.');
      return;
    }

    const fallbackUrl = newMediaVideoUrlFallback.trim();
    if (!newMediaVideoFile && !fallbackUrl) {
      setNewMediaError('Carregue um ficheiro de vídeo publicitário ou indique o URL do vídeo.');
      return;
    }

    const safeYear = newMediaYear.trim().length >= 2 ? newMediaYear.trim() : '2026';

    setIsSubmittingMedia(true);
    try {
      const storedVideoUrl = newMediaVideoFile
        ? await uploadVideoToFirestore(newMediaVideoFile)
        : normalizeVideoEmbedUrl(fallbackUrl);

      await addMultimediaItem({
        title: newMediaTitle.trim(),
        category: newMediaCategory,
        duration: newMediaDuration.trim() || '0:30',
        videoUrl: storedVideoUrl,
        thumbnail: newMediaThumbnailDataUrl || AUDIOVISUAL_IMAGE,
        client: newMediaClient.trim(),
        releaseYear: safeYear,
        description: newMediaDescription.trim(),
        directorsNote: newMediaDirectorsNote.trim() || undefined,
        featured: true
      });

      clearSelectedVideoFile();
      setNewMediaTitle('');
      setNewMediaClient('');
      setNewMediaDuration('0:30');
      setNewMediaDescription('');
      setNewMediaDirectorsNote('');
      setNewMediaVideoUrlFallback('');
      setNewMediaThumbnailDataUrl('');
      setNewMediaError(null);
      setShowAddMediaModal(false);
      showPublishSuccess(
        'Vídeo publicitário publicado na nuvem e já disponível em Multimédia para todos os visitantes.',
        'multimedia'
      );
    } catch (err) {
      setNewMediaError(
        formatCloudError(err, 'Não foi possível enviar ou publicar o vídeo. Tente um ficheiro menor ou use um link directo.')
      );
    } finally {
      setIsSubmittingMedia(false);
    }
  };

  // 1. Login Screen (Firebase Auth: E-mail/Senha & Google Sign-In)
  if (!authReady) {
    return (
      <section className="py-24 bg-red-50 text-red-950 min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-red-200 border-t-4 border-t-red-600 rounded-xl p-8 text-center space-y-3 shadow-lg">
          <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center mx-auto shadow-sm">
            <Cloud className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-red-950">A verificar sessão administrativa...</h3>
          <p className="text-xs text-red-800/80">A ligar à base de dados na nuvem da G-EL Records.</p>
        </div>
      </section>
    );
  }

  if (!isAdminAuthenticated) {
    const displayedAuthError = localAuthError || authError;
    return (
      <section className="py-20 bg-red-50 text-red-950 min-h-[75vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-red-200 border-t-4 border-t-red-600 rounded-xl p-8 space-y-6 shadow-xl">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-red-950 tracking-tight">
              Painel Administrativo da G-EL Records
            </h3>
            <p className="text-xs text-red-800/80 leading-relaxed">
              Inicie sessão com o e-mail e senha autorizados ou com a conta Google da gerência para publicar conteúdos na nuvem.
            </p>
          </div>

          {displayedAuthError && (
            <div
              role="alert"
              className="p-3 bg-red-50 border border-red-300 text-red-700 text-xs rounded-lg flex items-start gap-2 font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{displayedAuthError}</span>
            </div>
          )}

          {emailFeedback && (
            <div
              role="status"
              className={`p-3 border text-xs rounded-lg flex items-start gap-2 font-medium ${
                emailFeedback.success
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-red-50 border-red-300 text-red-700'
              }`}
            >
              <CheckCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{emailFeedback.text}</span>
            </div>
          )}

          {adminAccessStatus === 'needs_email_verification' && authUser ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-red-50/70 border border-red-200 space-y-1.5 text-xs">
                <div className="font-bold text-red-950">Verificação de E-mail Pendente</div>
                <p className="text-red-800 leading-relaxed">
                  A conta <strong className="text-red-950">{authUser.email}</strong> iniciou sessão, mas o endereço de e-mail ainda precisa de ser verificado para publicar na nuvem.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleRefreshVerification()}
                disabled={isRefreshingVerification}
                className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshingVerification ? 'animate-spin' : ''}`} />
                <span>{isRefreshingVerification ? 'A confirmar...' : 'Já Verifiquei o E-mail'}</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleResendVerification()}
                  disabled={isResendingVerification}
                  className="py-2.5 px-3 bg-white hover:bg-red-50 disabled:opacity-60 text-red-700 border border-red-200 font-semibold text-xs rounded-lg transition-colors"
                >
                  {isResendingVerification ? 'A enviar...' : 'Reenviar E-mail'}
                </button>
                <button
                  type="button"
                  onClick={() => void logoutAdmin()}
                  className="py-2.5 px-3 bg-white hover:bg-red-50 text-red-700 border border-red-200 font-semibold text-xs rounded-lg transition-colors"
                >
                  Usar Outra Conta
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Mode Switch: Sign In vs Activate Password */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-red-50 border border-red-100 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setEmailAuthMode('signin');
                    setLocalAuthError(null);
                    setEmailFeedback(null);
                  }}
                  className={`py-2 px-3 rounded-md font-semibold transition-colors ${
                    emailAuthMode === 'signin'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-red-800 hover:bg-white'
                  }`}
                >
                  Entrar com Senha
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmailAuthMode('activate');
                    setLocalAuthError(null);
                    setEmailFeedback(null);
                  }}
                  className={`py-2 px-3 rounded-md font-semibold transition-colors ${
                    emailAuthMode === 'activate'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-red-800 hover:bg-white'
                  }`}
                >
                  Activar 1.º Acesso
                </button>
              </div>

              <form onSubmit={handleEmailPasswordSubmit} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label htmlFor="admin-login-email" className="text-red-950 font-semibold block">
                    E-mail Administrativo *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-red-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-login-email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="Introduza o e-mail administrativo"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 focus:border-red-600 focus:outline-none rounded-lg pl-9 pr-3 py-2.5 text-red-950 placeholder:text-red-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="admin-login-password" className="text-red-950 font-semibold block">
                      Senha de Acesso *
                    </label>
                    {emailAuthMode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => void handlePasswordReset()}
                        disabled={isSendingReset}
                        className="text-[11px] text-red-600 hover:text-red-800 font-semibold underline disabled:opacity-50"
                      >
                        {isSendingReset ? 'A enviar...' : 'Esqueci a senha'}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-red-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={emailAuthMode === 'activate' ? 'new-password' : 'current-password'}
                      required
                      placeholder="Introduza a sua senha"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-red-50/40 border border-red-200 focus:border-red-600 focus:outline-none rounded-lg pl-9 pr-10 py-2.5 text-red-950 placeholder:text-red-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-red-600 hover:text-red-800"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {emailAuthMode === 'activate' && (
                  <p className="text-[11px] text-red-800/85 bg-red-50/70 border border-red-100 rounded-md p-2.5 leading-relaxed">
                    Use esta opção se a conta autorizada ainda não definiu uma senha no Firebase. Será enviado um link de verificação para o e-mail indicado.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {isLoggingIn
                      ? 'A autenticar...'
                      : emailAuthMode === 'activate'
                        ? 'Activar Acesso com E-mail e Senha'
                        : 'Entrar com E-mail e Senha'}
                  </span>
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-red-100" />
                <span className="shrink mx-3 text-[10px] font-mono uppercase tracking-wider text-red-500">
                  ou continuar com
                </span>
                <div className="flex-grow border-t border-red-100" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="w-full py-3 px-4 bg-white hover:bg-red-50 disabled:opacity-60 text-red-700 border border-red-300 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow-xs flex items-center justify-center gap-2.5"
              >
                <ShieldCheck className="w-4 h-4 text-red-600" />
                <span>{isLoggingIn ? 'A autenticar com Google...' : 'Entrar com Conta Google da Gerência'}</span>
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-red-100 space-y-1.5 text-[11px] text-red-800/80 text-center">
            <div className="font-mono text-red-700 font-semibold">
              Acesso restrito às contas autorizadas da gerência.
            </div>
            <div>
              Tudo o que publicar aqui fica gravado na nuvem para todos os visitantes em tempo real.
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. Authenticated Admin View
  return (
    <section className="py-12 bg-red-50 text-red-950 min-h-screen border-b border-red-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Control Bar */}
        <div className="bg-white border border-red-200 border-l-4 border-l-red-600 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-600 text-white flex items-center justify-center font-black shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-red-950">Painel Administrativo da Agência</h2>
                <span className="bg-red-50 text-red-700 border border-red-200 font-mono text-[10px] font-bold px-2 py-0.5 rounded inline-flex items-center gap-1">
                  <Cloud className="w-3 h-3 text-red-600" />
                  <span>{isCatalogSyncing ? 'A sincronizar...' : 'Nuvem Activa'}</span>
                </span>
              </div>
              <p className="text-xs text-red-800/80">
                Sessão autenticada: <strong className="text-red-950">{authUser?.email || 'Administrador'}</strong> · As alterações ficam visíveis para todos os utilizadores.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportBackup}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-red-50 text-red-700 text-xs font-mono font-semibold rounded-lg border border-red-200 transition-colors"
              title="Descarregar ficheiro JSON com todos os dados actuais"
            >
              <Download className="w-3.5 h-3.5 text-red-600" />
              <span>Backup JSON</span>
            </button>

            <button
              onClick={() => void logoutAdmin()}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Terminar Sessão</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs for CMS */}
        <div className="flex flex-wrap items-center gap-1.5 bg-red-50/70 p-1.5 rounded-xl border border-red-100">
          {[
            { id: 'dashboard', label: 'Visão Geral', icon: Sparkles },
            { id: 'publicacoes', label: `Publicações (${publications.length})`, icon: FileText },
            { id: 'biblioteca', label: `Biblioteca (${library.length})`, icon: BookOpen },
            { id: 'portfolio', label: `Portfólio (${portfolio.length})`, icon: Briefcase },
            { id: 'multimedia', label: `Multimédia (${multimedia.length})`, icon: Film },
            { id: 'inscricoes', label: `Inscrições (${registrations.length})`, icon: Users },
            { id: 'orcamentos', label: `Orçamentos & Consultas (${quotes.length})`, icon: MessageSquare },
            { id: 'doacoes', label: `Doações (${donations.length})`, icon: Heart },
            { id: 'seguranca', label: 'Segurança & Cópias', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-red-600 text-white font-bold shadow-xs'
                    : 'text-red-800 hover:text-red-600 hover:bg-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Cloud Publish Confirmation Banner */}
        {publishBanner && (
          <div
            role="status"
            className="bg-red-50/70 text-red-950 border border-red-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              <CheckCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{publishBanner.message}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigateTo(publishBanner.section)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors"
              >
                <span>Ver na Página Pública</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPublishBanner(null)}
                aria-label="Fechar aviso de publicação"
                className="p-1.5 text-red-700 hover:text-red-950 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="bg-red-50 text-red-800 border border-red-300 rounded-xl p-4 flex items-center justify-between gap-3 text-xs font-medium"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Fechar erro"
              className="p-1 text-red-700 hover:text-red-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: VISÃO GERAL */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl border border-red-200 border-t-4 border-t-red-600 space-y-2 shadow-xs">
                <div className="text-xs font-mono text-red-600 font-semibold uppercase">Publicações Activas</div>
                <div className="text-3xl font-bold font-mono-nums text-red-950">{publications.length}</div>
                <div className="text-[11px] text-red-800/75">Notícias, artigos e jornais</div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-red-200 border-t-4 border-t-red-600 space-y-2 shadow-xs">
                <div className="text-xs font-mono text-red-600 font-semibold uppercase">Biblioteca Digital</div>
                <div className="text-3xl font-bold font-mono-nums text-red-950">{library.length}</div>
                <div className="text-[11px] text-red-800/75">Livros e ensaios registados</div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-red-200 border-t-4 border-t-red-600 space-y-2 shadow-xs">
                <div className="text-xs font-mono text-red-600 font-semibold uppercase">Inscrições Recebidas</div>
                <div className="text-3xl font-bold font-mono-nums text-red-950">{registrations.length}</div>
                <div className="text-[11px] text-red-800/75">Candidatos a editais e concursos</div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-red-200 border-t-4 border-t-red-600 space-y-2 shadow-xs">
                <div className="text-xs font-mono text-red-600 font-semibold uppercase">Pedidos de Orçamento</div>
                <div className="text-3xl font-bold font-mono-nums text-red-950">{quotes.length}</div>
                <div className="text-[11px] text-red-800/75">Solicitações comerciais no funil</div>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-red-200 space-y-4 shadow-xs">
              <h3 className="text-base font-bold text-red-950">Acções Rápidas de Gestão</h3>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setNewPortCategory('publicidade');
                    setShowAddPortfolioModal(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Carregar Publicidade com Foto</span>
                </button>

                <button
                  onClick={() => {
                    setNewMediaCategory('spot');
                    setShowAddMediaModal(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
                >
                  <Video className="w-4 h-4" />
                  <span>Carregar Vídeo Publicitário</span>
                </button>

                <button
                  onClick={() => setShowAddPubModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-red-50 text-red-700 font-semibold text-xs rounded-lg border border-red-200 transition-colors"
                >
                  <Plus className="w-4 h-4 text-red-600" />
                  <span>Publicar Notícia / Artigo</span>
                </button>

                <button
                  onClick={() => setShowAddBookModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-red-50 text-red-700 font-semibold text-xs rounded-lg border border-red-200 transition-colors"
                >
                  <Plus className="w-4 h-4 text-red-600" />
                  <span>Inserir Livro na Biblioteca</span>
                </button>

                <button
                  onClick={() => setShowAddOpModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-red-50 text-red-700 font-semibold text-xs rounded-lg border border-red-200 transition-colors"
                >
                  <Plus className="w-4 h-4 text-red-600" />
                  <span>Criar Convocatória / Edital</span>
                </button>

                <button
                  onClick={handleExportBackup}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-800 font-semibold text-xs rounded-lg border border-red-200 transition-colors"
                >
                  <Download className="w-4 h-4 text-red-600" />
                  <span>Exportar Cópia de Segurança</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PUBLICAÇÕES */}
        {activeTab === 'publicacoes' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-red-950">Gestão de Publicações & Notícias</h3>
                <p className="text-xs text-red-800/80">Adicione, edite ou remova conteúdos editoriais e reportagens.</p>
              </div>
              <button
                onClick={() => setShowAddPubModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Publicação</span>
              </button>
            </div>

            <div className="bg-white rounded-xl border border-red-200 overflow-hidden shadow-xs">
              <div className="divide-y divide-red-100">
                {publications.map((pub) => (
                  <div key={pub.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-red-50/40 transition-colors">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-mono text-red-700/80">
                        <span className="text-red-600 font-semibold uppercase">{pub.type}</span>
                        <span aria-hidden="true">·</span>
                        <span>{resolvePublicationDisplayDate(pub)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{pub.author}</span>
                      </div>
                      <h4 className="text-sm font-bold text-red-950">{pub.title}</h4>
                      <p className="text-xs text-red-800/80 line-clamp-1">{pub.excerpt}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => void runAdminMutation(() => deletePublication(pub.id), 'Erro ao eliminar publicação.')}
                        className="p-2 text-red-600 hover:text-white rounded-lg hover:bg-red-600 transition-colors"
                        title="Eliminar publicação"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BIBLIOTECA DIGITAL */}
        {activeTab === 'biblioteca' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-red-950">Gestão da Biblioteca Digital</h3>
                <p className="text-xs text-red-800/80">Controlo de livros, antologias, fichas ISBN e direitos autorais.</p>
              </div>
              <button
                onClick={() => setShowAddBookModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar Obra</span>
              </button>
            </div>

            <div className="bg-white rounded-xl border border-red-200 overflow-hidden shadow-xs">
              <div className="divide-y divide-red-100">
                {library.map((b) => (
                  <div key={b.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-red-50/40 transition-colors">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-mono text-red-700/80">
                        <span className="text-red-600 uppercase font-semibold">{b.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>ISBN: {b.isbn}</span>
                        <span aria-hidden="true">·</span>
                        <span>{b.year} ({b.pages} págs)</span>
                      </div>
                      <h4 className="text-sm font-bold text-red-950">{b.title}</h4>
                      <div className="text-xs text-red-800 font-medium">Autor: {b.author}</div>
                      <p className="text-xs text-red-800/75 line-clamp-1">{b.synopsis}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => void runAdminMutation(() => deleteLibraryBook(b.id), 'Erro ao remover obra da biblioteca.')}
                        className="p-2 text-red-600 hover:text-white rounded-lg hover:bg-red-600 transition-colors"
                        title="Remover do catálogo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PORTFÓLIO & PUBLICIDADE COM FOTO */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-red-950">Portfólio & Publicidade com Foto</h3>
                <p className="text-xs text-red-800/80">Carregue fotografias publicitárias, cartazes, capas e projectos visuais.</p>
              </div>
              <button
                onClick={() => {
                  setNewPortCategory('publicidade');
                  setShowAddPortfolioModal(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors self-start sm:self-auto shadow-xs"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Nova Publicidade com Foto</span>
              </button>
            </div>

            <div className="bg-white rounded-xl border border-red-200 overflow-hidden divide-y divide-red-100 shadow-xs">
              {portfolio.map((p) => (
                <div key={p.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-red-50/40 transition-colors">
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-16 h-12 rounded object-cover border border-red-200 shrink-0 bg-red-50"
                      referrerPolicy="no-referrer"
                    />
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-mono text-red-700/80">
                        <span className="text-red-600 font-semibold uppercase">
                          {p.category === 'publicidade' ? 'Publicidade com Foto' : p.category}
                        </span>{' '}
                        · {p.year} · Cliente: {p.client}
                      </div>
                      <h4 className="text-sm font-bold text-red-950 truncate">{p.title}</h4>
                      <p className="text-xs text-red-800/80 line-clamp-1">{p.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => void runAdminMutation(() => deletePortfolioItem(p.id), 'Erro ao eliminar projecto do portfólio.')}
                    aria-label={`Eliminar projecto ${p.title}`}
                    title="Eliminar projecto"
                    className="p-2 text-red-600 hover:text-white rounded-lg hover:bg-red-600 shrink-0 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: MULTIMÉDIA & VÍDEOS PUBLICITÁRIOS */}
        {activeTab === 'multimedia' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-red-950">Vídeos Publicitários & Multimédia</h3>
                <p className="text-xs text-red-800/80">Carregue vídeos publicitários (MP4/WebM/MOV), spots, filmes institucionais e documentários.</p>
              </div>
              <button
                onClick={() => {
                  setNewMediaCategory('spot');
                  setShowAddMediaModal(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors self-start sm:self-auto shadow-xs"
              >
                <Video className="w-4 h-4" />
                <span>Novo Vídeo Publicitário</span>
              </button>
            </div>

            <div className="bg-white rounded-xl border border-red-200 overflow-hidden divide-y divide-red-100 shadow-xs">
              {multimedia.map((m) => (
                <div key={m.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-red-50/40 transition-colors">
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={m.thumbnail}
                      alt={m.title}
                      className="w-16 h-12 rounded object-cover border border-red-200 shrink-0 bg-red-50"
                      referrerPolicy="no-referrer"
                    />
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-red-700/80">
                        <span className="text-red-600 font-semibold uppercase">
                          {m.category === 'spot' ? 'Vídeo Publicitário / Spot' : m.category}
                        </span>
                        <span>· {m.duration} · {m.releaseYear}</span>
                        <span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded border border-red-200 text-[10px]">
                          {isFsMediaRef(m.videoUrl)
                            ? 'Vídeo na Nuvem'
                            : m.videoUrl.startsWith('/videos/') || m.videoUrl.startsWith('/api/media/') || isIdbMediaRef(m.videoUrl)
                              ? 'Vídeo Carregado'
                              : 'Link Externo'}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-red-950 truncate">{m.title}</h4>
                      <div className="text-xs text-red-800/80">Cliente: {m.client}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => void runAdminMutation(() => deleteMultimediaItem(m.id), 'Erro ao eliminar vídeo.')}
                    aria-label={`Eliminar vídeo ${m.title}`}
                    title="Eliminar vídeo"
                    className="p-2 text-red-600 hover:text-white rounded-lg hover:bg-red-600 shrink-0 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: INSCRIÇÕES & EDITAIS */}
        {activeTab === 'inscricoes' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-red-950">Convocatórias & Editais Activos</h3>
                  <p className="text-xs text-red-800/80">Oportunidades em aberto para recepção de candidaturas.</p>
                </div>
                <button
                  onClick={() => setShowAddOpModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova Convocatória</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {opportunities.map(op => (
                  <div key={op.id} className="bg-white border border-red-200 p-4 rounded-xl space-y-2 shadow-xs">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-red-600 font-bold uppercase">{op.type}</span>
                      <button
                        onClick={() => void runAdminMutation(() => deleteOpportunity(op.id), 'Erro ao eliminar convocatória.')}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="font-bold text-sm text-red-950">{op.title}</div>
                    <div className="text-xs text-red-800/80">Prazo: {op.deadline}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-red-100">
              <div>
                <h3 className="text-lg font-bold text-red-950">Candidaturas & Inscrições Recebidas ({registrations.length})</h3>
                <p className="text-xs text-red-800/80">Candidatos que submeteram formulários através do website.</p>
              </div>

              <div className="bg-white rounded-xl border border-red-200 overflow-hidden divide-y divide-red-100 shadow-xs">
                {registrations.length === 0 ? (
                  <div className="p-8 text-center text-xs text-red-700/80">
                    Nenhuma inscrição recebida até ao momento.
                  </div>
                ) : (
                  registrations.map(reg => (
                    <div key={reg.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-mono">
                          <span className="text-red-600 font-bold">CÓDIGO: {reg.id}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-red-700/80">{reg.submittedAt}</span>
                        </div>
                        <div className="text-sm font-bold text-red-950">{reg.candidateName}</div>
                        <div className="text-xs text-red-800/80">
                          {reg.candidateEmail} · Tel: {reg.candidatePhone}
                        </div>
                        <div className="text-xs text-red-900">
                          <strong>Concurso/Edital:</strong> {reg.opportunityTitle}
                        </div>
                        {reg.formData && Object.keys(reg.formData).length > 0 && (
                          <div className="p-2.5 bg-red-50/60 rounded text-xs text-red-900 space-y-1 border border-red-100">
                            {Object.entries(reg.formData).map(([k, v]) => (
                              <div key={k}>
                                <strong className="text-red-950">{k}:</strong> {String(v)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={reg.status}
                          onChange={(e) =>
                            void runAdminMutation(
                              () => updateRegistrationStatus(reg.id, e.target.value as any),
                              'Erro ao actualizar estado da inscrição.'
                            )
                          }
                          className="bg-red-50/50 border border-red-200 rounded-lg px-2.5 py-1.5 text-xs text-red-950"
                        >
                          <option value="pendente">Pendente</option>
                          <option value="em_analise">Em Análise</option>
                          <option value="aprovado">Aprovado</option>
                          <option value="rejeitado">Rejeitado</option>
                        </select>

                        <button
                          onClick={() => void runAdminMutation(() => deleteRegistration(reg.id), 'Erro ao eliminar inscrição.')}
                          className="p-1.5 text-red-600 hover:text-red-800"
                          title="Eliminar candidatura"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: ORÇAMENTOS & CONSULTAS RECEBIDAS */}
        {activeTab === 'orcamentos' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-red-950">Orçamentos &amp; Consultas Marcadas ({quotes.length})</h3>
              <p className="text-xs text-red-800/80">Pedidos comerciais do formulário de contactos e consultas agendadas pelo Assistente Virtual.</p>
            </div>

            <div className="bg-white rounded-xl border border-red-200 overflow-hidden divide-y divide-red-100 shadow-xs">
              {quotes.map(q => {
                const isConsultation = q.serviceType.startsWith('Consulta:');
                return (
                <div key={q.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="text-red-600 font-bold">{q.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-red-700/80">{q.submittedAt}</span>
                      {isConsultation && (
                        <span className="bg-red-600 text-white font-bold text-[10px] px-2 py-0.5 rounded uppercase tracking-wider">
                          Consulta Marcada
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-red-950">
                      {q.clientName} {q.organization ? `(${q.organization})` : ''}
                    </div>
                    <div className="text-xs text-red-800/80">
                      {q.clientEmail} · {q.clientPhone}
                    </div>
                    <div className="text-xs text-red-900">
                      <strong>Serviço:</strong> {q.serviceType} · <strong>{isConsultation ? 'Modalidade' : 'Escala'}:</strong> {q.budgetRange} · <strong>{isConsultation ? 'Data/Hora' : 'Prazo'}:</strong> {q.timeline}
                    </div>
                    <div className="p-3 bg-red-50/60 rounded text-xs text-red-950 border border-red-100 whitespace-pre-line">
                      {q.description}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={q.status}
                      onChange={(e) =>
                        void runAdminMutation(
                          () => updateQuoteStatus(q.id, e.target.value as any),
                          'Erro ao actualizar estado do orçamento.'
                        )
                      }
                      className="bg-red-50/50 border border-red-200 rounded-lg px-2.5 py-1.5 text-xs text-red-950"
                    >
                      <option value="novo">Novo</option>
                      <option value="em_contacto">Em Contacto</option>
                      <option value="respondido">Respondido</option>
                    </select>

                    <button
                      onClick={() => void runAdminMutation(() => deleteQuoteRequest(q.id), 'Erro ao eliminar pedido de orçamento.')}
                      className="p-1.5 text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 8: DOAÇÕES & APOIOS */}
        {activeTab === 'doacoes' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-red-950">Apoios & Doações para a Equipa ({donations.length})</h3>
              <p className="text-xs text-red-800/80">Contribuições registadas por apoiantes através do botão de doação no topo do site.</p>
            </div>

            <div className="bg-white rounded-xl border border-red-200 overflow-hidden divide-y divide-red-100 shadow-xs">
              {donations.length === 0 ? (
                <div className="p-8 text-center text-xs text-red-700/80">
                  Nenhuma doação registada até ao momento.
                </div>
              ) : (
                donations.map(d => (
                  <div key={d.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="text-red-600 font-bold">{d.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-red-700/80">{d.submittedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-red-950 font-bold tabular-nums">{formatDonationAmount(d.amount, d.currency)}</span>
                      </div>
                      <div className="text-sm font-bold text-red-950">{d.donorName}</div>
                      <div className="text-xs text-red-800/80">
                        {d.donorContact}{d.donorEmail ? ` · ${d.donorEmail}` : ''}
                      </div>
                      <div className="text-xs text-red-900">
                        <strong>Meio:</strong> {DONATION_METHOD_LABELS[d.method]} · <strong>Área:</strong> {d.purpose}
                      </div>
                      {d.message && (
                        <div className="p-3 bg-red-50/60 rounded text-xs text-red-950 border border-red-100">
                          "{d.message}"
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={d.status}
                        onChange={(e) =>
                          void runAdminMutation(
                            () => updateDonationStatus(d.id, e.target.value as any),
                            'Erro ao actualizar estado da doação.'
                          )
                        }
                        aria-label={`Estado da doação ${d.id}`}
                        className="bg-red-50/50 border border-red-200 rounded-lg px-2.5 py-1.5 text-xs text-red-950"
                      >
                        <option value="pendente">Pendente</option>
                        <option value="confirmado">Confirmado</option>
                        <option value="agradecido">Agradecido</option>
                      </select>

                      <button
                        onClick={() => void runAdminMutation(() => deleteDonation(d.id), 'Erro ao eliminar registo de doação.')}
                        className="p-1.5 text-red-600 hover:text-red-800"
                        title="Eliminar registo de doação"
                        aria-label={`Eliminar doação ${d.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 9: SEGURANÇA E CÓPIAS DE SEGURANÇA */}
        {activeTab === 'seguranca' && (
          <div className="space-y-8 max-w-3xl">
            
            {backupMessage && (
              <div className={`p-4 rounded-lg text-xs flex items-center gap-2 border ${
                backupMessage.success
                  ? 'bg-red-50/70 border-red-200 text-red-900 font-semibold'
                  : 'bg-red-50 border-red-400 text-red-700 font-semibold'
              }`}>
                {backupMessage.success ? <CheckCircle className="w-4 h-4 text-red-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
                <span>{backupMessage.text}</span>
              </div>
            )}

            {/* Cloud Auth Info Card */}
            <div className="bg-white border border-red-200 rounded-xl p-6 sm:p-8 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 text-red-950 font-bold text-base">
                <Cloud className="w-5 h-5 text-red-600" />
                <h4>Autenticação na Nuvem & Controlo de Acesso</h4>
              </div>
              <p className="text-xs text-red-800/85 leading-relaxed">
                O painel utiliza autenticação Firebase (E-mail/Senha e Google) associada às regras de segurança da base de dados na nuvem. Todas as publicações, fotos, vídeos e obras literárias guardados aqui ficam automaticamente sincronizados para todos os utilizadores.
              </p>

              <div className="p-4 bg-red-50/60 border border-red-200 rounded-lg space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-red-700">Sessão actual:</span>
                  <span className="font-mono font-bold text-red-950">{authUser?.email || '—'}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-red-700">Controlo de acesso:</span>
                  <span className="font-mono text-red-900 text-right">Restrito à gerência autorizada (oculto)</span>
                </div>
              </div>
            </div>

            {/* Full Backup Download & Restore */}
            <div className="bg-white border border-red-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-xs">
              <div className="flex items-center gap-2 text-red-950 font-bold text-base">
                <Download className="w-5 h-5 text-red-600" />
                <h4>Mecanismos de Cópia de Segurança (Backup & Restore)</h4>
              </div>
              <p className="text-xs text-red-800/85 leading-relaxed">
                Exporte todo o conteúdo do website (livros, notícias, projectos, inscrições de candidatos e mensagens) para um ficheiro JSON estruturado no seu computador. Pode restaurá-lo para a nuvem a qualquer momento.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={handleExportBackup}
                  className="p-4 bg-red-50/50 border border-red-200 hover:border-red-600 rounded-lg text-left space-y-2 group transition-all"
                >
                  <div className="flex items-center gap-2 text-red-700 font-bold text-xs uppercase">
                    <Download className="w-4 h-4 text-red-600" />
                    <span>Descarregar Backup Completo</span>
                  </div>
                  <p className="text-[11px] text-red-800/80">
                    Gera um ficheiro .json com todos os registos actuais.
                  </p>
                </button>

                <label className="p-4 bg-red-50/50 border border-red-200 hover:border-red-600 rounded-lg text-left space-y-2 cursor-pointer transition-all relative">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportBackup}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex items-center gap-2 text-red-700 font-bold text-xs uppercase">
                    <Upload className="w-4 h-4 text-red-600" />
                    <span>Restaurar a Partir de Ficheiro</span>
                  </div>
                  <p className="text-[11px] text-red-800/80">
                    Carregue uma cópia prévia para repor os conteúdos na nuvem.
                  </p>
                </label>
              </div>

              {/* Reset to defaults */}
              <div className="pt-4 border-t border-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-red-800/85">
                  Deseja repor todos os dados originais de demonstração da G-EL Records na nuvem?
                </div>
                {confirmReset ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isResetting}
                      onClick={() => void handleConfirmReset()}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold text-xs rounded-lg transition-colors"
                    >
                      {isResetting ? 'A repor...' : 'Confirmar Reposição'}
                    </button>
                    <button
                      type="button"
                      disabled={isResetting}
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 bg-white hover:bg-red-50 text-red-700 border border-red-200 text-xs rounded-lg transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="px-3 py-1.5 bg-white hover:bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-red-600" />
                    <span>Repor Dados Originais</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Modal: Add Publication */}
      {showAddPubModal && (
        <div className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-red-950 border border-red-200 rounded-xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-red-100 pb-3">
              <h4 className="text-base font-bold text-red-950">Criar Nova Publicação</h4>
              <button onClick={() => setShowAddPubModal(false)} className="text-red-600 hover:text-red-950">✕</button>
            </div>

            <form onSubmit={handleCreatePublication} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Título da Publicação *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: G-EL Records apoia publicação de nova antologia..."
                  value={newPubTitle}
                  onChange={(e) => setNewPubTitle(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">Tipo de Publicação</label>
                  <select
                    value={newPubType}
                    onChange={(e) => setNewPubType(e.target.value as any)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  >
                    <option value="noticia">Notícia</option>
                    <option value="reportagem">Reportagem</option>
                    <option value="artigo">Artigo</option>
                    <option value="jornal_digital">Jornal Digital</option>
                    <option value="revista_digital">Revista Digital</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">Autor</label>
                  <input
                    type="text"
                    value={newPubAuthor}
                    onChange={(e) => setNewPubAuthor(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Excerto / Resumo</label>
                <input
                  type="text"
                  placeholder="Resumo em 1 ou 2 frases..."
                  value={newPubExcerpt}
                  onChange={(e) => setNewPubExcerpt(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Conteúdo Integral *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Escreva o texto completo da notícia ou artigo..."
                  value={newPubContent}
                  onChange={(e) => setNewPubContent(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pub-cover-upload" className="text-red-950 font-semibold block">
                  Foto de Capa (Opcional)
                </label>
                <input
                  id="pub-cover-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleGenericImageUpload(
                      file,
                      (dataUrl) => setNewPubCoverImage(dataUrl),
                      setNewPubCoverError
                    );
                  }}
                  className="w-full text-xs text-red-900 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-red-100 file:text-red-700 hover:file:bg-red-200"
                />
                {newPubCoverError && (
                  <p className="text-[11px] text-red-600 font-medium">{newPubCoverError}</p>
                )}
                {newPubCoverImage && (
                  <div className="flex items-center gap-3 pt-1">
                    <img src={newPubCoverImage} alt="Pré-visualização da capa" className="w-16 h-12 rounded object-cover border border-red-200" />
                    <button
                      type="button"
                      onClick={() => setNewPubCoverImage('')}
                      className="text-[11px] text-red-700 underline"
                    >
                      Remover foto
                    </button>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-red-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newPubAllowDownload}
                  onChange={(e) => setNewPubAllowDownload(e.target.checked)}
                  className="rounded accent-red-600"
                />
                <span>Permitir descarregamento de cópia pelo público</span>
              </label>

              {pubModalError && (
                <div className="p-2.5 bg-red-50 border border-red-300 text-red-700 rounded flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{pubModalError}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-red-100">
                <button
                  type="button"
                  onClick={() => {
                    setPubModalError(null);
                    setShowAddPubModal(false);
                  }}
                  className="px-4 py-2 text-red-700 hover:text-red-950"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPub}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold rounded"
                >
                  {isSubmittingPub ? 'A publicar...' : 'Publicar Agora'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Book */}
      {showAddBookModal && (
        <div className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-red-950 border border-red-200 rounded-xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-red-100 pb-3">
              <h4 className="text-base font-bold text-red-950">Inserir Nova Obra na Biblioteca</h4>
              <button onClick={() => setShowAddBookModal(false)} className="text-red-600 hover:text-red-950">✕</button>
            </div>

            <form onSubmit={handleCreateBook} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Título do Livro / Obra *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Canto das Marés e Outras Elegias"
                  value={newBookTitle}
                  onChange={(e) => setNewBookTitle(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">Autor(es) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Nome do Autor..."
                    value={newBookAuthor}
                    onChange={(e) => setNewBookAuthor(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">Categoria</label>
                  <select
                    value={newBookCategory}
                    onChange={(e) => setNewBookCategory(e.target.value as any)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  >
                    <option value="livro">Livro</option>
                    <option value="antologia">Antologia</option>
                    <option value="revista_literaria">Revista Literária</option>
                    <option value="ensaio">Ensaio</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">ISBN</label>
                  <input
                    type="text"
                    value={newBookIsbn}
                    onChange={(e) => setNewBookIsbn(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">Ano</label>
                  <input
                    type="text"
                    value={newBookYear}
                    onChange={(e) => setNewBookYear(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">Páginas</label>
                  <input
                    type="number"
                    value={newBookPages}
                    onChange={(e) => setNewBookPages(Number(e.target.value))}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Sinopse da Obra</label>
                <textarea
                  rows={2}
                  placeholder="Breve descrição da obra..."
                  value={newBookSynopsis}
                  onChange={(e) => setNewBookSynopsis(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Excerto para Leitura Online</label>
                <textarea
                  rows={3}
                  placeholder="Texto do primeiro capítulo ou amostra..."
                  value={newBookSample}
                  onChange={(e) => setNewBookSample(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="book-cover-upload" className="text-red-950 font-semibold block">
                  Foto da Capa do Livro (Opcional)
                </label>
                <input
                  id="book-cover-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleGenericImageUpload(
                      file,
                      (dataUrl) => setNewBookCoverImage(dataUrl),
                      setNewBookCoverError
                    );
                  }}
                  className="w-full text-xs text-red-900 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-red-100 file:text-red-700 hover:file:bg-red-200"
                />
                {newBookCoverError && (
                  <p className="text-[11px] text-red-600 font-medium">{newBookCoverError}</p>
                )}
                {newBookCoverImage && (
                  <div className="flex items-center gap-3 pt-1">
                    <img src={newBookCoverImage} alt="Pré-visualização da capa do livro" className="w-16 h-12 rounded object-cover border border-red-200" />
                    <button
                      type="button"
                      onClick={() => setNewBookCoverImage('')}
                      className="text-[11px] text-red-700 underline"
                    >
                      Remover foto
                    </button>
                  </div>
                )}
              </div>

              {bookModalError && (
                <div className="p-2.5 bg-red-50 border border-red-300 text-red-700 rounded flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{bookModalError}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-red-100">
                <button
                  type="button"
                  onClick={() => {
                    setBookModalError(null);
                    setShowAddBookModal(false);
                  }}
                  className="px-4 py-2 text-red-700 hover:text-red-950"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBook}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold rounded"
                >
                  {isSubmittingBook ? 'A guardar...' : 'Adicionar ao Acervo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Opportunity */}
      {showAddOpModal && (
        <div className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-red-950 border border-red-200 rounded-xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-red-100 pb-3">
              <h4 className="text-base font-bold text-red-950">Criar Nova Convocatória / Edital</h4>
              <button onClick={() => setShowAddOpModal(false)} className="text-red-600 hover:text-red-950">✕</button>
            </div>

            <form onSubmit={handleCreateOpportunity} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Título da Convocatória *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Concurso de Fotografia Cultural 2026"
                  value={newOpTitle}
                  onChange={(e) => setNewOpTitle(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">Tipo</label>
                  <select
                    value={newOpType}
                    onChange={(e) => setNewOpType(e.target.value as any)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  >
                    <option value="concurso">Concurso</option>
                    <option value="formacao">Formação</option>
                    <option value="casting">Casting</option>
                    <option value="festival">Festival</option>
                    <option value="edital">Edital</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-red-950 font-semibold">Data Limite</label>
                  <input
                    type="text"
                    value={newOpDeadline}
                    onChange={(e) => setNewOpDeadline(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Descrição do Edital *</label>
                <textarea
                  rows={2}
                  required
                  value={newOpDescription}
                  onChange={(e) => setNewOpDescription(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="space-y-1">
                <label className="text-red-950 font-semibold">Prémio ou Benefícios</label>
                <input
                  type="text"
                  placeholder="Ex: Prémio de 100.000 MT e publicação oficial..."
                  value={newOpBenefits}
                  onChange={(e) => setNewOpBenefits(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Requisito 1 (ex: Idade entre 18 e 35)"
                  value={newOpRequirement1}
                  onChange={(e) => setNewOpRequirement1(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-1.5 text-red-950"
                />
                <input
                  type="text"
                  placeholder="Requisito 2 (ex: Residente em Moçambique)"
                  value={newOpRequirement2}
                  onChange={(e) => setNewOpRequirement2(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-1.5 text-red-950"
                />
              </div>

              {opModalError && (
                <div className="p-2.5 bg-red-50 border border-red-300 text-red-700 rounded flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{opModalError}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-red-100">
                <button
                  type="button"
                  onClick={() => {
                    setOpModalError(null);
                    setShowAddOpModal(false);
                  }}
                  className="px-4 py-2 text-red-700 hover:text-red-950"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOp}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold rounded"
                >
                  {isSubmittingOp ? 'A criar...' : 'Criar Convocatória'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Portfolio / Publicidade com Foto */}
      {showAddPortfolioModal && (
        <div className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-add-photo-ad-title"
            className="bg-white text-red-950 border border-red-200 rounded-xl max-w-xl w-full p-6 space-y-4 shadow-2xl my-8"
          >
            <div className="flex items-center justify-between border-b border-red-100 pb-3">
              <div className="flex items-center gap-2">
                <ImagePlus className="w-5 h-5 text-red-600" />
                <h4 id="modal-add-photo-ad-title" className="text-base font-bold text-red-950">
                  Carregar Publicidade com Foto / Portfólio
                </h4>
              </div>
              <button
                type="button"
                onClick={closePortfolioModal}
                aria-label="Fechar modal de publicidade com foto"
                className="p-1 text-red-600 hover:text-red-950 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePortfolioItem} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label htmlFor="port-title" className="text-red-950 font-semibold block">
                  Título da Campanha / Projecto *
                </label>
                <input
                  id="port-title"
                  type="text"
                  required
                  placeholder="Ex: Campanha Visual de Lançamento — Café da Zambézia"
                  value={newPortTitle}
                  onChange={(e) => setNewPortTitle(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="port-category" className="text-red-950 font-semibold block">
                    Categoria
                  </label>
                  <select
                    id="port-category"
                    value={newPortCategory}
                    onChange={(e) => setNewPortCategory(e.target.value as PortfolioItem['category'])}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  >
                    <option value="publicidade">Publicidade com Foto</option>
                    <option value="cartazes">Cartazes</option>
                    <option value="capas">Capas & Design</option>
                    <option value="revistas_jornais">Revistas e Jornais</option>
                    <option value="livros">Livros Maquetizados</option>
                    <option value="audiovisual">Audiovisual & Spots</option>
                    <option value="cultural">Projectos Culturais</option>
                  </select>
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="port-client" className="text-red-950 font-semibold block">
                    Cliente / Marca *
                  </label>
                  <input
                    id="port-client"
                    type="text"
                    required
                    placeholder="Ex: Empresa ABC"
                    value={newPortClient}
                    onChange={(e) => setNewPortClient(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>

                <div className="space-y-1 sm:col-span-1">
                  <label htmlFor="port-year" className="text-red-950 font-semibold block">
                    Ano
                  </label>
                  <input
                    id="port-year"
                    type="text"
                    value={newPortYear}
                    onChange={(e) => setNewPortYear(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>
              </div>

              {/* Photo Upload Section */}
              <div className="p-4 rounded-lg border-2 border-dashed border-red-200 bg-red-50/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="port-photo-upload" className="text-red-950 font-bold flex items-center gap-1.5">
                    <ImagePlus className="w-4 h-4 text-red-600" />
                    <span>Carregar Foto da Publicidade *</span>
                  </label>
                  {newPortImageMeta && (
                    <span className="text-[11px] font-mono text-red-700">{newPortImageMeta}</span>
                  )}
                </div>

                <input
                  id="port-photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleGenericImageUpload(
                      file,
                      (dataUrl, meta) => {
                        setNewPortImageDataUrl(dataUrl);
                        setNewPortImageMeta(meta);
                      },
                      setNewPortError,
                      setIsProcessingPortImage
                    );
                  }}
                  className="w-full text-xs text-red-900 file:mr-3 file:py-2 file:px-3.5 file:rounded file:border-0 file:text-xs file:font-bold file:bg-red-600 file:text-white hover:file:bg-red-700 cursor-pointer"
                />

                {isProcessingPortImage && (
                  <p className="text-[11px] text-red-700 font-mono">A optimizar fotografia...</p>
                )}

                {newPortImageDataUrl && (
                  <div className="relative rounded-lg overflow-hidden border border-red-200 bg-white">
                    <img
                      src={newPortImageDataUrl}
                      alt="Pré-visualização da foto publicitária"
                      className="w-full max-h-48 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setNewPortImageDataUrl('');
                        setNewPortImageMeta('');
                      }}
                      className="absolute top-2 right-2 px-2.5 py-1 bg-red-950/85 hover:bg-red-950 text-white text-[11px] font-semibold rounded"
                    >
                      Remover foto
                    </button>
                  </div>
                )}

                {!newPortImageDataUrl && (
                  <div className="space-y-1 pt-1">
                    <label htmlFor="port-image-url" className="text-[11px] text-red-800 block">
                      Ou cole o link directo de uma imagem (opcional se carregar ficheiro acima)
                    </label>
                    <input
                      id="port-image-url"
                      type="url"
                      placeholder="https://..."
                      value={newPortImageUrlFallback}
                      onChange={(e) => setNewPortImageUrlFallback(e.target.value)}
                      className="w-full bg-white border border-red-200 rounded px-3 py-1.5 text-red-950"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="port-description" className="text-red-950 font-semibold block">
                  Descrição da Campanha / Peça *
                </label>
                <textarea
                  id="port-description"
                  rows={3}
                  required
                  placeholder="Descreva o conceito criativo, objectivo da publicidade e formato..."
                  value={newPortDescription}
                  onChange={(e) => setNewPortDescription(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="port-scope" className="text-red-950 font-semibold block">
                  Âmbito / Entregáveis (separados por vírgula)
                </label>
                <input
                  id="port-scope"
                  type="text"
                  value={newPortScope}
                  onChange={(e) => setNewPortScope(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              {newPortError && (
                <div className="p-2.5 bg-red-50 border border-red-300 text-red-700 rounded flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{newPortError}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-red-100">
                <button
                  type="button"
                  onClick={closePortfolioModal}
                  className="px-4 py-2 text-red-700 hover:text-red-950"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isProcessingPortImage || isSubmittingPort}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold rounded"
                >
                  {isSubmittingPort ? 'A publicar na nuvem...' : 'Publicar Foto no Portfólio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Multimedia / Vídeo Publicitário */}
      {showAddMediaModal && (
        <div className="fixed inset-0 z-50 bg-red-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-add-video-ad-title"
            className="bg-white text-red-950 border border-red-200 rounded-xl max-w-xl w-full p-6 space-y-4 shadow-2xl my-8"
          >
            <div className="flex items-center justify-between border-b border-red-100 pb-3">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-red-600" />
                <h4 id="modal-add-video-ad-title" className="text-base font-bold text-red-950">
                  Carregar Vídeo Publicitário / Multimédia
                </h4>
              </div>
              <button
                type="button"
                onClick={closeMediaModal}
                aria-label="Fechar modal de vídeo publicitário"
                className="p-1 text-red-600 hover:text-red-950 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMediaItem} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label htmlFor="media-title" className="text-red-950 font-semibold block">
                  Título do Vídeo Publicitário *
                </label>
                <input
                  id="media-title"
                  type="text"
                  required
                  placeholder="Ex: Spot Comercial 30s — Nova Linha Cultural"
                  value={newMediaTitle}
                  onChange={(e) => setNewMediaTitle(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                <div className="space-y-1 col-span-2 sm:col-span-2">
                  <label htmlFor="media-category" className="text-red-950 font-semibold block">
                    Categoria
                  </label>
                  <select
                    id="media-category"
                    value={newMediaCategory}
                    onChange={(e) => setNewMediaCategory(e.target.value as MediaCategory)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  >
                    <option value="spot">Spot Publicitário</option>
                    <option value="institucional">Vídeo Institucional</option>
                    <option value="documentario">Documentário</option>
                    <option value="entrevista">Entrevista</option>
                    <option value="cultural">Cobertura Cultural</option>
                  </select>
                </div>

                <div className="space-y-1 col-span-2 sm:col-span-2">
                  <label htmlFor="media-client" className="text-red-950 font-semibold block">
                    Cliente *
                  </label>
                  <input
                    id="media-client"
                    type="text"
                    required
                    placeholder="Ex: Marca XYZ"
                    value={newMediaClient}
                    onChange={(e) => setNewMediaClient(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="media-duration" className="text-red-950 font-semibold block">
                    Duração
                  </label>
                  <input
                    id="media-duration"
                    type="text"
                    placeholder="0:45"
                    value={newMediaDuration}
                    onChange={(e) => setNewMediaDuration(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="media-year" className="text-red-950 font-semibold block">
                    Ano
                  </label>
                  <input
                    id="media-year"
                    type="text"
                    value={newMediaYear}
                    onChange={(e) => setNewMediaYear(e.target.value)}
                    className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                  />
                </div>
              </div>

              {/* Video File Upload Section */}
              <div className="p-4 rounded-lg border-2 border-dashed border-red-200 bg-red-50/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="media-video-upload" className="text-red-950 font-bold flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-red-600" />
                    <span>Carregar Ficheiro de Vídeo Publicitário *</span>
                  </label>
                  {newMediaVideoFile && (
                    <span className="text-[11px] font-mono text-red-700">
                      {newMediaVideoFile.name} ({formatFileSize(newMediaVideoFile.size)})
                    </span>
                  )}
                </div>

                <input
                  id="media-video-upload"
                  type="file"
                  accept="video/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleVideoFileChange(file);
                  }}
                  className="w-full text-xs text-red-900 file:mr-3 file:py-2 file:px-3.5 file:rounded file:border-0 file:text-xs file:font-bold file:bg-red-600 file:text-white hover:file:bg-red-700 cursor-pointer"
                />

                {isProcessingMedia && (
                  <p className="text-[11px] text-red-700 font-mono">A ler metadados e miniatura do vídeo...</p>
                )}

                {newMediaVideoPreviewUrl && (
                  <div className="space-y-2">
                    <div className="relative rounded-lg overflow-hidden border border-red-200 bg-black">
                      <video
                        src={newMediaVideoPreviewUrl}
                        controls
                        muted
                        playsInline
                        className="w-full max-h-48 object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-red-800">
                        Vídeo pronto para publicação no catálogo multimédia.
                      </span>
                      <button
                        type="button"
                        onClick={clearSelectedVideoFile}
                        className="text-[11px] text-red-700 font-semibold underline"
                      >
                        Remover vídeo
                      </button>
                    </div>
                  </div>
                )}

                {!newMediaVideoFile && (
                  <div className="space-y-1 pt-1">
                    <label htmlFor="media-video-url" className="text-[11px] text-red-800 block">
                      Ou cole o link do vídeo (YouTube, Vimeo ou MP4 directo — ficheiros até 25 MB ficam guardados na nuvem)
                    </label>
                    <input
                      id="media-video-url"
                      type="url"
                      placeholder="https://..."
                      value={newMediaVideoUrlFallback}
                      onChange={(e) => setNewMediaVideoUrlFallback(e.target.value)}
                      className="w-full bg-white border border-red-200 rounded px-3 py-1.5 text-red-950"
                    />
                  </div>
                )}
              </div>

              {/* Optional Custom Thumbnail */}
              <div className="space-y-1.5">
                <label htmlFor="media-thumb-upload" className="text-red-950 font-semibold block">
                  Foto de Capa / Miniatura do Vídeo (Opcional — gerada automaticamente se não enviar)
                </label>
                <input
                  id="media-thumb-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleGenericImageUpload(
                      file,
                      (dataUrl) => setNewMediaThumbnailDataUrl(dataUrl),
                      setNewMediaError
                    );
                  }}
                  className="w-full text-xs text-red-900 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-red-100 file:text-red-700 hover:file:bg-red-200"
                />
                {newMediaThumbnailDataUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={newMediaThumbnailDataUrl}
                      alt="Miniatura do vídeo"
                      className="w-20 h-12 rounded object-cover border border-red-200"
                    />
                    <button
                      type="button"
                      onClick={() => setNewMediaThumbnailDataUrl('')}
                      className="text-[11px] text-red-700 underline"
                    >
                      Limpar miniatura
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="media-description" className="text-red-950 font-semibold block">
                  Descrição do Spot / Produção *
                </label>
                <textarea
                  id="media-description"
                  rows={2}
                  required
                  placeholder="Sinopse da campanha audiovisual e equipa técnica..."
                  value={newMediaDescription}
                  onChange={(e) => setNewMediaDescription(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="media-directors-note" className="text-red-950 font-semibold block">
                  Nota do Realizador (Opcional)
                </label>
                <input
                  id="media-directors-note"
                  type="text"
                  placeholder="Ex: Captação em 4K com iluminação natural..."
                  value={newMediaDirectorsNote}
                  onChange={(e) => setNewMediaDirectorsNote(e.target.value)}
                  className="w-full bg-red-50/40 border border-red-200 rounded px-3 py-2 text-red-950"
                />
              </div>

              {newMediaError && (
                <div className="p-2.5 bg-red-50 border border-red-300 text-red-700 rounded flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{newMediaError}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-red-100">
                <button
                  type="button"
                  onClick={closeMediaModal}
                  className="px-4 py-2 text-red-700 hover:text-red-950"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isProcessingMedia || isSubmittingMedia}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold rounded"
                >
                  {isSubmittingMedia ? 'A guardar vídeo...' : 'Publicar Vídeo Publicitário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
};
