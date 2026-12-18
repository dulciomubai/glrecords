import { 
  PortfolioItem, 
  Publication, 
  MultimediaItem, 
  LibraryBook, 
  Opportunity, 
  RegistrationSubmission, 
  QuoteRequest, 
  TeamMember 
} from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_gel_records_1793099468621.jpg';
export const EDITORIAL_IMAGE = '/src/assets/images/editorial_book_spread_1793099469587.jpg';
export const AUDIOVISUAL_IMAGE = '/src/assets/images/audiovisual_production_1793099471461.jpg';
export const FESTIVAL_IMAGE = '/src/assets/images/cultural_festival_1793099471239.jpg';

export const INITIAL_SERVICES = [
  {
    id: 'graficos-publicidade',
    code: '01',
    title: 'Serviços Gráficos e Publicitários',
    description: 'Concepção de identidades visuais de alto impacto, campanhas publicitárias multicanais, cartazes institucionais e materiais de divulgação comercial e cultural.',
    deliverables: ['Identidade Visual & Branding', 'Campanhas Publicitárias 360°', 'Cartazes & Outdoors', 'Branding Institucional']
  },
  {
    id: 'maquetizacao-paginacao',
    code: '02',
    title: 'Maquetização e Paginação de Livros',
    description: 'Composição tipográfica rigorosa, desenho de grelhas editoriais e paginação de obras literárias, académicas, técnicas e catálogos artísticos de elevado padrão.',
    deliverables: ['Grelha Tipográfica Customizada', 'Paginação em Adobe InDesign', 'Preparação para Impressão Offset', 'Exportação de Provas Digitais']
  },
  {
    id: 'producao-editorial',
    code: '03',
    title: 'Produção Editorial e Curadoria',
    description: 'Gestão integral do ciclo do livro: desde a preparação de originais, revisão linguística e coordenação de ISBN/Ficha Catalográfica até à impressão e lançamento.',
    deliverables: ['Revisão de Texto & Edição', 'Gestão Legal (ISBN / Depósito Legal)', 'Supervisão Gráfica de Impressão', 'Produção de Lançamentos']
  },
  {
    id: 'revistas-jornais',
    code: '04',
    title: 'Criação de Revistas e Jornais',
    description: 'Desenvolvimento e direcção de arte para periódicos informativos, culturais e corporativos, com modelos impressos e edições digitais interactivas para web.',
    deliverables: ['Linha Editorial & Direcção de Arte', 'Fecho de Edições Periódicas', 'Edições Digitais Interactivas', 'Infografias & Grandes Reportagens']
  },
  {
    id: 'audiovisual-cinema',
    code: '05',
    title: 'Produção Cinematográfica e Audiovisual',
    description: 'Captação e pós-produção com equipamento cinematográfico: documentários, curtas-metragens, vídeos institucionais, entrevistas em estúdio e showreels.',
    deliverables: ['Argumento & Roteirização', 'Captação 4K/6K Cinema', 'Color Grading & Pós-produção Áudio', 'Direcção de Fotografia']
  },
  {
    id: 'spots-publicitarios',
    code: '06',
    title: 'Spots Publicitários e Comerciais',
    description: 'Criação de spots para televisão, rádio e redes sociais, combinando narrativa envolvente, locução profissional e técnicas avançadas de montagem sonora.',
    deliverables: ['Storyboarding & Roteiro Comercial', 'Spots de Rádio & Locução', 'Filmes Publicitários TV/Web', 'Motion Graphics 2D/3D']
  },
  {
    id: 'fotografia-profissional',
    code: '07',
    title: 'Fotografia Profissional e de Estúdio',
    description: 'Cobertura fotográfica de espectáculos, retratos editoriais para capas de obras, fotografia documental, sessões em estúdio e catálogo de produtos.',
    deliverables: ['Retratos Editoriais & Capas', 'Fotografia de Espectáculos & Dança', 'Documentação Fotográfica Cultural', 'Fotografia Publicitária em Estúdio']
  },
  {
    id: 'producao-cultural',
    code: '08',
    title: 'Produção Cultural e Gestão de Eventos',
    description: 'Planeamento executivo e curadoria de festivais, feiras de livros, concursos artísticos, residências criativas, fóruns de debate e concertos musicais.',
    deliverables: ['Curadoria Artística & Programação', 'Logística Executiva e Técnica', 'Gestão de Candidaturas & Editais', 'Assessoria de Imprensa Cultural']
  }
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: '1',
    name: 'Elton Gulamo Macie',
    role: 'Presidente do Conselho Administrativo',
    photo: '/assets/aistudio/IMG-20261217-WA0008_a6089949.jpg',
    bio: 'Lidera a visão estratégica, a governança institucional e o desenvolvimento de parcerias culturais e corporativas da G-EL Records.',
    speciality: 'Direcção Estratégica & Governança',
    experience: 'Conselho Administrativo'
  },
  {
    id: '2',
    name: 'Lucília Jerónimo Teixeira',
    role: 'Coordenadora Executiva',
    photo: '/assets/aistudio/IMG-20261217-WA0006_e5f06687.jpg',
    bio: 'Coordena as operações diárias, a gestão executiva de projectos editoriais e audiovisuais e a articulação entre equipas multidisciplinares.',
    speciality: 'Coordenação Executiva & Produção',
    experience: 'Direcção Executiva'
  },
  {
    id: '3',
    name: 'Joice Felimone Tamele',
    role: 'Oficial de Comunicação',
    photo: '/assets/aistudio/IMG-20261217-WA0003_1440ae7b.jpg',
    bio: 'Responsável pela comunicação institucional, relações públicas, assessoria de imprensa, gestão de redes sociais e campanhas publicitárias.',
    speciality: 'Comunicação & Relações Públicas',
    experience: 'Área de Comunicação'
  },
  {
    id: '4',
    name: 'Dúlcio Julião Mubai',
    role: 'Oficial de Programação',
    photo: '/assets/aistudio/IMG-20261217-WA0005_dd6a4bbc.jpg',
    bio: 'Assegura a programação cultural, a arquitectura das plataformas digitais da agência, a gestão do acervo online e a curadoria de eventos.',
    speciality: 'Programação Cultural & Digital',
    experience: 'Área de Programação'
  }
];

