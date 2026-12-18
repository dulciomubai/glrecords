import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  User,
} from 'firebase/auth';
import {
  db,
  auth,
  googleProvider,
  OperationType,
  handleFirestoreError,
  isBootstrappedAdminEmail,
  isVerifiedBootstrappedAdmin,
} from '../firebase';
import {
  AdminAccessStatus,
  mapFirebaseEmailAuthError,
  normalizeAdminEmail,
  resolveAdminAccessStatus,
  validateAdminEmailPasswordInput,
} from '../utils/adminAuth';
import {
  PortfolioItem,
  Publication,
  MultimediaItem,
  LibraryBook,
  Opportunity,
  RegistrationSubmission,
  QuoteRequest,
  DonationRecord,
  SectionId,
} from '../types';
import {
  INITIAL_PORTFOLIO,
  INITIAL_PUBLICATIONS,
  INITIAL_MULTIMEDIA,
  INITIAL_LIBRARY,
  INITIAL_OPPORTUNITIES,
} from '../data/initialData';
import { deleteFirestoreMediaAsset, deleteMediaBlob } from '../utils/mediaStorage';
import { isFsMediaRef, isIdbMediaRef } from '../utils/mediaUpload';
import {
  canNavigateBack,
  computeBackNavigation,
  pushNavHistory,
  type NavEntry,
} from '../utils/navigationHistory';
import {
  resolveCatalogList,
  sanitizeDocumentId,
  validatePortfolioInput,
  validatePublicationInput,
  validateMultimediaInput,
  validateLibraryBookInput,
  validateOpportunityInput,
  validateRegistrationInput,
  validateQuoteInput,
  validateDonationInput,
} from '../utils/firestoreValidation';
import { sortPublicationsNewestFirst } from '../utils/publicationSort';

export const SECTION_PATHS: Record<SectionId, string> = {
  inicio: '/',
  sobre: '/sobre-nos',
  servicos: '/servicos',
  portfolio: '/portfolio',
  publicacoes: '/publicacoes',
  multimedia: '/multimedia',
  biblioteca: '/biblioteca-digital',
  inscricoes: '/inscricoes',
  contactos: '/contactos',
  admin: '/painel',
};

const SECTION_SEO: Record<SectionId, { title: string; description: string }> = {
  inicio: {
    title: 'G-EL Records - Agência de Comunicação, Publicidade e Produção Cultural',
    description:
      'Agência de comunicação, publicidade, produção editorial, biblioteca digital, multimédia audiovisual e gestão de eventos culturais em Xai-Xai.',
  },
  sobre: {
    title: 'Sobre Nós · G-EL Records',
    description: 'Conheça a história, missão, visão, valores e o corpo administrativo da G-EL Records.',
  },
  servicos: {
    title: 'Serviços · G-EL Records',
    description:
      'Serviços gráficos e publicitários, maquetização e paginação de livros, revistas, jornais, spots publicitários e produção cultural.',
  },
  portfolio: {
    title: 'Portfólio · G-EL Records',
    description:
      'Galeria de trabalhos realizados pela G-EL Records: cartazes, livros maquetizados, capas, revistas, jornais e produções audiovisuais.',
  },
  publicacoes: {
    title: 'Publicações · G-EL Records',
    description:
      'Notícias institucionais, reportagens, artigos, jornais e revistas digitais com leitura online e descarregamento autorizado.',
  },
  multimedia: {
    title: 'Multimédia · G-EL Records',
    description: 'Spots publicitários, vídeos institucionais, documentários e entrevistas produzidos pela G-EL Records.',
  },
  biblioteca: {
    title: 'Biblioteca Digital · G-EL Records',
    description:
      'Catálogo de livros, antologias poéticas, revistas literárias e ensaios com ficha bibliográfica e leitura online.',
  },
  inscricoes: {
    title: 'Inscrições e Editais · G-EL Records',
    description: 'Candidaturas abertas para concursos literários, castings, formações e eventos culturais da G-EL Records.',
  },
  contactos: {
    title: 'Contactos & Orçamentos · G-EL Records',
    description: 'Entre em contacto com a G-EL Records na Cidade de Xai-Xai, EN1 ou solicite orçamento online.',
  },
  admin: {
    title: 'Painel de Gerência · G-EL Records',
    description: 'Área administrativa restrita da G-EL Records para gestão de conteúdos e candidaturas.',
  },
};

function parseRouteFromLocation(): { section: SectionId; itemId: string | null } {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  const itemId = params.get('item');

  const matchedEntry = (Object.entries(SECTION_PATHS) as [SectionId, string][]).find(
    ([, path]) => path === pathname
  );

  return {
    section: matchedEntry ? matchedEntry[0] : 'inicio',
    itemId: itemId || null,
  };
}

export function buildShareUrl(section: SectionId, itemId?: string): string {
  const origin = window.location.origin;
  const path = SECTION_PATHS[section] || '/';
  return itemId ? `${origin}${path}?item=${encodeURIComponent(itemId)}` : `${origin}${path}`;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      result[k] = v;
    }
  }
  return result;
}

