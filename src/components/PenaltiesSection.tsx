import {
  AlertOctagon,
  AlertTriangle,
  Ban,
  Check,
  ChevronDown,
  Copy,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { PenaltyItem, PenaltySeverity } from '../data/rules';
import { HighlightText } from './HighlightText';

interface PenaltiesSectionProps {
  order: number;
  title: string;
  penalties: PenaltyItem[];
  isOpen: boolean;
  onToggle: () => void;
  searchQuery: string;
  copiedPenaltyId: string | null;
  onCopyPenalty: (penalty: PenaltyItem) => void;
}

const SEVERITY_META: Record<
  PenaltySeverity,
  {
    level: string;
    icon: typeof ShieldAlert;
    textClass: string;
    borderClass: string;
    surfaceClass: string;
  }
> = {
  warning: {
    level: 'درجة أولى',
    icon: AlertTriangle,
    textClass: 'text-[#E4E2EE]',
    borderClass: 'border-[#322F40]',
    surfaceClass: 'bg-[#13121A]',
  },
  jail: {
    level: 'درجة ثانية',
    icon: Lock,
    textClass: 'text-[#DDD4FF]',
    borderClass: 'border-[#403166]',
    surfaceClass: 'bg-[#171324]',
  },
  kick: {
    level: 'درجة ثالثة',
    icon: ShieldAlert,
    textClass: 'text-[#CBBBFF]',
    borderClass: 'border-[#523585]',
    surfaceClass: 'bg-[#1B142B]',
  },
  ban: {
    level: 'درجة رابعة',
    icon: AlertOctagon,
    textClass: 'text-[#B79DFC]',
    borderClass: 'border-[#6D28D9]',
    surfaceClass: 'bg-[#211433]',
  },
  permanent: {
    level: 'درجة قصوى',
    icon: Ban,
    textClass: 'text-[#C4B5FD]',
    borderClass: 'border-[#8B5CF6]',
    surfaceClass: 'bg-[#28113E]',
  },
};

export function PenaltiesSection({
  order,
  title,
  penalties,
  isOpen,
  onToggle,
  searchQuery,
  copiedPenaltyId,
  onCopyPenalty,
}: PenaltiesSectionProps) {
  const formattedOrder = String(order).padStart(2, '0');

  return (
    <section
      id="penalties"
      aria-labelledby="penalties-heading"
      className="py-16 sm:py-24 border-t border-[#262333] bg-[#0A0910]"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#262333]">
          <div>
            <p className="text-xs sm:text-sm font-medium text-[#A78BFA] mb-2 tabular-nums">
              القسم {order} · اللائحة التأديبية
            </p>
            <h2
              id="penalties-heading"
              className="font-display text-2xl sm:text-4xl font-bold text-white"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-controls="penalties-content"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#322C45] bg-[#13111C] text-xs sm:text-sm font-medium text-[#EAE8F2] hover:text-white hover:bg-[#1C1829] cursor-pointer self-start sm:self-auto min-h-[40px] whitespace-nowrap transition-colors"
          >
            <span>{isOpen ? 'إخفاء القسم' : 'فتح القسم'}</span>
            <ChevronDown
              aria-hidden="true"
              className={`w-4 h-4 transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-[#A78BFA]' : ''
              }`}
            />
          </button>
        </div>

        <div id="penalties-content" className="accordion-grid" data-open={isOpen}>
          <div className="accordion-inner">
            <div className="pt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {penalties.map((penalty) => {
                const meta = SEVERITY_META[penalty.severity];
                const Icon = meta.icon;
                const isCopied = copiedPenaltyId === penalty.id;

                return (
                  <article
                    key={penalty.id}
                    className={`rounded-lg border p-5 flex flex-col gap-4 transition-colors duration-150 ${meta.borderClass} ${meta.surfaceClass}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-[#ABA8B8] tabular-nums">
                        {formattedOrder}.{penalty.order}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap ${meta.textClass}`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{meta.level}</span>
                      </span>
                    </div>

                    <div className="space-y-1.5 flex-1">
                      <h3
                        dir="ltr"
                        className="font-display text-base sm:text-lg font-bold text-white text-right leading-snug"
                      >
                        <HighlightText text={penalty.code} query={searchQuery} />
                      </h3>
                      <p className="text-sm sm:text-[15px] text-[#E4E1EE] leading-relaxed">
                        <HighlightText text={penalty.arabicLabel} query={searchQuery} />
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onCopyPenalty(penalty)}
                      aria-label={`نسخ عقوبة ${penalty.code}`}
                      className={`mt-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border text-xs font-medium whitespace-nowrap cursor-pointer min-h-[40px] transition-colors duration-150 ${
                        isCopied
                          ? 'bg-[#7C3AED] border-[#7C3AED] text-white'
                          : 'bg-black/30 border-white/15 text-[#DAD6EA] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