export const INITIAL_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'p1',
    title: 'Vozes da Terra: Campanha Visual & Cartazes do Festival',
    category: 'cartazes',
    client: 'Fundação Nacional das Artes',
    year: '2026',
    description: 'Série de 8 cartazes serigráficos e digitais para o festival internacional de música acústica e artes cénicas, explorando grafismos tradicionais e tipografia moderna.',
    image: FESTIVAL_IMAGE,
    tags: ['Identidade Visual', 'Cartazes', 'Serigrafia', 'Cultura'],
    featured: true,
    scope: ['Concepção de conceito', 'Direcção de arte', 'Ilustração vetorial', 'Aplicações para exterior'],
    testimonial: {
      quote: 'A G-EL Records captou com precisão cirúrgica a alma do festival. O impacto visual foi determinante para o recorde de afluência de público.',
      author: 'Mateus Silva',
      role: 'Director Artístico'
    }
  },
  {
    id: 'p2',
    title: 'Obra Completa: Memória Poética e Resistência',
    category: 'livros',
    client: 'Colecção Letras Vivas',
    year: '2025',
    description: 'Edição de luxo com capa dura em tecido linho e gravação a ouro. Maquetização rigorosa em grelha asséptica de 12 colunas e escolha tipográfica erudita.',
    image: EDITORIAL_IMAGE,
    tags: ['Design de Livro', 'Paginação InDesign', 'Encadernação', 'ISBN'],
    featured: true,
    scope: ['Revisão de originais', 'Maquetização de 384 páginas', 'Tratamento de fotografias de arquivo', 'Fecho de provas de cor'],
    testimonial: {
      quote: 'Um trabalho de paginação e respeito pelo livro que honra a tradição das melhores casas editoriais do mundo.',
      author: 'Dra. Luísa Cossa',
      role: 'Historiadora e Autora'
    }
  },
  {
    id: 'p3',
    title: 'Revista Horizonte Urbano - Edição Semestral de Arquitectura',
    category: 'revistas_jornais',
    client: 'Ordem dos Arquitectos & Urbanistas',
    year: '2026',
    description: 'Concepção gráfica e editorial de 140 páginas dedicada ao urbanismo sustentável, intercalando ensaios fotográficos de grande fôlego e diagramas técnicos.',
    image: EDITORIAL_IMAGE,
    tags: ['Revista Periódica', 'Direcção Editorial', 'Infografia', 'Versão Digital'],
    featured: false,
    scope: ['Projecto gráfico de raiz', 'Editoração e paginação', 'Preparação da edição digital interactiva'],
  },
  {
    id: 'p4',
    title: 'Spot Publicitário Televisivo: O Futuro Tem Raízes',
    category: 'audiovisual',
    client: 'Banco de Poupança & Investimento Comunitário',
    year: '2026',
    description: 'Filme institucional e publicitário de 60 segundos com transmissão em horário nobre, rodado em película cinematográfica com trilha sonora acústica original.',
    image: AUDIOVISUAL_IMAGE,
    tags: ['Spot Publicitário', 'Filme Institucional', 'Captação 6K', 'Sound Design'],
    featured: true,
    scope: ['Argumento e storyboard', 'Casting de 14 actores', 'Rodagem em 4 províncias', 'Pós-produção sonora'],
    testimonial: {
      quote: 'O spot transmitiu a nossa mensagem com uma carga emotiva autêntica que superou todos os objectivos de notoriedade de marca.',
      author: 'Bernardo Guimarães',
      role: 'Director de Comunicação'
    }
  },
  {
    id: 'p5',
    title: 'Capa e Paginação: Antologia das Literaturas Africanas',
    category: 'capas',
    client: 'Associação dos Escritores',
    year: '2025',
    description: 'Desenho de capa conceptual minimalista com recurso a relevo seco e verniz localizado. Composição interior harmonizada com tipos serifados de leitura contínua.',
    image: EDITORIAL_IMAGE,
    tags: ['Design de Capa', 'Tipografia', 'Acabamentos Gráficos'],
    featured: false,
    scope: ['Ilustração da capa', 'Design de contracapa e lombada', 'Paginação do miolo']
  },
  {
    id: 'p6',
    title: 'Bienal de Teatro Contemporâneo e Dança',
    category: 'cultural',
    client: 'Centro Cultural Franco-Moçambicano',
    year: '2025',
    description: 'Produção executiva integral, montagem técnica de palcos, comunicação estratégica e acolhimento de 24 companhias internacionais de teatro e performance.',
    image: FESTIVAL_IMAGE,
    tags: ['Produção Cultural', 'Gestão de Eventos', 'Relações Públicas', 'Logística'],
    featured: true,
    scope: ['Gestão de orçamento', 'Produção técnica de palco e iluminação', 'Assessoria de imprensa e redes sociais'],
    testimonial: {
      quote: 'Organização impecável, pontualidade e rigor estético do primeiro ao último minuto da bienal.',
      author: 'Clara Delacroix',
      role: 'Adida Cultural'
    }
  }
];