interface AppContextType {
  activeSection: SectionId;
  selectedItemId: string | null;
  canGoBack: boolean;
  setActiveSection: (section: SectionId) => void;
  navigateTo: (section: SectionId, itemId?: string | null) => void;
  goBack: () => void;
  goHome: () => void;
  portfolio: PortfolioItem[];
  publications: Publication[];
  multimedia: MultimediaItem[];
  library: LibraryBook[];
  opportunities: Opportunity[];
  registrations: RegistrationSubmission[];
  quotes: QuoteRequest[];
  donations: DonationRecord[];
  isDonationModalOpen: boolean;
  openDonationModal: () => void;
  closeDonationModal: () => void;
  isAssistantOpen: boolean;
  assistantInitialTab: 'chat' | 'booking';
  openAssistant: (initialTab?: 'chat' | 'booking') => void;
  closeAssistant: () => void;

  // Firebase Auth & Admin
  authReady: boolean;
  authUser: User | null;
  isAdminAuthenticated: boolean;
  adminAccessStatus: AdminAccessStatus;
  authError: string | null;
  isCatalogSyncing: boolean;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginWithEmailPassword: (
    email: string,
    password: string
  ) => Promise<{
    success: boolean;
    error?: string;
    needsVerification?: boolean;
    providerDisabled?: boolean;
  }>;
  registerAdminWithEmailPassword: (
    email: string,
    password: string
  ) => Promise<{
    success: boolean;
    error?: string;
    needsVerification?: boolean;
    providerDisabled?: boolean;
  }>;
  resendAdminVerificationEmail: () => Promise<{ success: boolean; message: string }>;
  refreshAdminVerificationStatus: () => Promise<boolean>;
  sendAdminPasswordReset: (email: string) => Promise<{ success: boolean; message: string }>;
  logoutAdmin: () => Promise<void>;

  // Data actions (Cloud Firestore)
  addPortfolioItem: (item: Omit<PortfolioItem, 'id'>) => Promise<void>;
  updatePortfolioItem: (item: PortfolioItem) => Promise<void>;
  deletePortfolioItem: (id: string) => Promise<void>;

  addPublication: (item: Omit<Publication, 'id' | 'views'>) => Promise<void>;
  updatePublication: (item: Publication) => Promise<void>;
  deletePublication: (id: string) => Promise<void>;

  addMultimediaItem: (item: Omit<MultimediaItem, 'id'>) => Promise<void>;
  updateMultimediaItem: (item: MultimediaItem) => Promise<void>;
  deleteMultimediaItem: (id: string) => Promise<void>;

  addLibraryBook: (item: Omit<LibraryBook, 'id'>) => Promise<void>;
  updateLibraryBook: (item: LibraryBook) => Promise<void>;
  deleteLibraryBook: (id: string) => Promise<void>;

  addOpportunity: (item: Omit<Opportunity, 'id'>) => Promise<void>;
  updateOpportunity: (item: Opportunity) => Promise<void>;
  deleteOpportunity: (id: string) => Promise<void>;

  submitRegistration: (
    submission: Omit<RegistrationSubmission, 'id' | 'submittedAt' | 'status'>
  ) => Promise<string>;
  updateRegistrationStatus: (
    id: string,
    status: RegistrationSubmission['status'],
    notes?: string
  ) => Promise<void>;
  deleteRegistration: (id: string) => Promise<void>;

  submitQuoteRequest: (quote: Omit<QuoteRequest, 'id' | 'submittedAt' | 'status'>) => Promise<void>;
  updateQuoteStatus: (id: string, status: QuoteRequest['status']) => Promise<void>;
  deleteQuoteRequest: (id: string) => Promise<void>;

  submitDonation: (donation: Omit<DonationRecord, 'id' | 'submittedAt' | 'status'>) => Promise<string>;
  updateDonationStatus: (id: string, status: DonationRecord['status']) => Promise<void>;
  deleteDonation: (id: string) => Promise<void>;

  // Backup & Restore
  exportBackupData: () => string;
  importBackupData: (jsonStr: string) => Promise<{ success: boolean; message: string }>;
  resetToFactoryDefaults: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute = parseRouteFromLocation();
  const [activeSection, setActiveSectionState] = useState<SectionId>(initialRoute.section);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(initialRoute.itemId);
  const [navHistory, setNavHistory] = useState<NavEntry[]>([
    { section: initialRoute.section, itemId: initialRoute.itemId },
  ]);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState<boolean>(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [assistantInitialTab, setAssistantInitialTab] = useState<'chat' | 'booking'>('chat');

  // Auth state
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminAccessStatus, setAdminAccessStatus] = useState<AdminAccessStatus>('unauthenticated');
  const [authError, setAuthError] = useState<string | null>(null);

