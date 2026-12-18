import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  buildPdfDocumentBytes,
  sanitizePdfFileName,
  type PdfDocumentSection,
} from './src/utils/pdfGenerator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = path.resolve(__dirname, '.uploads');
const SAFE_MEDIA_FILENAME = /^[a-zA-Z0-9_-]+\.(mp4|webm|mov|m4v|ogg|ogv)$/;

const MIME_BY_EXT: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v',
  '.ogg': 'video/ogg',
  '.ogv': 'video/ogg',
};

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function resolveVideoExtension(rawName: string, contentType: string): string | null {
  const lowerName = rawName.toLowerCase();
  for (const ext of Object.keys(MIME_BY_EXT)) {
    if (lowerName.endsWith(ext)) return ext;
  }
  const lowerMime = contentType.toLowerCase();
  if (lowerMime.includes('webm')) return '.webm';
  if (lowerMime.includes('quicktime')) return '.mov';
  if (lowerMime.includes('ogg')) return '.ogg';
  if (lowerMime.includes('mp4') || lowerMime.includes('octet-stream')) return '.mp4';
  return null;
}

const GEMINI_SYSTEM_INSTRUCTION = `És o Assistente Virtual Oficial da G-EL Records (Agência de Comunicação, Publicidade e Produção Cultural), localizada na Cidade de Xai-Xai, EN1, Província de Gaza, Moçambique.
Responde sempre em Português claro, cordial, profissional e objectivo.

IDENTIDADE E HISTÓRIA DA G-EL RECORDS:
- Origem: A G-EL Records nasceu da evolução da Tropical Design, um projecto que começou dedicado à produção de cartazes, trabalhos académicos, maquetização de relatórios e design gráfico. Cresceu para captação de vídeos, edição fotográfica e produção audiovisual até se afirmar como agência integral de comunicação, publicidade e produção cultural em Moçambique (mais de 10 anos de experiência / fundada em 2014).
- Missão: Criar soluções criativas e estratégicas em comunicação, unindo audiovisual, design gráfico e editorial para fortalecer marcas, contar histórias com impacto e entregar trabalhos de elevada qualidade e profissionalismo.
- Visão: Ser uma agência de referência no mercado da comunicação e publicidade, reconhecida pela criatividade, inovação e excelência técnica, contribuindo para o crescimento de marcas e projetos a nível nacional e internacional.
- Valores: Criatividade com propósito; Qualidade e rigor; Profissionalismo; Inovação constante; Compromisso com o cliente; Experiência e confiança (10 anos de atuação).

CORPO ADMINISTRATIVO (OFICIAIS):
- Elton Gulamo Macie — Presidente do Conselho Administrativo (Direcção Estratégica & Governança)
- Lucília Jerónimo Teixeira — Coordenadora Executiva (Coordenação Executiva & Produção)
- Joice Felimone Tamele — Oficial de Comunicação (Comunicação & Relações Públicas)
- Dúlcio Julião Mubai — Oficial de Programação (Programação Cultural & Digital)

SERVIÇOS PRINCIPAIS:
01. Serviços Gráficos e Publicitários (Identidade Visual, Branding, Campanhas 360°, Cartazes & Outdoors)
02. Maquetização e Paginação de Livros (Grelhas tipográficas, Adobe InDesign, impressão offset, provas digitais)
03. Produção Editorial e Curadoria (Revisão, ISBN/Depósito Legal, supervisão gráfica, lançamentos)
04. Criação de Revistas e Jornais (Direcção de arte, periódicos impressos e digitais interactivos)
05. Produção Cinematográfica e Audiovisual (Documentários, curtas-metragens, vídeos institucionais, captação 4K/6K, color grading)
06. Spots Publicitários e Comerciais (Rádio, TV, redes sociais, motion graphics 2D/3D, locução)
07. Fotografia Profissional e de Estúdio (Retratos editoriais, espectáculos, documentação cultural, catálogo de produtos)
08. Produção Cultural e Gestão de Eventos (Festivais, feiras de livros, concursos artísticos, editais e assessoria)

CONTACTOS, LOCALIZAÇÃO E HORÁRIOS:
- Sede & Estúdios: Cidade de Xai-Xai, EN1, Província de Gaza, Moçambique
- Telefone / WhatsApp: (+258) 83 35 94 220
- E-mail institucional: infogelrecords@gmail.com
- Horário de atendimento: Segunda a Sexta-feira das 08:30 às 18:00; Sábados das 09:00 às 13:00 (apenas com marcação prévia).
- Apoios / Doações à equipa e projectos culturais: Via M-Kesh, e-Mola, Transferência Bancária ou Apoio Directo no botão "Doar" do site.

REGRAS DE ATENDIMENTO E MARCAÇÃO DE CONSULTA:
1. Podes responder a qualquer dúvida sobre a agência, serviços, equipa, portfólio, livros da biblioteca digital, publicações, vídeos multimédia, inscrições/editais abertos, contactos e doações.
2. Quando o visitante quiser marcar uma consulta, reunião ou atendimento presencial/online:
   - Recolhe de forma amigável os dados obrigatórios antes de chamar a ferramenta "schedule_consultation": Nome completo/empresa, Telefone ou WhatsApp, E-mail válido, Serviço/assunto pretendido, Data preferida, Horário preferido (dentro do expediente Seg-Sex 08:30-18:00 ou Sáb 09:00-13:00) e Modalidade (Presencial (Xai-Xai EN1), Videochamada Online, ou Chamada Telefónica / WhatsApp).
   - Se faltarem alguns dados, pergunta de forma clara e breve o que falta.
   - Assim que tiveres todos os dados obrigatórios, chama imediatamente a ferramenta "schedule_consultation" para registar a marcação oficial no sistema da agência.
   - Também podes sugerir que o utilizador use a aba "Marcar Consulta" dentro deste assistente caso prefira preencher o formulário rápido.
3. Nunca inventes preços fixos em dinheiro para orçamentos personalizados; explica que os valores variam conforme o escopo e convida a marcar uma consulta ou enviar briefing.`;