export const INITIAL_PUBLICATIONS: Publication[] = [
  {
    id: 'pub1',
    title: 'G-EL Records inaugura novo laboratório de pós-produção audiovisual e acabamentos editoriais',
    type: 'noticia',
    author: 'Redacção Institucional',
    date: '24 Outubro 2026',
    readTime: '3 min de leitura',
    excerpt: 'O novo espaço expande a capacidade técnica da agência para masterização em 6K, ilha de som surround e produção física de maquetes editoriais de alta fidelidade.',
    content: `A G-EL Records anunciou oficialmente a entrada em pleno funcionamento do seu novo centro integrado de criação e pós-produção cultural. O investimento contempla uma sala de cor com calibração DaVinci Resolve para cinema e publicidade, estúdio de gravação de voz e spots radiofónicos, bem como uma mesa de montagem editorial para provas físicas de encadernação e testes de papel.

Segundo o Director Geral da agência, este passo estratégico consolida a missão da G-EL Records de oferecer aos clientes públicos e privados uma resposta sem intermediários: desde a concepção do texto à rodagem do filme publicitário, passando pela paginação do livro e o lançamento do projecto perante a imprensa.

O espaço estará também aberto para oficinas de capacitação de jovens profissionais nas áreas de paginação avançada em InDesign e assistência de realização cinematográfica.`,
    coverImage: HERO_IMAGE,
    downloadAllowed: true,
    downloadUrl: '#',
    pdfFileName: 'Comunicado_Inauguracao_G-EL_Records_2026.pdf',
    views: 1420,
    digitalPages: [
      'G-EL RECORDS: INFORMAÇÃO INSTITUCIONAL\nInauguração do Laboratório Técnico Integrado\nMaputo, Outubro de 2026',
      'EXPANSÃO DAS CAPACIDADES TÉCNICAS\n- Ilha de montagem e pós-produção 6K\n- Sala de tratamento acústico para spots de rádio e dobragens\n- Oficina gráfica para provas de maquetização e encadernação artesanal',
      'IMPACTO NO SECTOR CULTURAL\nCom este espaço, a G-EL Records reforça a sua posição enquanto plataforma motora para autores literários, cineastas e marcas institucionais que exigem qualidade internacional.'
    ]
  },
  {
    id: 'pub2',
    title: 'O Renascimento do Livro Físico: Como a paginação cuidada redefine a experiência literária',
    type: 'artigo',
    author: 'Ana Cristina Tembe',
    date: '18 Outubro 2026',
    readTime: '6 min de leitura',
    excerpt: 'Um olhar detalhado sobre as escolhas tipográficas, margens áureas e ritmo de leitura na produção editorial contemporânea.',
    content: `Num mundo saturado por ecrãs e leituras efémeras, o livro impresso ganha um novo estatuto: o de objecto de arte e permanência. Quando maquetizamos um livro na G-EL Records, cada escolha é fundamentada na história da tipografia e na fisiologia do olho humano.

A escolha das fontes não é meramente ornamental. O entrelinhamento, a largura da mancha gráfica (que idealmente deve conter entre 60 a 75 caracteres por linha) e a generosidade das margens em branco criam o silêncio necessário para que as palavras do autor ressoem no leitor.

Analisamos o impacto do papel, da gramagem e da textura táctil. Um livro bem desenhado convida a ser folheado com reverência, transformando a leitura numa cerimónia sensorial intransferível.`,
    coverImage: EDITORIAL_IMAGE,
    downloadAllowed: true,
    downloadUrl: '#',
    pdfFileName: 'Ensaio_Paginacao_Editorial_Tembe.pdf',
    views: 2890,
    digitalPages: [
      'O RENASCIMENTO DO LIVRO FÍSICO\nEnsaio Editorial por Ana Cristina Tembe\nCadernos de Design G-EL Records',
      'A CIÊNCIA DA MANCHA GRÁFICA\nO ritmo da leitura depende da proporção áurea entre a margem interna, de cabeça, de corte e de pé. Uma grelha editorial estruturada liberta a prosa da monotonia.',
      'A ESCOLHA DOS TIPOS\nTipos serifados clássicos com contraste moderado reduzem a fadiga ocular em leituras extensas. O papel sem alvejantes ópticos devolve à vista o conforto natural.'
    ]
  },
  {
    id: 'pub3',
    title: 'Jornal Cultural "Vozes & Letras" - Edição nº 18 Disponível para Leitura',
    type: 'jornal_digital',
    author: 'Conselho Editorial',
    date: '12 Outubro 2026',
    readTime: '15 min de leitura',
    excerpt: 'Edição bimestral com entrevistas exclusivas a dramaturgos africanos, recensões críticas de lançamentos e guia dos festivais da temporada.',
    content: `Já se encontra em circulação a 18ª edição do jornal "Vozes & Letras", publicação editada e maquetizada pela equipa da G-EL Records. Esta edição destaca a nova vaga de dramaturgos que utilizam as línguas nacionais em palcos contemporâneos, uma reportagem de fundo sobre a recuperação de arquivos fotográficos da década de 1970 e um caderno central com poemas inéditos de doze autores emergentes.

Pode consultar a edição completa no nosso leitor digital interactivo ou descarregar o exemplar formatado para arquivo pessoal.`,
    coverImage: FESTIVAL_IMAGE,
    downloadAllowed: true,
    downloadUrl: '#',
    pdfFileName: 'Vozes_e_Letras_Edicao_18.pdf',
    views: 3410,
    digitalPages: [
      'VOZES & LETRAS | EDIÇÃO Nº 18 | BIMESTRAL\nDestaque de Capa: A Nova Dramaturgia e a Memória Oral\nEditora: G-EL Records Comunicação Cultural',
      'CADERNO PRINCIPAL: PALCOS E RESISTÊNCIA\nEntrevista com os encenadores da Companhia Nacional de Teatro sobre o papel da sátira política e do humor comunitário.',
      'RECENSÕES CRÍTICAS & LANÇAMENTOS\nQuatro novos livros em análise: a poesia urbana, os romances históricos e as investigações sobre o cinema antropológico lusófono.'
    ]
  }
];