  // Firestore remote states
  const [isSeeded, setIsSeeded] = useState<boolean>(false);
  const [remotePortfolio, setRemotePortfolio] = useState<PortfolioItem[]>([]);
  const [loadedPortfolio, setLoadedPortfolio] = useState<boolean>(false);

  const [remotePublications, setRemotePublications] = useState<Publication[]>([]);
  const [loadedPublications, setLoadedPublications] = useState<boolean>(false);

  const [remoteMultimedia, setRemoteMultimedia] = useState<MultimediaItem[]>([]);
  const [loadedMultimedia, setLoadedMultimedia] = useState<boolean>(false);

  const [remoteLibrary, setRemoteLibrary] = useState<LibraryBook[]>([]);
  const [loadedLibrary, setLoadedLibrary] = useState<boolean>(false);

  const [remoteOpportunities, setRemoteOpportunities] = useState<Opportunity[]>([]);
  const [loadedOpportunities, setLoadedOpportunities] = useState<boolean>(false);

  // Admin-only collections
  const [registrations, setRegistrations] = useState<RegistrationSubmission[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);

  const seedingStartedRef = useRef<boolean>(false);

  const openDonationModal = useCallback(() => setIsDonationModalOpen(true), []);
  const closeDonationModal = useCallback(() => setIsDonationModalOpen(false), []);
  const openAssistant = useCallback((initialTab: 'chat' | 'booking' = 'chat') => {
    setAssistantInitialTab(initialTab);
    setIsAssistantOpen(true);
  }, []);
  const closeAssistant = useCallback(() => setIsAssistantOpen(false), []);

  const syncUrlToEntry = useCallback((entry: NavEntry) => {
    const targetPath = SECTION_PATHS[entry.section] || '/';
    const targetUrl = entry.itemId
      ? `${targetPath}?item=${encodeURIComponent(entry.itemId)}`
      : targetPath;
    const currentUrl = `${window.location.pathname}${window.location.search}`;

    if (currentUrl !== targetUrl) {
      window.history.pushState({ section: entry.section, itemId: entry.itemId }, '', targetUrl);
    }
  }, []);

  const navigateTo = useCallback(
    (section: SectionId, itemId: string | null = null) => {
      const nextEntry: NavEntry = { section, itemId };
      setActiveSectionState(section);
      setSelectedItemId(itemId);
      setNavHistory((prev) => pushNavHistory(prev, nextEntry));
      syncUrlToEntry(nextEntry);
    },
    [syncUrlToEntry]
  );

  const setActiveSection = useCallback(
    (section: SectionId) => {
      navigateTo(section, null);
    },
    [navigateTo]
  );

  const canGoBack = useMemo(
    () => canNavigateBack(navHistory, { section: activeSection, itemId: selectedItemId }),
    [navHistory, activeSection, selectedItemId]
  );

  const goBack = useCallback(() => {
    const { nextHistory, target } = computeBackNavigation(navHistory, {
      section: activeSection,
      itemId: selectedItemId,
    });
    setNavHistory(nextHistory);
    setActiveSectionState(target.section);
    setSelectedItemId(target.itemId);
    syncUrlToEntry(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navHistory, activeSection, selectedItemId, syncUrlToEntry]);

  const goHome = useCallback(() => {
    navigateTo('inicio', null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigateTo]);

  // Listen to browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const route = parseRouteFromLocation();
      const entry: NavEntry = { section: route.section, itemId: route.itemId };
      setActiveSectionState(route.section);
      setSelectedItemId(route.itemId);
      setNavHistory((prev) => pushNavHistory(prev, entry));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const evaluateUserAdminStatus = useCallback(async (user: User | null): Promise<AdminAccessStatus> => {
    if (!user) {
      setIsAdminAuthenticated(false);
      setAdminAccessStatus('unauthenticated');
      return 'unauthenticated';
    }

    let hasAdminDoc = false;
    if (user.emailVerified && !isVerifiedBootstrappedAdmin(user)) {
      try {
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        hasAdminDoc = adminDoc.exists();
      } catch {
        hasAdminDoc = false;
      }
    }

    const status = resolveAdminAccessStatus(user, hasAdminDoc);
    setAdminAccessStatus(status);
    setIsAdminAuthenticated(status === 'authorized');
    return status;
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthError(null);
      await evaluateUserAdminStatus(user);
      setAuthReady(true);
    });

    return unsubscribe;
  }, [evaluateUserAdminStatus]);

  // Check sentinel seed flag once on mount
  useEffect(() => {
    getDoc(doc(db, 'meta', 'seed'))
      .then((snap) => {
        if (snap.exists() && snap.data()?.seeded === true) {
          setIsSeeded(true);
        }
      })
      .catch(() => {
        // Unseeded or offline
      });
  }, []);

