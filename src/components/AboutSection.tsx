import React from 'react';
import { motion } from 'motion/react';
import { EDITORIAL_IMAGE } from '../data/initialData';
import { TeamSection } from './TeamSection';
import { Compass, Eye, ShieldCheck, CheckCircle } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section className="py-16 lg:py-20 bg-red-50 border-b border-red-200 text-red-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 lg:space-y-20">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl space-y-4"
        >
          <div className="text-xs uppercase tracking-widest text-red-600 font-mono font-semibold">
            Capítulo 01 · Identidade Institucional
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-red-950 leading-tight">
            Uma agência que nasce da paixão pela arte, cultura e comunicação.
          </h2>
          <p className="text-base sm:text-lg text-red-900/80 leading-relaxed font-normal">
            Fundada com a convicção de que a comunicação deve ser simultaneamente elegante, tecnicamente irrepreensível e profundamente enraizada na cultura, a <strong className="text-red-700 font-semibold">G-EL Records</strong> actua como um ecossistema criativo integral.
          </p>
        </motion.div>

        {/* Story & Visual Duo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6 text-red-950/85 leading-relaxed text-base"
          >
            <h3 className="text-xl font-bold text-red-950">
              A Nossa História: Da Tropical Design à G-EL Records
            </h3>
            <p>
              A G-EL Records nasceu da evolução da Tropical Design, um projecto que começou de forma modesta, dedicado à produção de cartazes, trabalhos académicos, maquetização de relatórios e serviços de design gráfico. Com o passar do tempo, o projecto cresceu, expandiu as suas competências e abraçou novas áreas, como a captação de vídeos, edição de fotografias e produção audiovisual.
            </p>
            <p>
              O que inicialmente era um pequeno projecto de design transformou-se numa estrutura com uma visão muito maior: tornar-se uma agência capaz de responder a diferentes necessidades de comunicação, publicidade e produção cultural. Foi dessa transformação, crescimento e ambição que surgiu a G-EL Records, hoje orientada para o desenvolvimento de grandes ideias, projectos e soluções criativas, com o propósito de se afirmar como uma referência no sector em Moçambique.
            </p>

            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-white border border-red-200 rounded-lg hover:border-red-400 transition-colors">
                <div className="font-bold text-red-900 text-sm">Estúdios Próprios</div>
                <div className="text-red-800/80 mt-0.5">Gravação, mistura de áudio e calibragem de cor DaVinci</div>
              </div>
              <div className="p-4 bg-white border border-red-200 rounded-lg hover:border-red-400 transition-colors">
                <div className="font-bold text-red-900 text-sm">Oficina de Provas</div>
                <div className="text-red-800/80 mt-0.5">Impressão de maquetes físicas de livros e provas de cor</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="rounded-xl overflow-hidden border border-red-200 shadow-sm bg-white aspect-[4/3] group">
              <img
                src={EDITORIAL_IMAGE}
                alt="Processo de paginação e maquetização editorial na G-EL Records"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="mt-3 text-xs text-red-800/80 flex items-center justify-between">
              <span>Mesa de provas editoriais e tipografia da G-EL Records</span>
              <span className="font-mono text-[10px] font-semibold text-red-600">XAI-XAI · EN1</span>
            </div>
          </motion.div>
        </div>

        {/* Missão, Visão e Valores (3 Pillar Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.32, delay: 0, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white p-8 rounded-xl border border-red-200 space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="w-10 h-10 bg-red-50 text-red-600 rounded flex items-center justify-center border border-red-100">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-red-950">Missão</h3>
            <p className="text-sm text-red-900/80 leading-relaxed">
              Criar soluções criativas e estratégicas em comunicação, unindo audiovisual, design gráfico e editorial para fortalecer marcas, contar histórias com impacto e entregar trabalhos de elevada qualidade e profissionalismo.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.32, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white p-8 rounded-xl border-2 border-red-600 space-y-4 shadow-xs hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="w-10 h-10 bg-red-600 text-white rounded flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-red-950">Visão</h3>
            <p className="text-sm text-red-900/80 leading-relaxed">
              Ser uma agência de referência no mercado da comunicação e publicidade, reconhecida pela criatividade, inovação e excelência técnica, contribuindo para o crescimento de marcas e projetos a nível nacional e internacional.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.32, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white p-8 rounded-xl border border-red-200 space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="w-10 h-10 bg-red-50 text-red-600 rounded flex items-center justify-center border border-red-100">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-red-950">Valores</h3>
            <ul className="text-sm text-red-900/80 space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-1" />
                <span><strong className="text-red-950">Criatividade com propósito:</strong> cada projeto nasce de ideias autênticas e bem fundamentadas.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-1" />
                <span><strong className="text-red-950">Qualidade e rigor:</strong> compromisso com altos padrões técnicos e estéticos.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-1" />
                <span><strong className="text-red-950">Profissionalismo:</strong> ética, responsabilidade e respeito em todas as etapas do trabalho.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-1" />
                <span><strong className="text-red-950">Inovação constante:</strong> actualização contínua em tendências, técnicas e tecnologias.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-1" />
                <span><strong className="text-red-950">Compromisso com o cliente:</strong> escuta ativa, proximidade e foco em resultados.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-1" />
                <span><strong className="text-red-950">Experiência e confiança:</strong> 10 anos de atuação no mundo da comunicação ao serviço de soluções eficazes.</span>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Multidisciplinary Team */}
        <TeamSection embedded />
      </div>
    </section>
  );
};