export const INITIAL_MULTIMEDIA: MultimediaItem[] = [
  {
    id: 'm1',
    title: 'Spot Publicitário TV: Raízes da Criatividade',
    category: 'spot',
    duration: '0:45',
    videoUrl: '/videos/spot-raizes.mp4',
    thumbnail: AUDIOVISUAL_IMAGE,
    client: 'G-EL Records & Ministério da Cultura',
    releaseYear: '2026',
    description: 'Campanha de sensibilização nacional sobre a valorização dos criadores de conteúdo, autores e artistas de palco. Produção integral em câmara de cinema com iluminação natural e locução em três línguas.',
    directorsNote: 'Procurámos captar a verdade dos gestos: a mão que segura a pena, a câmara e o tambor.',
    featured: true
  },
  {
    id: 'm2',
    title: 'Documentário: Os Guardiões do Alfarrábio',
    category: 'documentario',
    duration: '24:18',
    videoUrl: '/videos/doc-alfarrabio.mp4',
    thumbnail: EDITORIAL_IMAGE,
    client: 'Associação dos Livreiros e Arquivistas',
    releaseYear: '2025',
    description: 'Média-metragem documental que retrata a vida dos últimos restauradores de encadernações antigas e vendedores de livros raros em Maputo e Beira.',
    directorsNote: 'Gravado com som directo imersivo e ópticas prime anamórficas.',
    featured: true
  },
  {
    id: 'm3',
    title: 'Vídeo Institucional: Construindo Pontes Culturais',
    category: 'institucional',
    duration: '03:10',
    videoUrl: '/videos/institucional-gel.mp4',
    thumbnail: HERO_IMAGE,
    client: 'G-EL Records Agência',
    releaseYear: '2026',
    description: 'Apresentação corporativa do ecossistema criativo da G-EL Records, demonstrando os bastidores das áreas editorial, publicitária e cinematográfica.',
    directorsNote: 'Ritmo dinâmico, grafismos minimalistas e depoimentos directos dos colaboradores.',
    featured: false
  },
  {
    id: 'm4',
    title: 'Entrevista Exclusiva: Diálogos Literários com Mia Couto e Paulina Chiziane',
    category: 'entrevista',
    duration: '42:00',
    videoUrl: '/videos/entrevista-dialogos.mp4',
    thumbnail: FESTIVAL_IMAGE,
    client: 'Programa Cultural "Palavra Viva"',
    releaseYear: '2025',
    description: 'Conversa intimista sobre o processo criativo, o desafio da circulação de livros em África e o futuro da língua portuguesa no mundo contemporâneo.',
    directorsNote: 'Captação a três câmaras num ambiente cenográfico intimista concebido pela agência.',
    featured: true
  }
];