  // Seed initial demo catalog into Firestore ONCE when admin signs in and /meta/seed does not exist
  const seedInitialCatalogIfNeeded = useCallback(async (adminUid: string) => {
    if (seedingStartedRef.current) return;
    seedingStartedRef.current = true;

    try {
      const seedRef = doc(db, 'meta', 'seed');
      const existingSeed = await getDoc(seedRef);
      if (existingSeed.exists() && existingSeed.data()?.seeded === true) {
        setIsSeeded(true);
        return;
      }

      const batch = writeBatch(db);

      for (const item of INITIAL_PORTFOLIO) {
        const { id, ...rest } = item;
        batch.set(doc(db, 'portfolio', id), {
          ...stripUndefined(rest),
          createdAt: serverTimestamp(),
        });
      }
      for (const pub of INITIAL_PUBLICATIONS) {
        const { id, ...rest } = pub;
        batch.set(doc(db, 'publications', id), {
          ...stripUndefined(rest),
          createdAt: serverTimestamp(),
        });
      }
      for (const med of INITIAL_MULTIMEDIA) {
        const { id, ...rest } = med;
        batch.set(doc(db, 'multimedia', id), {
          ...stripUndefined(rest),
          createdAt: serverTimestamp(),
        });
      }
      for (const book of INITIAL_LIBRARY) {
        const { id, ...rest } = book;
        batch.set(doc(db, 'library', id), {
          ...stripUndefined(rest),
          createdAt: serverTimestamp(),
        });
      }
      for (const op of INITIAL_OPPORTUNITIES) {
        const { id, ...rest } = op;
        batch.set(doc(db, 'opportunities', id), {
          ...stripUndefined(rest),
          createdAt: serverTimestamp(),
        });
      }

      batch.set(seedRef, {
        seeded: true,
        seededBy: adminUid,
        seededAt: serverTimestamp(),
      });

      await batch.commit();
      setIsSeeded(true);
    } catch (error) {
      seedingStartedRef.current = false;
      console.error('Erro ao inicializar catálogo no Firestore:', error);
    }
  }, []);

  useEffect(() => {
    if (authReady && isAdminAuthenticated && authUser && !isSeeded) {
      void seedInitialCatalogIfNeeded(authUser.uid);
    }
  }, [authReady, isAdminAuthenticated, authUser, isSeeded, seedInitialCatalogIfNeeded]);

  // Public Catalog Live Subscriptions (available to all users without login)
  useEffect(() => {
    const qPortfolio = query(collection(db, 'portfolio'), orderBy('createdAt', 'desc'), limit(50));
    const unsubPortfolio = onSnapshot(
      qPortfolio,
      (snap) => {
        setRemotePortfolio(
          snap.docs.map((d) => ({ ...(d.data() as Omit<PortfolioItem, 'id'>), id: d.id }))
        );
        setLoadedPortfolio(true);
      },
      (err) => {
        setLoadedPortfolio(true);
        console.error('Erro ao carregar portfólio:', err);
      }
    );

    const qPublications = query(collection(db, 'publications'), orderBy('createdAt', 'desc'), limit(50));
    const unsubPublications = onSnapshot(
      qPublications,
      (snap) => {
        setRemotePublications(
          snap.docs.map((d) => ({ ...(d.data() as Omit<Publication, 'id'>), id: d.id }))
        );
        setLoadedPublications(true);
      },
      (err) => {
        setLoadedPublications(true);
        console.error('Erro ao carregar publicações:', err);
      }
    );

    const qMultimedia = query(collection(db, 'multimedia'), orderBy('createdAt', 'desc'), limit(50));
    const unsubMultimedia = onSnapshot(
      qMultimedia,
      (snap) => {
        setRemoteMultimedia(
          snap.docs.map((d) => ({ ...(d.data() as Omit<MultimediaItem, 'id'>), id: d.id }))
        );
        setLoadedMultimedia(true);
      },
      (err) => {
        setLoadedMultimedia(true);
        console.error('Erro ao carregar multimédia:', err);
      }
    );

    const qLibrary = query(collection(db, 'library'), orderBy('createdAt', 'desc'), limit(50));
    const unsubLibrary = onSnapshot(
      qLibrary,
      (snap) => {
        setRemoteLibrary(
          snap.docs.map((d) => ({ ...(d.data() as Omit<LibraryBook, 'id'>), id: d.id }))
        );
        setLoadedLibrary(true);
      },
      (err) => {
        setLoadedLibrary(true);
        console.error('Erro ao carregar biblioteca:', err);
      }
    );

    const qOpportunities = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'), limit(50));
    const unsubOpportunities = onSnapshot(
      qOpportunities,
      (snap) => {
        setRemoteOpportunities(
          snap.docs.map((d) => ({ ...(d.data() as Omit<Opportunity, 'id'>), id: d.id }))
        );
        setLoadedOpportunities(true);
      },
      (err) => {
        setLoadedOpportunities(true);
        console.error('Erro ao carregar editais:', err);
      }
    );

    return () => {
      unsubPortfolio();
      unsubPublications();
      unsubMultimedia();
      unsubLibrary();
      unsubOpportunities();
    };
  }, []);