const ASSISTANT_TOOLS = [
  {
    type: 'function' as const,
    name: 'schedule_consultation',
    description:
      'Regista formalmente a marcação de uma consulta ou reunião de atendimento com a equipa da G-EL Records depois de recolher todos os dados obrigatórios do cliente.',
    parameters: {
      type: 'object',
      properties: {
        clientName: {
          type: 'string',
          description: 'Nome completo do cliente ou da empresa.',
        },
        clientPhone: {
          type: 'string',
          description: 'Contacto telefónico ou número WhatsApp.',
        },
        clientEmail: {
          type: 'string',
          description: 'Endereço de e-mail válido do cliente.',
        },
        organization: {
          type: 'string',
          description: 'Nome da instituição ou empresa (opcional).',
        },
        serviceTopic: {
          type: 'string',
          description:
            'Tema ou serviço pretendido na consulta (ex: Design Gráfico, Paginação de Livro, Spot Publicitário, Produção Cultural, Orçamento).',
        },
        preferredDate: {
          type: 'string',
          description: 'Data pretendida para a consulta (ex: 2026-12-22 ou 22 de Dezembro).',
        },
        preferredTime: {
          type: 'string',
          description: 'Horário pretendido (ex: 10:00, 14:30).',
        },
        modality: {
          type: 'string',
          description:
            'Modalidade: "Presencial (Xai-Xai EN1)", "Videochamada Online", ou "Chamada Telefónica / WhatsApp".',
        },
        notes: {
          type: 'string',
          description: 'Notas ou objectivo específico da consulta (opcional).',
        },
      },
      required: [
        'clientName',
        'clientPhone',
        'clientEmail',
        'serviceTopic',
        'preferredDate',
        'preferredTime',
        'modality',
      ],
    },
  },
  {
    type: 'function' as const,
    name: 'navigate_to_section',
    description:
      'Navega a página do site para uma secção específica quando o utilizador pedir para ver ou abrir uma área do portal.',
    parameters: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          enum: [
            'inicio',
            'sobre',
            'servicos',
            'portfolio',
            'publicacoes',
            'multimedia',
            'biblioteca',
            'inscricoes',
            'contactos',
          ],
          description: 'Identificador da secção do site para abrir.',
        },
      },
      required: ['section'],
    },
  },
];

const ALLOWED_NAV_SECTIONS = new Set([
  'inicio',
  'sobre',
  'servicos',
  'portfolio',
  'publicacoes',
  'multimedia',
  'biblioteca',
  'inscricoes',
  'contactos',
]);

