import React from 'react';
import { useApp } from '../context/AppContext';
import { SectionId } from '../types';
import { ShieldCheck, ArrowUp, MessageCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveSection } = useApp();

  const handleNav = (id: SectionId) => {
    setActiveSection(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-red-50 text-red-900 border-t-2 border-red-200 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pb-16 space-y-12">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Brand Col */}
          <div className="md:col-span-5 space-y-4">
            <div className="relative block w-[164px] h-[62px] overflow-hidden rounded">
              <img
                src="/assets/aistudio/IMG-20261218-WA0126_84ce4f5a.jpg"
                alt="G-EL Records · Agência de Publicidade"
                className="absolute max-w-none w-[154.3%] h-auto -left-[38%] -top-[141%] select-none pointer-events-none mix-blend-multiply"
              />
            </div>

            <p className="text-red-900/80 text-xs leading-relaxed max-w-sm">
              Agência de comunicação, publicidade e produção cultural. Especializada em design gráfico e identidades de marca, maquetização de livros e jornais, produção audiovisual 6K e curadoria de eventos culturais.
            </p>

            <div className="text-[11px] text-red-600 font-mono font-semibold">
              CIDADE DE XAI-XAI, EN1 · MOÇAMBIQUE
            </div>
          </div>

          {/* Navigation Links Col */}
          <div className="md:col-span-4 grid grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <div className="font-semibold text-red-950 uppercase font-mono text-[11px] tracking-wider">
                Menu Principal
              </div>
              <ul className="space-y-1.5 text-red-800">
                <li><button onClick={() => handleNav('inicio')} className="hover:text-red-600 transition-colors">Início</button></li>
                <li><button onClick={() => handleNav('sobre')} className="hover:text-red-600 transition-colors">Sobre Nós</button></li>
                <li><button onClick={() => handleNav('servicos')} className="hover:text-red-600 transition-colors">Serviços</button></li>
                <li><button onClick={() => handleNav('portfolio')} className="hover:text-red-600 transition-colors">Portfólio</button></li>
                <li><button onClick={() => handleNav('publicacoes')} className="hover:text-red-600 transition-colors">Publicações</button></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-semibold text-red-950 uppercase font-mono text-[11px] tracking-wider">
                Conteúdos &amp; Acesso
              </div>
              <ul className="space-y-1.5 text-red-800">
                <li><button onClick={() => handleNav('multimedia')} className="hover:text-red-600 transition-colors">Multimédia</button></li>
                <li><button onClick={() => handleNav('biblioteca')} className="hover:text-red-600 transition-colors">Biblioteca Digital</button></li>
                <li><button onClick={() => handleNav('inscricoes')} className="hover:text-red-600 transition-colors">Inscrições &amp; Editais</button></li>
                <li><button onClick={() => handleNav('contactos')} className="hover:text-red-600 transition-colors">Contactos &amp; Orçamento</button></li>
              </ul>
            </div>
          </div>

          {/* Contactos & Localização Col */}
          <div className="md:col-span-3 space-y-4">
            <div className="font-semibold text-red-950 uppercase font-mono text-[11px] tracking-wider">
              Contactos &amp; Localização
            </div>
            
            <p className="text-red-900/80 text-xs leading-relaxed">
              E-mail: infogelrecords@gmail.com<br />
              Telefone: (+258) 83 35 94 220<br />
              Localização: Cidade de Xai-Xai, EN1 · Gaza, Moçambique
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  const text = encodeURIComponent('Olá G-EL Records! Gostaria de esclarecer dúvidas sobre os vossos serviços.');
                  window.open(`https://wa.me/258833594220?text=${text}`, '_blank');
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded text-xs transition-colors shadow-xs"
              >
                <MessageCircle className="w-4 h-4 text-white" />
                <span>WhatsApp de Produção</span>
              </button>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-red-700">
              <a
                href="https://www.facebook.com/profile.php?id=100064306383163"
                target="_blank"
                rel="noreferrer"
                className="hover:text-red-600 underline"
              >
                Facebook
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.instagram.com/gel_records?hvrq=MTIyOXFraTRjNGRuaw=="
                target="_blank"
                rel="noreferrer"
                className="hover:text-red-600 underline"
              >
                Instagram
              </a>
            </div>
          </div>

        </div>

        {/* Quiet Bottom Strip: Direitos Autorais + Ícone de Gerência depois de Copyright */}
        <div className="pt-8 border-t border-red-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-red-700/80 sm:pr-44">
          <div className="text-center sm:text-left leading-relaxed">
            <button
              type="button"
              onClick={() => handleNav('admin')}
              title="Aceder ao Painel de Gerência"
              aria-label="Direitos autorais e acesso ao Painel de Gerência"
              className="font-semibold text-red-800 hover:text-red-600 transition-colors cursor-pointer"
            >
              © Copyright
            </button>{' '}
            {new Date().getFullYear()} G-EL Records. Todos os direitos reservados.{' '}
            <button
              type="button"
              onClick={() => handleNav('admin')}
              title="Painel de Gerência"
              aria-label="Abrir Painel de Gerência"
              data-testid="footer-admin-icon"
              className="inline-flex align-middle items-center justify-center p-1 ml-1 rounded border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1 text-red-700 hover:text-red-600 font-medium transition-colors shrink-0"
          >
            <span>Voltar ao topo</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>

      </div>
    </footer>
  );
};
