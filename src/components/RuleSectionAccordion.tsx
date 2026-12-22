import { Check, ChevronDown, Copy } from 'lucide-react';
import { RuleItem, RuleSection } from '../data/rules';
import { HighlightText } from './HighlightText';

interface RuleSectionAccordionProps {
  section: RuleSection;
  isOpen: boolean;
  onToggle: (sectionId: string) => void;
  searchQuery: string;
  copiedRuleNumber: number | null;
  onCopyRule: (rule: RuleItem, sectionTitle: string) => void;
}

export function RuleSectionAccordion({
  section,
  isOpen,
  onToggle,
  searchQuery,
  copiedRuleNumber,
  onCopyRule,
}: RuleSectionAccordionProps) {
  const formattedOrder = String(section.order).padStart(2, '0');
  const ruleCountLabel =
    section.rules.length === 1
      ? 'قانون واحد'
      : section.rules.length === 2
        ? 'قانونان'
        : section.rules.length >= 3 && section.rules.length <= 10
          ? `${section.rules.length} قوانين`
          : `${section.rules.length} قانونًا`;

  return (
    <section
      id={section.id}
      className="border border-[#262333] bg-[#0E0D14] transition-colors duration-200 hover:border-[#3A3352] rounded-lg overflow-hidden"
    >
      <button
        type="button"
        onClick={() => onToggle(section.id)}
        aria-expanded={isOpen}
        aria-controls={`${section.id}-content`}
        className="w-full flex items-center justify-between gap-4 px-5 py-5 sm:px-7 sm:py-6 text-right cursor-pointer transition-colors duration-150 hover:bg-[#151320] focus-visible:outline-offset-[-2px]"
      >
        <div className="flex items-baseline gap-4 min-w-0">
          <span className="font-display text-sm sm:text-base font-bold text-[#A78BFA] tabular-nums shrink-0">
            {formattedOrder}
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#F5F4FA] leading-snug">
              <HighlightText text={section.title} query={searchQuery} />
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#ABA8B8] tabular-nums">
              القسم {section.order} · {ruleCountLabel}
            </p>
          </div>
        </div>

        <ChevronDown
          aria-hidden="true"
          className={`w-5 h-5 text-[#ABA8B8] shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#A78BFA]' : ''
          }`}
        />
      </button>

      <div
        id={`${section.id}-content`}
        className="accordion-grid"
        data-open={isOpen}
      >
        <div className="accordion-inner">
          <div className="border-t border-[#262333] px-5 sm:px-7">
            <ol className="divide-y divide-[#1E1B2B]">
              {section.rules.map((rule) => {
                const isCopied = copiedRuleNumber === rule.number;
                const formattedNum = String(rule.number).padStart(2, '0');
                return (
                  <li
                    key={`${section.id}-rule-${rule.number}`}
                    className="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <span
                        className="font-display text-sm font-bold text-[#A78BFA] tabular-nums pt-0.5 shrink-0 min-w-[2ch]"
                        aria-label={`قانون رقم ${rule.number}`}
                      >
                        {formattedNum}
                      </span>
                      <p className="text-[15px] sm:text-base text-[#EAE8F2] leading-[1.85] max-w-[68ch] flex-1">
                        <HighlightText text={rule.text} query={searchQuery} />
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onCopyRule(rule, section.title)}
                      aria-label={`نسخ القانون رقم ${rule.number}`}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer self-end sm:self-start min-h-[40px] transition-colors duration-150 ${
                        isCopied
                          ? 'bg-[#7C3AED] border-[#7C3AED] text-white'
                          : 'bg-[#151320] border-[#2E2942] text-[#D8D4E6] hover:bg-[#1F1B2E] hover:border-[#493E70] hover:text-white'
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
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