export const INITIAL_LIBRARY: LibraryBook[] = [
  {
    id: 'b1',
    title: 'Vozes da Savana Urbana: Antologia Poética Contemporânea',
    author: 'Vários Autores (Coord. G-EL Editorial)',
    category: 'antologia',
    isbn: '978-989-8123-45-1',
    year: '2026',
    pages: 224,
    synopsis: 'Uma recolha representativa de 32 jovens poetas da África Austral de língua portuguesa, abordando as tensões entre tradição ancestral, velocidade digital e urbanização acelerada.',
    coverImage: EDITORIAL_IMAGE,
    fullReadingAvailable: true,
    downloadAllowed: true,
    downloadUrl: '#',
    fileFormat: 'PDF',
    rightsNotice: 'Obra disponibilizada com licença Creative Commons (CC BY-NC 4.0) sob autorização dos autores.',
    samplePages: [
      {
        title: 'Prólogo: A Palavra Como Território',
        content: 'Escrever na cidade não é esquecer a raiz; é plantar o baobá no meio do asfalto quente. Nesta antologia, o verso corre à velocidade das carrinhas de transporte e repousa no silêncio que antecede a chuva de Novembro.'
      },
      {
        title: 'Poema 01: Frequência Noturna',
        content: 'Pelos fios de alta tensão viajam segredos que a rádio esqueceu.\nA cidade dorme de um olho aberto, sonhando com o mar de onde vieram as palavras.\nSomos filhos do eco, mestres do recomeço.'
      },
      {
        title: 'Poema 02: Geometrias da Memória',
        content: 'Tijolo sobre tijolo, a casa de adobe aprendeu a falar ferro.\nNas paredes caiadas, a poeira vermelha escreve o mapa das despedidas.\nGuardo no bolso uma pedra polida pela água do rio Zambeze.'
      }
    ]
  },
  {
    id: 'b2',
    title: 'Tratado de Tipografia e Paginação para Livros Culturais',
    author: 'Ana Cristina Tembe & Gelson Mubai',
    category: 'ensaio',
    isbn: '978-989-8123-99-4',
    year: '2025',
    pages: 180,
    synopsis: 'Manual de referência técnica para designers editoriais, paginadores e produtores gráficos, contendo tabelas de proporcionalidade, regras de hifenação e normas internacionais de composição.',
    coverImage: HERO_IMAGE,
    fullReadingAvailable: false,
    downloadAllowed: true,
    downloadUrl: '#',
    fileFormat: 'PDF',
    rightsNotice: 'Excerto de consulta pública autorizado. Obra integral disponível para compra em livrarias parceiras.',
    samplePages: [
      {
        title: 'Capítulo 1: A Anatomia da Página',
        content: 'A página de um livro não é uma superfície passiva; é um campo de forças visuais. O designer deve compreender a relação entre o ponto tipográfico, o cícero e os milímetros físicos.'
      },
      {
        title: 'Capítulo 2: Tipos com Alma',
        content: 'Evite fontes geométricas frias em textos corridos de ficção. A transição entre hastes grossas e finas deve guiar a visão sem impor esforço muscular aos músculos ciliares dos olhos.'
      }
    ]
  },
  {
    id: 'b3',
    title: 'Revista Literária Prisma - Volume IX',
    author: 'Colectivo Editorial G-EL',
    category: 'revista_literaria',
    isbn: 'ISSN 2184-7729',
    year: '2026',
    pages: 112,
    synopsis: 'Edição especial consagrada ao conto breve e ensaios sobre fotografia documental moçambicana e angolana dos séculos XX e XXI.',
    coverImage: FESTIVAL_IMAGE,
    fullReadingAvailable: true,
    downloadAllowed: true,
    downloadUrl: '#',
    fileFormat: 'PDF',
    rightsNotice: 'Acesso livre e universal para investigadores, estudantes e leitores.',
    samplePages: [
      {
        title: 'Editorial: O Olhar Revelado',
        content: 'Neste número, colocamos frente a frente o texto escrito e a película fotográfica. Que histórias contam os rostos que a câmara registou antes da era do algoritmo?'
      },
      {
        title: 'Conto: A Bicicleta do Carteiro',
        content: 'No tempo em que as cartas chegavam com aroma de maresia, o carteiro Zacarias sabia de cor as lágrimas que cada envelope trazia antes mesmo de bater à porta.'
      }
    ]
  },
  {
    id: 'b4',
    title: 'Crónicas do Cinema e da Paisagem Sonora',
    author: 'Carlos Manganhela',
    category: 'livro',
    isbn: '978-989-8123-12-8',
    year: '2025',
    pages: 260,
    synopsis: 'Reflexões sobre a realização audiovisual no continente africano, abordando captação sonora em ambientes urbanos densos e construção narrativa sem clichés exóticos.',
    coverImage: AUDIOVISUAL_IMAGE,
    fullReadingAvailable: false,
    downloadAllowed: false,
    fileFormat: 'PDF',
    rightsNotice: 'Todos os direitos reservados à G-EL Records e ao autor. Consulta de sinopse e ficha técnica autorizada.',
    samplePages: [
      {
        title: 'Introdução: O Ruído que Ensina',
        content: 'O som de uma cidade como Maputo não pode ser silenciado por filtros digitais. O marulho dos motores, o canto das vendedeiras de caju e o vento do Índico constituem a partitura onde o cinema respira.'
      }
    ]
  }
];

