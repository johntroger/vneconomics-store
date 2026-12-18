import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useTranslation } from '../../core/i18n';

interface GuideCopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

export const GuideCopyButton: React.FC<GuideCopyButtonProps> = ({
  text,
  label,
  copiedLabel,
  className = '',
}) => {
  const { tx } = useTranslation();
  const [copied, setCopied] = useState(false);

  const resolvedLabel = label ?? tx({ vi: 'Sao chép', en: 'Copy', zh: '复制' });
  const resolvedCopied = copiedLabel ?? tx({ vi: 'Đã chép', en: 'Copied', zh: '已复制' });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] ${
        copied
          ? 'bg-emerald-600 text-white border border-emerald-600'
          : 'bg-white text-ink-800 border border-slate-300 hover:border-brand-500 hover:text-brand-700'
      } ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? resolvedCopied : resolvedLabel}</span>
    </button>
  );
};
