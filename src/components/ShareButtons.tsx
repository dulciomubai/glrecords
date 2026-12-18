import React, { useState } from 'react';
import { Share2, Check, Copy, MessageCircle, Facebook, Linkedin } from 'lucide-react';

interface ShareButtonsProps {
  url: string;
  title: string;
  description?: string;
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const ShareButtons: React.FC<ShareButtonsProps> = ({
  url,
  title,
  description,
  variant = 'light',
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);

  const shareText = description ? `${title} — ${description}` : title;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${title}\n${url}`);
  const encodedSummary = encodeURIComponent(shareText);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const isDark = variant === 'dark';

  const btnBase = isDark
    ? 'bg-red-950/80 hover:bg-white text-white hover:text-red-700 border border-red-700'
    : 'bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200';

  if (compact) {
    return (
      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={handleCopy}
          title="Copiar link directo"
          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors ${btnBase}`}
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copiado' : 'Link'}</span>
        </button>
        <a
          href={`https://wa.me/?text=${encodedText}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Partilhar no WhatsApp"
          aria-label="Partilhar no WhatsApp"
          className={`p-1.5 rounded transition-colors ${btnBase}`}
        >
          <MessageCircle className="w-3 h-3" />
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Partilhar no Facebook"
          aria-label="Partilhar no Facebook"
          className={`p-1.5 rounded transition-colors ${btnBase}`}
        >
          <Facebook className="w-3 h-3" />
        </a>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${isDark ? 'text-red-100' : 'text-red-900'}`}
      onClick={(e) => e.stopPropagation()}
    >
      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-semibold mr-1">
        <Share2 className="w-3.5 h-3.5" />
        <span>Partilhar:</span>
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${btnBase}`}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? 'Link Copiado!' : 'Copiar Link'}</span>
      </button>

      <a
        href={`https://wa.me/?text=${encodedText}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${btnBase}`}
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>WhatsApp</span>
      </a>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${btnBase}`}
      >
        <Facebook className="w-3.5 h-3.5" />
        <span>Facebook</span>
      </a>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&summary=${encodedSummary}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${btnBase}`}
      >
        <Linkedin className="w-3.5 h-3.5" />
        <span>LinkedIn</span>
      </a>
    </div>
  );
};