  // Admin-only PII Subscriptions (gated on authReady && isAdminAuthenticated)
  useEffect(() => {
    if (!authReady || !isAdminAuthenticated) {
      setRegistrations([]);
      setQuotes([]);
      setDonations([]);
      return;
    }

    const qRegs = query(collection(db, 'registrations'), orderBy('createdAt', 'desc'), limit(50));
    const unsubRegs = onSnapshot(
      qRegs,
      (snap) => {
        setRegistrations(
          snap.docs.map((d) => ({ ...(d.data() as Omit<RegistrationSubmission, 'id'>), id: d.id }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'registrations')
    );

    const qQuotes = query(collection(db, 'quotes'), orderBy('createdAt', 'desc'), limit(50));
    const unsubQuotes = onSnapshot(
      qQuotes,
      (snap) => {
        setQuotes(snap.docs.map((d) => ({ ...(d.data() as Omit<QuoteRequest, 'id'>), id: d.id })));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'quotes')
    );

    const qDonations = query(collection(db, 'donations'), orderBy('createdAt', 'desc'), limit(50));
    const unsubDonations = onSnapshot(
      qDonations,
      (snap) => {
        setDonations(
          snap.docs.map((d) => ({ ...(d.data() as Omit<DonationRecord, 'id'>), id: d.id }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'donations')
    );

    return () => {
      unsubRegs();
      unsubQuotes();
      unsubDonations();
    };
  }, [authReady, isAdminAuthenticated]);

  const portfolio = useMemo(
    () => resolveCatalogList(remotePortfolio, INITIAL_PORTFOLIO, isSeeded, loadedPortfolio),
    [remotePortfolio, isSeeded, loadedPortfolio]
  );

  const publications = useMemo(
    () =>
      sortPublicationsNewestFirst(
        resolveCatalogList(remotePublications, INITIAL_PUBLICATIONS, isSeeded, loadedPublications)
      ),
    [remotePublications, isSeeded, loadedPublications]
  );

  const multimedia = useMemo(
    () => resolveCatalogList(remoteMultimedia, INITIAL_MULTIMEDIA, isSeeded, loadedMultimedia),
    [remoteMultimedia, isSeeded, loadedMultimedia]
  );

  const library = useMemo(
    () => resolveCatalogList(remoteLibrary, INITIAL_LIBRARY, isSeeded, loadedLibrary),
    [remoteLibrary, isSeeded, loadedLibrary]
  );

  const opportunities = useMemo(
    () => resolveCatalogList(remoteOpportunities, INITIAL_OPPORTUNITIES, isSeeded, loadedOpportunities),
    [remoteOpportunities, isSeeded, loadedOpportunities]
  );

  const isCatalogSyncing =
    !loadedPortfolio || !loadedPublications || !loadedMultimedia || !loadedLibrary || !loadedOpportunities;

  // SEO document title and meta tags
  useEffect(() => {
    const seo = SECTION_SEO[activeSection] || SECTION_SEO.inicio;
    let pageTitle = seo.title;
    let pageDescription = seo.description;

    if (selectedItemId) {
      const portItem = portfolio.find((p) => p.id === selectedItemId);
      const pubItem = publications.find((p) => p.id === selectedItemId);
      const medItem = multimedia.find((m) => m.id === selectedItemId);
      const libItem = library.find((b) => b.id === selectedItemId);
      const opItem = opportunities.find((o) => o.id === selectedItemId);

      if (portItem) {
        pageTitle = `${portItem.title} · Portfólio · G-EL Records`;
        pageDescription = portItem.description;
      } else if (pubItem) {
        pageTitle = `${pubItem.title} · Publicações · G-EL Records`;
        pageDescription = pubItem.excerpt;
      } else if (medItem) {
        pageTitle = `${medItem.title} · Multimédia · G-EL Records`;
        pageDescription = medItem.description;
      } else if (libItem) {
        pageTitle = `${libItem.title} · Biblioteca Digital · G-EL Records`;
        pageDescription = libItem.synopsis;
      } else if (opItem) {
        pageTitle = `${opItem.title} · Inscrições · G-EL Records`;
        pageDescription = opItem.description;
      }
    }

    document.title = pageTitle;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    updateMeta('meta[name="description"]', pageDescription);
    updateMeta('meta[property="og:title"]', pageTitle);
    updateMeta('meta[property="og:description"]', pageDescription);
  }, [activeSection, selectedItemId, portfolio, publications, multimedia, library, opportunities]);

  // Auth Actions
  const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    setAuthError(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const user = credential.user;
      const status = await evaluateUserAdminStatus(user);

      if (status === 'authorized') {
        return { success: true };
      }

      const msg = `A conta seleccionada não está autorizada como administradora. Utilize uma conta Google autorizada da gerência.`;
      setAuthError(msg);
      return { success: false, error: msg };
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      let msg = 'Não foi possível iniciar sessão com o Google.';
      if (code === 'auth/popup-blocked') {
        msg = 'O navegador bloqueou a janela de login Google. Permita pop-ups para este site e tente novamente.';
      } else if (code === 'auth/popup-closed-by-user') {
        msg = 'O login Google foi cancelado antes de concluir.';
      }
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  const loginWithEmailPassword = async (
    email: string,
    password: string
  ): Promise<{
    success: boolean;
    error?: string;
    needsVerification?: boolean;
    providerDisabled?: boolean;
  }> => {
    setAuthError(null);
    const inputError = validateAdminEmailPasswordInput(email, password);
    if (inputError) {
      setAuthError(inputError);
      return { success: false, error: inputError };
    }

    const cleanEmail = normalizeAdminEmail(email);
    try {
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const status = await evaluateUserAdminStatus(credential.user);

      if (status === 'authorized') {
        return { success: true };
      }

      if (status === 'needs_email_verification') {
        const msg = `A conta "${cleanEmail}" iniciou sessão, mas o e-mail ainda não foi verificado no Firebase. Confirme o link de verificação enviado para a caixa de entrada e clique em "Já Verifiquei o E-mail".`;
        setAuthError(msg);
        return { success: false, error: msg, needsVerification: true };
      }

      await signOut(auth);
      setIsAdminAuthenticated(false);
      setAdminAccessStatus('unauthenticated');
      const msg = `A conta "${cleanEmail}" não tem permissão de administração.`;
      setAuthError(msg);
      return { success: false, error: msg };
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      const mapped = mapFirebaseEmailAuthError(code, cleanEmail);
      setAuthError(mapped.message);
      return {
        success: false,
        error: mapped.message,
        providerDisabled: mapped.providerDisabled,
      };
    }
  };

  const registerAdminWithEmailPassword = async (
    email: string,
    password: string
  ): Promise<{
    success: boolean;
    error?: string;
    needsVerification?: boolean;
    providerDisabled?: boolean;
  }> => {
    setAuthError(null);
    const inputError = validateAdminEmailPasswordInput(email, password);
    if (inputError) {
      setAuthError(inputError);
      return { success: false, error: inputError };
    }

    const cleanEmail = normalizeAdminEmail(email);
    if (!isBootstrappedAdminEmail(cleanEmail)) {
      const msg =
        'Apenas contas oficiais autorizadas da gerência podem activar o acesso administrativo.';
      setAuthError(msg);
      return { success: false, error: msg };
    }

    try {
      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await sendEmailVerification(credential.user).catch(() => {});
      await evaluateUserAdminStatus(credential.user);
      const msg = `Conta "${cleanEmail}" criada. Enviámos um e-mail de verificação para confirmar a titularidade antes de liberar a publicação na nuvem.`;
      setAuthError(msg);
      return { success: false, error: msg, needsVerification: true };
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      const mapped = mapFirebaseEmailAuthError(code, cleanEmail);
      setAuthError(mapped.message);
      return {
        success: false,
        error: mapped.message,
        providerDisabled: mapped.providerDisabled,
      };
    }
  };

  const resendAdminVerificationEmail = async (): Promise<{ success: boolean; message: string }> => {
    if (!auth.currentUser) {
      return { success: false, message: 'Nenhuma sessão activa para reenviar a verificação.' };
    }
    try {
      await sendEmailVerification(auth.currentUser);
      return {
        success: true,
        message: `E-mail de verificação reenviado para ${auth.currentUser.email}. Verifique a caixa de entrada ou spam.`,
      };
    } catch {
      return {
        success: false,
        message: 'Aguarde alguns instantes antes de pedir um novo e-mail de verificação.',
      };
    }
  };

  const refreshAdminVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    setAuthUser({ ...auth.currentUser } as User);
    const status = await evaluateUserAdminStatus(auth.currentUser);
    if (status === 'authorized') {
      setAuthError(null);
      return true;
    }
    setAuthError('O e-mail ainda aparece como não verificado. Clique no link enviado para a sua caixa de entrada e tente novamente.');
    return false;
  };

  const sendAdminPasswordReset = async (email: string): Promise<{ success: boolean; message: string }> => {
    const cleanEmail = normalizeAdminEmail(email);
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Indique um e-mail válido para recuperar a palavra-passe.' };
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return {
        success: true,
        message: `Se o acesso por senha estiver activo para "${cleanEmail}", enviámos instruções de redefinição para a caixa de entrada.`,
      };
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      const mapped = mapFirebaseEmailAuthError(code, cleanEmail);
      return { success: false, message: mapped.message };
    }
  };

  const logoutAdmin = async () => {
    setAuthError(null);
    await signOut(auth);
    setIsAdminAuthenticated(false);
    setAdminAccessStatus('unauthenticated');
  };

  // CRUD Portfolio
  const addPortfolioItem = async (item: Omit<PortfolioItem, 'id'>) => {
    const validationError = validatePortfolioInput(item);
    if (validationError) throw new Error(validationError);

    const id = sanitizeDocumentId(`port-${Date.now()}`);
    const payload = {
      ...stripUndefined(item as unknown as Record<string, unknown>),
      createdAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'portfolio', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `portfolio/${id}`);
    }
  };

  const updatePortfolioItem = async (item: PortfolioItem) => {
    const { id, ...rest } = item;
    const validationError = validatePortfolioInput(rest);
    if (validationError) throw new Error(validationError);
    try {
      await updateDoc(
        doc(db, 'portfolio', id),
        stripUndefined(rest as unknown as Record<string, unknown>)
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `portfolio/${id}`);
    }
  };

  const deletePortfolioItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'portfolio', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `portfolio/${id}`);
    }
  };

  // CRUD Publications
  const addPublication = async (item: Omit<Publication, 'id' | 'views'>) => {
    const validationError = validatePublicationInput(item);
    if (validationError) throw new Error(validationError);

    const id = sanitizeDocumentId(`pub-${Date.now()}`);
    const payload = {
      ...stripUndefined(item as unknown as Record<string, unknown>),
      views: 1,
      createdAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'publications', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `publications/${id}`);
    }
  };