export const INITIAL_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'op1',
    title: 'Prémio Literário G-EL 2026: Novos Talentos da Poesia e Conto',
    type: 'concurso',
    deadline: '15 Dezembro 2026',
    status: 'aberto',
    description: 'Concurso literário aberto a autores com idades entre os 18 e os 35 anos. Os três manuscritos vencedores serão editados, maquetizados, impressos e distribuídos pela G-EL Records com apoio financeiro integral.',
    requirements: [
      'Original inédito em língua portuguesa (mínimo 40 páginas, máximo 120 páginas)',
      'Autor residente num país de língua oficial portuguesa',
      'Ficheiro em formato PDF ou DOCX acompanhado de sinopse',
      'Declaração de autoria e originalidade assinada'
    ],
    benefits: 'Publicação profissional com tiragem de 1.000 exemplares, prémio pecuniário de 150.000 MT / 2.000 EUR e distribuição na Biblioteca Digital e livrarias.',
    formFields: [
      { name: 'nome', label: 'Nome Completo do Autor', type: 'text', required: true, placeholder: 'Ex: Manuel António Chissano' },
      { name: 'email', label: 'Correio Electrónico (E-mail)', type: 'email', required: true, placeholder: 'autor@dominio.com' },
      { name: 'telefone', label: 'Contacto Telefónico / WhatsApp', type: 'tel', required: true, placeholder: '+258 84 000 0000' },
      { name: 'generoLiterario', label: 'Género da Obra', type: 'select', required: true, options: ['Poesia', 'Conto Curto', 'Crónica', 'Novela Breve'] },
      { name: 'tituloObra', label: 'Título Provisório da Obra', type: 'text', required: true, placeholder: 'Ex: Canto das Sombras Claras' },
      { name: 'sinopse', label: 'Sinopse Resumida (até 250 palavras)', type: 'textarea', required: true, placeholder: 'Descreva a temática central da sua obra...' }
    ]
  },
  {
    id: 'op2',
    title: 'Casting & Audência: Spots Publicitários e Ficção 2026/2027',
    type: 'casting',
    deadline: '30 Novembro 2026',
    status: 'aberto',
    description: 'Selecção de actores, actrizes, modelos e narradores/locutores de voz para o catálogo de produções publicitárias de televisão, rádio e ficção cinematográfica da G-EL Records.',
    requirements: [
      'Idades entre os 16 e os 70 anos',
      'Disponibilidade para ensaios e filmagens na região metropolitana',
      'Envio de 2 fotografias actuais (rosto e corpo inteiro) ou link de apresentação em vídeo'
    ],
    benefits: 'Remuneração compatível com tabela profissional de publicidade e integração na base de dados de castings exclusivos da agência.',
    formFields: [
      { name: 'nome', label: 'Nome Completo', type: 'text', required: true, placeholder: 'Ex: Sandra Beatriz Langa' },
      { name: 'email', label: 'E-mail', type: 'email', required: true, placeholder: 'sandra@email.com' },
      { name: 'telefone', label: 'Contacto WhatsApp', type: 'tel', required: true, placeholder: '+258 82 000 0000' },
      { name: 'perfil', label: 'Área de Interesse', type: 'select', required: true, options: ['Representação / Actores', 'Locução e Dobragem de Voz', 'Figuração Especial', 'Modelagem Publicitária'] },
      { name: 'experiencia', label: 'Experiência Anterior ou Link de Portfólio / Vídeo', type: 'textarea', required: false, placeholder: 'Insira links do YouTube/Drive ou descreva trabalhos anteriores...' }
    ]
  },
  {
    id: 'op3',
    title: 'Oficina Intensiva: Paginação e Composição Editorial com InDesign',
    type: 'formacao',
    deadline: '20 Novembro 2026',
    status: 'aberto',
    description: 'Formação presencial e online de 40 horas leccionada pelos designers seniores da G-EL Records, abordando grelhas de paginação, preparação para gráficas e criação de e-books interactivos.',
    requirements: [
      'Conhecimentos básicos de informática e design gráfico',
      'Computador com software instalado (fornecemos licenças de formação temporárias)'
    ],
    benefits: 'Certificado de conclusão emitido pela G-EL Records e oportunidade de estágio curricular remunerado para os dois melhores formandos.',
    formFields: [
      { name: 'nome', label: 'Nome Completo', type: 'text', required: true },
      { name: 'email', label: 'E-mail Institucional ou Pessoal', type: 'email', required: true },
      { name: 'telefone', label: 'Contacto Telefónico', type: 'tel', required: true },
      { name: 'modalidade', label: 'Modalidade Preferida', type: 'select', required: true, options: ['Presencial (Estúdios G-EL)', 'Online em Tempo Real'] },
      { name: 'motivacao', label: 'Breve Motivação para a Candidatura', type: 'textarea', required: true }
    ]
  }
];

