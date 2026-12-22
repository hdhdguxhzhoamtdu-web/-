import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  Menu,
  Search,
  X,
} from 'lucide-react';
import {
  OFFICIAL_RULES_DOCUMENT,
  PenaltyItem,
  RuleItem,
  TOTAL_RULE_COUNT,
  TOTAL_SECTION_COUNT,
} from './data/rules';
import { copyToClipboard, normalizeArabic } from './utils/arabic';
import { RuleSectionAccordion } from './components/RuleSectionAccordion';
import { PenaltiesSection } from './components/PenaltiesSection';

const HERO_IMAGE_SRC = '/src/assets/images/black_rp_hero_purple_1797977531964.jpg';

const NAV_LINKS = [
  { href: '#intro', label: 'المقدمة' },
  { href: '#rules', label: 'القوانين' },
  { href: '#penalties', label: 'العقوبات' },
  { href: '#conclusion', label: 'الخاتمة' },
] as const;

export default function App() {
  const doc = OFFICIAL_RULES_DOCUMENT;

  const [searchQuery, setSearchQuery] = useState('');
  const [openSectionIds, setOpenSectionIds] = useState<Set<string>>(
    () => new Set([doc.sections[0].id])
  );
  const [penaltiesOpen, setPenaltiesOpen] = useState(true);
  const [copiedRuleNumber, setCopiedRuleNumber] = useState<number | null>(null);
  const [copiedPenaltyId, setCopiedPenaltyId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const penaltyTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (penaltyTimerRef.current) window.clearTimeout(penaltyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const normalizedQuery = useMemo(() => normalizeArabic(searchQuery), [searchQuery]);

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return doc.sections;

    return doc.sections
      .map((section) => {
        const titleMatches = normalizeArabic(section.title).includes(normalizedQuery);
        if (titleMatches) return section;

        const matchedRules = section.rules.filter((rule) => {
          const numMatches = String(rule.number).includes(normalizedQuery);
          const ruleTextMatches = normalizeArabic(rule.text).includes(normalizedQuery);
          return numMatches || ruleTextMatches;
        });

        if (matchedRules.length === 0) return null;
        return { ...section, rules: matchedRules };
      })
      .filter((section): section is NonNullable<typeof section> => section !== null);
  }, [doc.sections, normalizedQuery]);

  const filteredPenalties = useMemo(() => {
    if (!normalizedQuery) return doc.penalties;
    return doc.penalties.filter(
      (penalty) =>
        normalizeArabic(penalty.code).includes(normalizedQuery) ||
        normalizeArabic(penalty.arabicLabel).includes(normalizedQuery) ||
        normalizeArabic(penalty.fullText).includes(normalizedQuery)
    );
  }, [doc.penalties, normalizedQuery]);

  const matchedRulesCount = useMemo(
    () => filteredSections.reduce((sum, s) => sum + s.rules.length, 0),
    [filteredSections]
  );

  const handleToggleSection = useCallback((sectionId: string) => {
    setOpenSectionIds((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  }, []);

  const handleExpandAll = useCallback(() => {
    setOpenSectionIds(new Set(doc.sections.map((s) => s.id)));
    setPenaltiesOpen(true);
  }, [doc.sections]);

  const handleCollapseAll = useCallback(() => {
    setOpenSectionIds(new Set());
    setPenaltiesOpen(false);
  }, []);

  const handleCopyRule = useCallback(
    async (rule: RuleItem, sectionTitle: string) => {
      const payload = `${rule.number}. ${rule.text}\n— ${sectionTitle} | ${doc.siteName}`;
      const ok = await copyToClipboard(payload);
      if (ok) {
        setCopiedRuleNumber(rule.number);
        showToast(`تم نسخ القانون رقم ${rule.number}`);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedRuleNumber(null);
        }, 1800);
      } else {
        showToast('تعذر النسخ تلقائيًا، يرجى تحديد النص ونسخه يدويًا');
      }
    },
    [doc.siteName, showToast]
  );

  const handleCopyPenalty = useCallback(
    async (penalty: PenaltyItem) => {
      const payload = `${penalty.fullText}\n— ${doc.penaltiesSectionTitle} | ${doc.siteName}`;
      const ok = await copyToClipboard(payload);
      if (ok) {
        setCopiedPenaltyId(penalty.id);
        showToast(`تم نسخ: ${penalty.code}`);
        if (penaltyTimerRef.current) window.clearTimeout(penaltyTimerRef.current);
        penaltyTimerRef.current = window.setTimeout(() => {
          setCopiedPenaltyId(null);
        }, 1800);
      } else {
        showToast('تعذر النسخ تلقائيًا، يرجى تحديد النص ونسخه يدويًا');
      }
    },
    [doc.penaltiesSectionTitle, doc.siteName, showToast]
  );

  const handleCopyAll = useCallback(async () => {
    const blocks: string[] = [doc.introductionTitle, ...doc.introduction, ''];
    for (const section of doc.sections) {
      blocks.push(`『 ${section.order} - ${section.title} 』`);
      for (const rule of section.rules) {
        blocks.push(`${rule.number}. ${rule.text}`);
      }
      blocks.push('');
    }
    blocks.push(`『 ${doc.penaltiesSectionOrder} - ${doc.penaltiesSectionTitle} 』`);
    for (const p of doc.penalties) {
      blocks.push(`* ${p.fullText}`);
    }
    blocks.push('', doc.conclusionTitle, ...doc.conclusion);

    const ok = await copyToClipboard(blocks.join('\n'));
    if (ok) {
      setCopiedAll(true);
      showToast('تم نسخ جميع القوانين الرسمية');
      window.setTimeout(() => setCopiedAll(false), 2000);
    }
  }, [doc, showToast]);

  const scrollToSearch = () => {
    setMobileMenuOpen(false);
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => searchInputRef.current?.focus(), 250);
  };

  return (
    <div className="min-h-screen bg-[#07070A] text-[#F5F4FA] flex flex-col">
      {/* Top Navigation Bar — 3-zone contract */}
      <header className="sticky top-0 z-40 h-16 bg-[#07070A]/95 backdrop-blur-sm border-b border-[#201D2C]">
        <div className="max-w-6xl h-full mx-auto px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            dir="ltr"
            className="font-display text-lg sm:text-xl font-extrabold tracking-wide text-white whitespace-nowrap shrink-0 hover:text-[#A78BFA] transition-colors"
          >
            BLACK RP
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B3AFC4]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap shrink-0 hover:text-white transition-colors underline-offset-8 hover:underline decoration-[#7C3AED]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={scrollToSearch}
              className="px-4 py-2 rounded-md bg-[#7C3AED] text-xs sm:text-sm font-semibold text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              ابحث الآن
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#2B263D] text-[#D8D4E6] hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="قائمة الجوال"
            className="md:hidden bg-[#0D0B14] border-b border-[#262333] px-5 py-3 flex flex-col divide-y divide-[#1F1C2C]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-sm font-medium text-[#EAE8F2] hover:text-[#A78BFA] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#201D2C]">
          <div
            className="absolute inset-0 bg-[#09080E]"
            aria-hidden="true"
            style={{
              backgroundImage:
                'radial-gradient(circle at 22% 78%, rgba(124, 58, 237, 0.22), transparent 48%), linear-gradient(180deg, #09080E 0%, #0E0C16 100%)',
            }}
          />
          {!heroImageFailed && (
            <img
              src={HERO_IMAGE_SRC}
              alt="أفق مدينة BLACK RP ليلًا مع أضواء بنفسجية خافتة وانعكاسات المطر"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#07070A] via-[#07070A]/75 to-[#07070A]/45"
            aria-hidden="true"
          />

          <div className="relative max-w-5xl mx-auto px-5 sm:px-8 pt-20 pb-16 sm:pt-28 sm:pb-24">
            <p className="text-xs sm:text-sm font-medium text-[#A78BFA] mb-4">
              المرجع الرسمي المعتمد
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.2] max-w-3xl">
              {doc.title}
            </h1>
            <p className="mt-5 text-[15px] sm:text-lg text-[#D8D4E6] leading-[1.85] max-w-2xl">
              المرجع الرسمي لجميع القوانين الـ{TOTAL_RULE_COUNT} موزّعة على الأقسام الـ
              {TOTAL_SECTION_COUNT} مع بحث فوري ونسخ مباشر لكل قانون وقسم خاص بالعقوبات.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#rules"
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-[#7C3AED] text-sm font-semibold text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap min-h-[44px]"
              >
                تصفح القوانين
              </a>
              <a
                href="#penalties"
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-[#12101A]/90 border border-[#363147] text-sm font-medium text-white hover:bg-[#1D192B] transition-colors whitespace-nowrap min-h-[44px]"
              >
                عرض العقوبات
              </a>
            </div>
          </div>
        </section>

        {/* Quiet Metadata Ribbon — zero pill enclosures */}
        <div className="border-b border-[#201D2C] bg-[#0B0A11]">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#ABA8B8] tabular-nums">
            <span className="font-display font-semibold text-white" dir="ltr">
              {doc.siteName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{TOTAL_SECTION_COUNT} أقسام رسمية</span>
            <span aria-hidden="true">·</span>
            <span>{TOTAL_RULE_COUNT} قانونًا معتمدًا</span>
            <span aria-hidden="true">·</span>
            <span>{doc.penalties.length} درجات عقوبات</span>
            <span aria-hidden="true">·</span>
            <span>الدخول متاح للجميع بدون تسجيل</span>
          </div>
        </div>

        {/* Introduction Section — visibly placed on home page */}
        <section
          id="intro"
          aria-labelledby="intro-heading"
          className="py-16 sm:py-24 border-b border-[#201D2C]"
        >
          <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs sm:text-sm font-medium text-[#A78BFA] mb-2">
                المقدمة
              </p>
              <h2
                id="intro-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug"
              >
                {doc.introductionTitle}
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="border border-[#262333] bg-[#0E0D14] rounded-lg p-6 sm:p-8 space-y-4">
                {doc.introduction.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-[15px] sm:text-lg text-[#ECEAF5] leading-[1.95] max-w-[68ch]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Rules Search + Collapsible Sections (1..8) */}
        <section id="rules" aria-labelledby="rules-heading" className="py-16 sm:py-24">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#262333]">
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#A78BFA] mb-2 tabular-nums">
                  الأقسام الـ{TOTAL_SECTION_COUNT} · {TOTAL_RULE_COUNT} قانونًا
                </p>
                <h2
                  id="rules-heading"
                  className="font-display text-2xl sm:text-4xl font-bold text-white"
                >
                  قوانين المدينة
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExpandAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#2E2942] bg-[#0E0D14] text-xs font-medium text-[#D8D4E6] hover:text-white hover:bg-[#181524] cursor-pointer min-h-[40px] whitespace-nowrap transition-colors"
                >
                  <ChevronsUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>فتح الكل</span>
                </button>
                <button
                  type="button"
                  onClick={handleCollapseAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#2E2942] bg-[#0E0D14] text-xs font-medium text-[#D8D4E6] hover:text-white hover:bg-[#181524] cursor-pointer min-h-[40px] whitespace-nowrap transition-colors"
                >
                  <ChevronsDownUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>إغلاق الكل</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#2E2942] bg-[#0E0D14] text-xs font-medium text-[#D8D4E6] hover:text-white hover:bg-[#181524] cursor-pointer min-h-[40px] whitespace-nowrap transition-colors"
                >
                  {copiedAll ? (
                    <Check className="w-3.5 h-3.5 text-[#A78BFA]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedAll ? 'تم النسخ' : 'نسخ الكل'}</span>
                </button>
              </div>
            </div>

            {/* Live Search Box */}
            <div className="mt-8">
              <label htmlFor="rules-search" className="sr-only">
                ابحث عن أي قانون
              </label>
              <div className="relative">
                <Search
                  className="w-5 h-5 text-[#7E7991] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="rules-search"
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن أي قانون بالرقم أو الكلمة (مثال: RDM، الشرطة، 15، المناطق الآمنة)..."
                  className="w-full h-13 pr-12 pl-12 rounded-lg bg-[#0E0D14] border border-[#2E2942] text-sm sm:text-base text-white placeholder:text-[#7E7991] focus:border-[#7C3AED] focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="مسح البحث"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-md text-[#ABA8B8] hover:text-white hover:bg-[#1E1A2D] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {normalizedQuery && (
                <p className="mt-3 text-xs sm:text-sm text-[#ABA8B8] tabular-nums">
                  تم العثور على <strong className="text-white">{matchedRulesCount}</strong>{' '}
                  {matchedRulesCount === 1 ? 'قانون' : 'قوانين'} في{' '}
                  <strong className="text-white">{filteredSections.length}</strong>{' '}
                  {filteredSections.length === 1 ? 'قسم' : 'أقسام'}
                  {filteredPenalties.length > 0 && (
                    <>
                      {' '}
                      · <strong className="text-white">{filteredPenalties.length}</strong>{' '}
                      في العقوبات
                    </>
                  )}
                </p>
              )}
            </div>

            {/* 9-Section Quick Index */}
            {!normalizedQuery && (
              <nav
                aria-label="فهرس الأقسام التسعة"
                className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2.5 text-xs sm:text-sm text-[#ABA8B8]"
              >
                {doc.sections.map((section) => (
                  <a
                    key={`jump-${section.id}`}
                    href={`#${section.id}`}
                    onClick={() => {
                      setOpenSectionIds((prev) => new Set(prev).add(section.id));
                    }}
                    className="hover:text-white transition-colors tabular-nums whitespace-nowrap"
                  >
                    <span className="text-[#A78BFA] font-semibold">
                      {String(section.order).padStart(2, '0')}
                    </span>{' '}
                    {section.title}
                  </a>
                ))}
                <a
                  href="#penalties"
                  onClick={() => setPenaltiesOpen(true)}
                  className="hover:text-white transition-colors tabular-nums whitespace-nowrap"
                >
                  <span className="text-[#A78BFA] font-semibold">
                    {String(doc.penaltiesSectionOrder).padStart(2, '0')}
                  </span>{' '}
                  {doc.penaltiesSectionTitle}
                </a>
              </nav>
            )}

            {/* Accordion List (Sections 1..8) */}
            <div className="mt-8 space-y-4">
              {filteredSections.length === 0 ? (
                <div className="border border-[#262333] bg-[#0E0D14] rounded-lg px-6 py-12 text-center">
                  <p className="font-display text-lg font-semibold text-white mb-2">
                    {filteredPenalties.length > 0
                      ? 'لا توجد قوانين مطابقة — النتائج موجودة في قسم العقوبات بالأسفل'
                      : 'لا توجد نتائج مطابقة'}
                  </p>
                  <p className="text-sm text-[#ABA8B8] mb-5">
                    جرّب كلمة بحث أخرى أو امسح مربع البحث لعرض جميع القوانين الـ{TOTAL_RULE_COUNT}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-4 py-2 rounded-md border border-[#363147] bg-[#181524] text-sm font-medium text-white hover:bg-[#221D33] cursor-pointer min-h-[40px]"
                  >
                    عرض جميع القوانين
                  </button>
                </div>
              ) : (
                filteredSections.map((section) => (
                  <RuleSectionAccordion
                    key={section.id}
                    section={section}
                    isOpen={Boolean(normalizedQuery) || openSectionIds.has(section.id)}
                    onToggle={handleToggleSection}
                    searchQuery={searchQuery}
                    copiedRuleNumber={copiedRuleNumber}
                    onCopyRule={handleCopyRule}
                  />
                ))
              )}
            </div>
          </div>
        </section>

        {/* Dedicated Section 9: Penalties */}
        <PenaltiesSection
          order={doc.penaltiesSectionOrder}
          title={doc.penaltiesSectionTitle}
          penalties={filteredPenalties.length > 0 || !normalizedQuery ? filteredPenalties : doc.penalties}
          isOpen={Boolean(normalizedQuery && filteredPenalties.length > 0) || penaltiesOpen}
          onToggle={() => setPenaltiesOpen((prev) => !prev)}
          searchQuery={searchQuery}
          copiedPenaltyId={copiedPenaltyId}
          onCopyPenalty={handleCopyPenalty}
        />

        {/* Conclusion Section — visibly placed on home page */}
        <section
          id="conclusion"
          aria-labelledby="conclusion-heading"
          className="py-16 sm:py-24 border-t border-[#262333]"
        >
          <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs sm:text-sm font-medium text-[#A78BFA] mb-2">
                الخاتمة
              </p>
              <h2
                id="conclusion-heading"
                dir="ltr"
                className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-wide text-right"
              >
                {doc.conclusionTitle}
              </h2>
            </div>

            <div className="lg:col-span-8">
              <div className="border border-[#262333] bg-[#0E0D14] rounded-lg p-6 sm:p-8 space-y-4">
                {doc.conclusion.map((paragraph, index) => (
                  <p
                    key={index}
                    className={`leading-[1.95] max-w-[68ch] ${
                      index === 0
                        ? 'text-base sm:text-xl font-semibold text-white'
                        : 'text-[15px] sm:text-base text-[#D8D4E6]'
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#201D2C] bg-[#050408]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p
              className="font-display text-base font-extrabold text-white tracking-wide"
              dir="ltr"
            >
              BLACK RP
            </p>
            <p className="mt-1.5 text-xs text-[#918CA3]">
              القوانين الرسمية لمدينة BLACK RP · متاح للجميع بدون تسجيل دخول
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-[#ABA8B8]">
            {NAV_LINKS.map((link) => (
              <a
                key={`footer-${link.href}`}
                href={link.href}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-200 ${
          toastMessage
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        {toastMessage && (
          <div className="px-5 py-2.5 rounded-md bg-[#181524] border border-[#3A3352] text-sm font-medium text-white shadow-lg whitespace-nowrap">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}