  const updatePublication = async (item: Publication) => {
    const { id, ...rest } = item;
    try {
      await updateDoc(
        doc(db, 'publications', id),
        stripUndefined(rest as unknown as Record<string, unknown>)
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `publications/${id}`);
    }
  };

  const deletePublication = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'publications', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `publications/${id}`);
    }
  };

  // CRUD Multimedia
  const addMultimediaItem = async (item: Omit<MultimediaItem, 'id'>) => {
    const validationError = validateMultimediaInput(item);
    if (validationError) throw new Error(validationError);

    const id = sanitizeDocumentId(`med-${Date.now()}`);
    const payload = {
      ...stripUndefined(item as unknown as Record<string, unknown>),
      createdAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'multimedia', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `multimedia/${id}`);
    }
  };

  const updateMultimediaItem = async (item: MultimediaItem) => {
    const { id, ...rest } = item;
    const validationError = validateMultimediaInput(rest);
    if (validationError) throw new Error(validationError);
    try {
      await updateDoc(
        doc(db, 'multimedia', id),
        stripUndefined(rest as unknown as Record<string, unknown>)
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `multimedia/${id}`);
    }
  };

  const deleteMultimediaItem = async (id: string) => {
    const target = multimedia.find((m) => m.id === id);
    if (target) {
      if (isIdbMediaRef(target.videoUrl)) {
        void deleteMediaBlob(target.videoUrl);
      } else if (isFsMediaRef(target.videoUrl)) {
        void deleteFirestoreMediaAsset(target.videoUrl);
      }
    }
    try {
      await deleteDoc(doc(db, 'multimedia', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `multimedia/${id}`);
    }
  };

  // CRUD Library
  const addLibraryBook = async (item: Omit<LibraryBook, 'id'>) => {
    const validationError = validateLibraryBookInput(item);
    if (validationError) throw new Error(validationError);

    const id = sanitizeDocumentId(`lib-${Date.now()}`);
    const payload = {
      ...stripUndefined(item as unknown as Record<string, unknown>),
      createdAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'library', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `library/${id}`);
    }
  };

  const updateLibraryBook = async (item: LibraryBook) => {
    const { id, ...rest } = item;
    const validationError = validateLibraryBookInput(rest);
    if (validationError) throw new Error(validationError);
    try {
      await updateDoc(
        doc(db, 'library', id),
        stripUndefined(rest as unknown as Record<string, unknown>)
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `library/${id}`);
    }
  };

  const deleteLibraryBook = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'library', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `library/${id}`);
    }
  };

  // CRUD Opportunities
  const addOpportunity = async (item: Omit<Opportunity, 'id'>) => {
    const validationError = validateOpportunityInput(item);
    if (validationError) throw new Error(validationError);

    const id = sanitizeDocumentId(`op-${Date.now()}`);
    const payload = {
      ...stripUndefined(item as unknown as Record<string, unknown>),
      createdAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'opportunities', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `opportunities/${id}`);
    }
  };

  const updateOpportunity = async (item: Opportunity) => {
    const { id, ...rest } = item;
    const validationError = validateOpportunityInput(rest);
    if (validationError) throw new Error(validationError);
    try {
      await updateDoc(
        doc(db, 'opportunities', id),
        stripUndefined(rest as unknown as Record<string, unknown>)
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `opportunities/${id}`);
    }
  };

  const deleteOpportunity = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'opportunities', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `opportunities/${id}`);
    }
  };

  // Public Submissions -> Cloud Firestore
  const submitRegistration = async (
    sub: Omit<RegistrationSubmission, 'id' | 'submittedAt' | 'status'>
  ): Promise<string> => {
    const validationError = validateRegistrationInput(sub);
    if (validationError) throw new Error(validationError);

    const id = `GEL-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const payload = {
      ...stripUndefined(sub as unknown as Record<string, unknown>),
      submittedAt: formattedDate,
      status: 'pendente',
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'registrations', id), payload);
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `registrations/${id}`);
    }
  };

  const updateRegistrationStatus = async (
    id: string,
    status: RegistrationSubmission['status'],
    notes?: string
  ) => {
    try {
      await updateDoc(
        doc(db, 'registrations', id),
        stripUndefined({ status, notes })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `registrations/${id}`);
    }
  };

  const deleteRegistration = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'registrations', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `registrations/${id}`);
    }
  };

  const submitQuoteRequest = async (
    quote: Omit<QuoteRequest, 'id' | 'submittedAt' | 'status'>
  ) => {
    const validationError = validateQuoteInput(quote);
    if (validationError) throw new Error(validationError);

    const id = `Q-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const payload = {
      ...stripUndefined(quote as unknown as Record<string, unknown>),
      submittedAt: formattedDate,
      status: 'novo',
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'quotes', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `quotes/${id}`);
    }
  };

  const updateQuoteStatus = async (id: string, status: QuoteRequest['status']) => {
    try {
      await updateDoc(doc(db, 'quotes', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `quotes/${id}`);
    }
  };

  const deleteQuoteRequest = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'quotes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `quotes/${id}`);
    }
  };

  const submitDonation = async (
    donation: Omit<DonationRecord, 'id' | 'submittedAt' | 'status'>
  ): Promise<string> => {
    const validationError = validateDonationInput(donation);
    if (validationError) throw new Error(validationError);

    const id = `DOA-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const payload = {
      ...stripUndefined(donation as unknown as Record<string, unknown>),
      submittedAt: formattedDate,
      status: 'pendente',
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'donations', id), payload);
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `donations/${id}`);
    }
  };

  const updateDonationStatus = async (id: string, status: DonationRecord['status']) => {
    try {
      await updateDoc(doc(db, 'donations', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `donations/${id}`);
    }
  };

  const deleteDonation = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'donations', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `donations/${id}`);
    }
  };

  // Backup & Restore
  const exportBackupData = (): string => {
    const backup = {
      version: '2.0-cloud',
      exportedAt: new Date().toISOString(),
      data: {
        portfolio,
        publications,
        multimedia,
        library,
        opportunities,
        registrations,
        quotes,
        donations,
      },
    };
    return JSON.stringify(backup, null, 2);
  };

  const importBackupData = async (
    jsonStr: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!isAdminAuthenticated) {
      return { success: false, message: 'Inicie sessão como administrador para restaurar dados.' };
    }
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed.data) {
        return { success: false, message: 'Formato de ficheiro inválido. Estrutura não reconhecida.' };
      }

      const batch = writeBatch(db);
      const importList = <T extends { id: string }>(
        colName: string,
        items: T[] | undefined
      ) => {
        if (!Array.isArray(items)) return;
        for (const entry of items.slice(0, 50)) {
          const { id, ...rest } = entry;
          const safeId = sanitizeDocumentId(id || `${colName}-${Date.now()}`);
          batch.set(doc(db, colName, safeId), {
            ...stripUndefined(rest as unknown as Record<string, unknown>),
            createdAt: serverTimestamp(),
          });
        }
      };

      importList('portfolio', parsed.data.portfolio);
      importList('publications', parsed.data.publications);
      importList('multimedia', parsed.data.multimedia);
      importList('library', parsed.data.library);
      importList('opportunities', parsed.data.opportunities);

      await batch.commit();
      return { success: true, message: 'Cópia de segurança restaurada na nuvem com sucesso!' };
    } catch {
      return { success: false, message: 'Erro ao importar o ficheiro JSON para a nuvem.' };
    }
  };

  const resetToFactoryDefaults = async () => {
    if (!authUser || !isAdminAuthenticated) return;
    seedingStartedRef.current = false;
    await deleteDoc(doc(db, 'meta', 'seed')).catch(() => {});
    await seedInitialCatalogIfNeeded(authUser.uid);
  };

  return (
    <AppContext.Provider
      value={{
        activeSection,
        selectedItemId,
        canGoBack,
        setActiveSection,
        navigateTo,
        goBack,
        goHome,
        portfolio,
        publications,
        multimedia,
        library,
        opportunities,
        registrations,
        quotes,
        donations,
        isDonationModalOpen,
        openDonationModal,
        closeDonationModal,
        isAssistantOpen,
        assistantInitialTab,
        openAssistant,
        closeAssistant,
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
        addPortfolioItem,
        updatePortfolioItem,
        deletePortfolioItem,
        addPublication,
        updatePublication,
        deletePublication,
        addMultimediaItem,
        updateMultimediaItem,
        deleteMultimediaItem,
        addLibraryBook,
        updateLibraryBook,
        deleteLibraryBook,
        addOpportunity,
        updateOpportunity,
        deleteOpportunity,
        submitRegistration,
        updateRegistrationStatus,
        deleteRegistration,
        submitQuoteRequest,
        updateQuoteStatus,
        deleteQuoteRequest,
        submitDonation,
        updateDonationStatus,
        deleteDonation,
        exportBackupData,
        importBackupData,
        resetToFactoryDefaults,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