export const INITIAL_REGISTRATIONS: RegistrationSubmission[] = [
  {
    id: 'sub-001',
    opportunityId: 'op1',
    opportunityTitle: 'Prémio Literário G-EL 2026: Novos Talentos da Poesia e Conto',
    candidateName: 'Tiago Armando Matsinhe',
    candidateEmail: 'tiago.matsinhe@gmail.com',
    candidatePhone: '+258 84 712 9012',
    submittedAt: '2026-10-25 14:32',
    status: 'em_analise',
    notes: 'Manuscrito poético de 68 páginas recebido. Excelente nível estilístico.',
    formData: {
      tituloObra: 'As Sombras da Rua das Flores',
      generoLiterario: 'Poesia',
      sinopse: 'Poemas sobre as transformações urbanas do porto de pesca e a despedida dos navios.'
    }
  },
  {
    id: 'sub-002',
    opportunityId: 'op2',
    opportunityTitle: 'Casting & Audência: Spots Publicitários e Ficção 2026/2027',
    candidateName: 'Yara Esperança Sitoe',
    candidateEmail: 'yara.sitoe@outlook.com',
    candidatePhone: '+258 87 341 8899',
    submittedAt: '2026-10-26 11:15',
    status: 'aprovado',
    notes: 'Perfil vocal excepcional para spots radiofónicos e dicção clara em português.',
    formData: {
      perfil: 'Locução e Dobragem de Voz',
      experiencia: 'Locutora de rádio universitária durante 3 anos.'
    }
  }
];

export const INITIAL_QUOTES: QuoteRequest[] = [
  {
    id: 'quote-101',
    clientName: 'Fernando Alface',
    clientEmail: 'f.alface@empresa-mocambique.mz',
    clientPhone: '+258 84 123 4567',
    organization: 'Grupo Mineiro & Logística Austral',
    serviceType: 'Audiovisual + Paginação de Relatório Anual',
    budgetRange: 'Médio / Corporativo',
    timeline: '30 dias',
    description: 'Necessitamos da produção de um vídeo institucional de 3 minutos e da paginação e fecho gráfico do nosso Relatório de Sustentabilidade de 90 páginas com versão PDF interactiva.',
    submittedAt: '2026-10-26 16:40',
    status: 'novo'
  }
];