function validateServerConsultationArgs(args: Record<string, unknown>): {
  valid: boolean;
  error?: string;
  booking?: {
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    organization?: string;
    serviceTopic: string;
    preferredDate: string;
    preferredTime: string;
    modality: string;
    notes?: string;
  };
} {
  const clientName = String(args.clientName || '').trim();
  const clientEmail = String(args.clientEmail || '').trim();
  const clientPhone = String(args.clientPhone || '').trim();
  const organization = String(args.organization || '').trim();
  const serviceTopic = String(args.serviceTopic || '').trim();
  const preferredDate = String(args.preferredDate || '').trim();
  const preferredTime = String(args.preferredTime || '').trim();
  const modality = String(args.modality || '').trim();
  const notes = String(args.notes || '').trim();

  if (clientName.length < 2) return { valid: false, error: 'Nome completo inválido ou em falta.' };
  if (!clientEmail.includes('@') || !clientEmail.includes('.')) {
    return { valid: false, error: 'Endereço de e-mail inválido ou em falta.' };
  }
  if (clientPhone.length < 6) return { valid: false, error: 'Contacto telefónico inválido ou em falta.' };
  if (serviceTopic.length < 2) return { valid: false, error: 'Assunto ou serviço pretendido em falta.' };
  if (preferredDate.length < 4) return { valid: false, error: 'Data pretendida em falta.' };
  if (preferredTime.length < 3) return { valid: false, error: 'Horário pretendido em falta.' };
  if (modality.length < 3) return { valid: false, error: 'Modalidade da consulta em falta.' };

  return {
    valid: true,
    booking: {
      clientName,
      clientEmail,
      clientPhone,
      organization: organization || undefined,
      serviceTopic,
      preferredDate,
      preferredTime,
      modality,
      notes: notes || undefined,
    },
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post(
    '/api/documents/pdf',
    express.urlencoded({ extended: true, limit: '2mb' }),
    express.json({ limit: '2mb' }),
    (req: Request, res: Response) => {
      try {
        let data: Record<string, unknown> = {};
        if (typeof req.body?.payload === 'string') {
          data = JSON.parse(req.body.payload) as Record<string, unknown>;
        } else if (req.body && typeof req.body === 'object') {
          data = req.body as Record<string, unknown>;
        }

        const title = String(data.title || 'Publicação Oficial').slice(0, 300);
        const categoryLabel = String(data.categoryLabel || 'G-EL Records').slice(0, 120);
        const author = String(data.author || 'Redacção G-EL Records').slice(0, 160);
        const date = String(data.date || '').slice(0, 100);
        const subtitle = typeof data.subtitle === 'string' ? data.subtitle.slice(0, 500) : undefined;
        const footerNotice =
          typeof data.footerNotice === 'string' ? data.footerNotice.slice(0, 240) : undefined;
        const filename = sanitizePdfFileName(
          typeof data.filename === 'string' ? data.filename : undefined,
          title
        );

        const rawSections = Array.isArray(data.sections) ? data.sections : [];
        const sections: PdfDocumentSection[] = rawSections
          .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
          .slice(0, 60)
          .map((s) => ({
            heading: typeof s.heading === 'string' ? s.heading.slice(0, 200) : undefined,
            body: String(s.body || '').slice(0, 40000),
          }));

        const pdfBytes = buildPdfDocumentBytes({
          filename,
          title,
          categoryLabel,
          author,
          date,
          subtitle,
          sections,
          footerNotice,
        });

        const encodedUtf8Name = encodeURIComponent(filename);
        res.status(200);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${filename}"; filename*=UTF-8''${encodedUtf8Name}`
        );
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Content-Length', String(pdfBytes.length));
        res.send(Buffer.from(pdfBytes));
      } catch {
        res.status(400).json({ error: 'Não foi possível gerar o documento PDF solicitado.' });
      }
    }
  );

  app.post('/api/assistant', express.json({ limit: '1mb' }), async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'O Assistente IA requer a configuração de GEMINI_API_KEY em Settings > Secrets. Entretanto pode marcar consulta directamente na aba "Marcar Consulta".',
      });
      return;
    }

    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages: Array<{ role: 'user' | 'assistant'; text: string }> = rawMessages
      .filter(
        (m: unknown): m is { role: 'user' | 'assistant'; text: string } =>
          Boolean(m) &&
          typeof m === 'object' &&
          ((m as { role?: string }).role === 'user' || (m as { role?: string }).role === 'assistant') &&
          typeof (m as { text?: string }).text === 'string' &&
          (m as { text: string }).text.trim().length > 0
      )
      .slice(-16);

    if (messages.length === 0) {
      res.status(400).json({ error: 'Envie uma mensagem para conversar com o assistente.' });
      return;
    }

    const catalogContext = req.body?.catalogContext;
    let dynamicContextNote = '';
    if (catalogContext && typeof catalogContext === 'object') {
      const parts: string[] = [];
      if (Array.isArray(catalogContext.portfolioTitles) && catalogContext.portfolioTitles.length > 0) {
        parts.push(`Trabalhos em Portfólio: ${catalogContext.portfolioTitles.slice(0, 12).join('; ')}`);
      }
      if (Array.isArray(catalogContext.publicationTitles) && catalogContext.publicationTitles.length > 0) {
        parts.push(`Publicações recentes: ${catalogContext.publicationTitles.slice(0, 10).join('; ')}`);
      }
      if (Array.isArray(catalogContext.multimediaTitles) && catalogContext.multimediaTitles.length > 0) {
        parts.push(`Vídeos em Multimédia: ${catalogContext.multimediaTitles.slice(0, 10).join('; ')}`);
      }
      if (Array.isArray(catalogContext.libraryTitles) && catalogContext.libraryTitles.length > 0) {
        parts.push(`Obras na Biblioteca Digital: ${catalogContext.libraryTitles.slice(0, 10).join('; ')}`);
      }
      if (Array.isArray(catalogContext.openOpportunities) && catalogContext.openOpportunities.length > 0) {
        parts.push(`Editais / Inscrições abertas: ${catalogContext.openOpportunities.slice(0, 10).join('; ')}`);
      }
      if (parts.length > 0) {
        dynamicContextNote = `\n\nCATÁLOGO ACTUAL DO SITE EM TEMPO REAL:\n${parts.join('\n')}`;
      }
    }

    const systemInstruction = `${GEMINI_SYSTEM_INSTRUCTION}${dynamicContextNote}`;
    const turnInputs = messages.map((m) => ({
      type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
      content: [{ type: 'text' as const, text: m.text.trim() }],
    }));

    const callAssistantModel = async (
      inputPayload: unknown,
      activeModel: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite',
      timeoutMs: number
    ) => {
      const requestPromise = ai.interactions.create({
        model: activeModel,
        input: inputPayload as any,
        system_instruction: systemInstruction,
        tools: ASSISTANT_TOOLS,
        ...(activeModel === 'gemini-4-hydrogen'
          ? { generation_config: { thinking_level: 'low' as const } }
          : {}),
        store: false,
      });

      let timerId: ReturnType<typeof setTimeout> | undefined;
      const timeoutPromise = new Promise<never>((_resolve, reject) => {
        timerId = setTimeout(() => {
          const timeoutError = new Error(`Model ${activeModel} timed out after ${timeoutMs}ms`);
          (timeoutError as { status?: number }).status = 504;
          reject(timeoutError);
        }, timeoutMs);
      });

      try {
        return await Promise.race([requestPromise, timeoutPromise]);
      } finally {
        if (timerId) clearTimeout(timerId);
      }
    };

    const runWithRetryAndFallback = async (inputPayload: unknown) => {
      const attempts: Array<{
        model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
        timeoutMs: number;
      }> = [
        { model: 'gemini-4-hydrogen', timeoutMs: 8000 },
        { model: 'gemini-3.5-flash-lite', timeoutMs: 15000 },
      ];

      let lastErr: unknown = null;
      for (const attempt of attempts) {
        try {
          const result = await callAssistantModel(inputPayload, attempt.model, attempt.timeoutMs);
          return { result, usedModel: attempt.model };
        } catch (err: unknown) {
          lastErr = err;
          const status =
            typeof (err as { status?: unknown })?.status === 'number'
              ? (err as { status: number }).status
              : 500;
          if (status !== 503 && status !== 504 && status !== 429 && status !== 500) {
            throw err;
          }
        }
      }
      throw lastErr;
    };

    try {
      const { result: interaction1, usedModel } = await runWithRetryAndFallback(turnInputs);

      const functionCalls = (interaction1.steps ?? []).filter(
        (step): step is Extract<typeof step, { type: 'function_call' }> =>
          step.type === 'function_call'
      );

      let consultationReceipt:
        | (NonNullable<ReturnType<typeof validateServerConsultationArgs>['booking']> & {
            referenceCode: string;
            bookedAt: string;
          })
        | null = null;
      let navigationTarget: string | null = null;

      if (functionCalls.length > 0) {
        const resultSteps = functionCalls.map((call) => {
          const args = (call.arguments ?? {}) as Record<string, unknown>;

          if (call.name === 'schedule_consultation') {
            const checked = validateServerConsultationArgs(args);
            if (!checked.valid || !checked.booking) {
              return {
                type: 'function_result' as const,
                call_id: call.id,
                name: call.name,
                result: JSON.stringify({ status: 'validation_error', error: checked.error }),
              };
            }
            const referenceCode = `CONS-${Math.floor(100000 + Math.random() * 900000)}`;
            const now = new Date();
            const bookedAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
              now.getDate()
            ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
              now.getMinutes()
            ).padStart(2, '0')}`;

            consultationReceipt = {
              ...checked.booking,
              referenceCode,
              bookedAt,
            };

            return {
              type: 'function_result' as const,
              call_id: call.id,
              name: call.name,
              result: JSON.stringify({
                status: 'confirmed',
                referenceCode,
                ...checked.booking,
              }),
            };
          }

          if (call.name === 'navigate_to_section') {
            const sec = String(args.section || '').trim();
            if (ALLOWED_NAV_SECTIONS.has(sec)) {
              navigationTarget = sec;
              return {
                type: 'function_result' as const,
                call_id: call.id,
                name: call.name,
                result: JSON.stringify({ status: 'ok', section: sec }),
              };
            }
            return {
              type: 'function_result' as const,
              call_id: call.id,
              name: call.name,
              result: JSON.stringify({ status: 'error', error: 'Secção desconhecida.' }),
            };
          }

          return {
            type: 'function_result' as const,
            call_id: call.id,
            name: call.name,
            result: JSON.stringify({ error: `Função desconhecida: ${call.name}` }),
          };
        });

        const interaction2 = await callAssistantModel(
          [...turnInputs, ...(interaction1.steps ?? []), ...resultSteps],
          usedModel,
          10000
        ).catch(async () => {
          const fallback = await runWithRetryAndFallback([
            ...turnInputs,
            ...(interaction1.steps ?? []),
            ...resultSteps,
          ]);
          return fallback.result;
        });

        res.json({
          reply:
            interaction2.output_text?.trim() ||
            'Pedido processado com sucesso pelo Assistente Virtual da G-EL Records.',
          consultationReceipt,
          navigationTarget,
        });
        return;
      }

      res.json({
        reply:
          interaction1.output_text?.trim() ||
          'Como posso ajudar com informações sobre a G-EL Records ou marcação de consulta?',
        consultationReceipt: null,
        navigationTarget: null,
      });
    } catch (error: unknown) {
      const status =
        typeof (error as { status?: unknown })?.status === 'number'
          ? (error as { status: number }).status
          : 500;
      const rawMessage = error instanceof Error ? error.message : 'Erro ao comunicar com o assistente.';
      console.error('Gemini assistant error:', rawMessage);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          status === 401 || status === 403
            ? 'Erro de autenticação na API Gemini. Verifique a chave configurada em Settings > Secrets.'
            : status === 429
            ? 'Limite temporário de pedidos atingido. Aguarde alguns instantes ou utilize a aba "Marcar Consulta".'
            : 'Não foi possível obter resposta do Assistente IA neste momento. Pode também usar a aba "Marcar Consulta".',
      });
    }
  });

  app.post(
    '/api/media/upload',
    express.raw({
      type: ['video/*', 'application/octet-stream'],
      limit: '60mb',
    }),
    (req: Request, res: Response) => {
      const body = req.body;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        res.status(400).json({ error: 'Ficheiro de vídeo vazio ou inválido.' });
        return;
      }

      const rawHeaderName = String(req.headers['x-file-name'] || 'video.mp4');
      let decodedName = 'video.mp4';
      try {
        decodedName = decodeURIComponent(rawHeaderName);
      } catch {
        decodedName = rawHeaderName;
      }

      const ext = resolveVideoExtension(decodedName, String(req.headers['content-type'] || ''));
      if (!ext) {
        res.status(400).json({ error: 'Formato de vídeo não suportado. Use MP4, WebM, MOV ou OGG.' });
        return;
      }

      const fileName = `vid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
      const targetPath = path.join(UPLOADS_DIR, fileName);

      fs.writeFile(targetPath, body, (err) => {
        if (err) {
          res.status(500).json({ error: 'Erro ao guardar vídeo no servidor.' });
          return;
        }
        res.json({ url: `/api/media/${fileName}`, size: body.length });
      });
    }
  );

  app.get('/api/media/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!SAFE_MEDIA_FILENAME.test(filename)) {
      res.status(400).json({ error: 'Nome de ficheiro inválido.' });
      return;
    }

    const filePath = path.join(UPLOADS_DIR, filename);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Vídeo não encontrado.' });
      return;
    }

    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const ext = path.extname(filename).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'video/mp4';
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = Number.parseInt(parts[0], 10);
      const end = parts[1] ? Number.parseInt(parts[1], 10) : totalSize - 1;
      if (Number.isNaN(start) || start >= totalSize || end >= totalSize || start > end) {
        res.status(416).set('Content-Range', `bytes */${totalSize}`).end();
        return;
      }
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Length': totalSize,
      'Accept-Ranges': 'bytes',
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
    });
    fs.createReadStream(filePath).pipe(res);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`G-EL Records server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
