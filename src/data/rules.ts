export interface RuleItem {
  /** Global sequential number (1..46) preserved verbatim from official text */
  number: number;
  /** Exact verbatim text of the rule without modification or shortening */
  text: string;
}

export interface RuleSection {
  id: string;
  order: number;
  title: string;
  rules: RuleItem[];
}

export type PenaltySeverity = 'warning' | 'jail' | 'kick' | 'ban' | 'permanent';

export interface PenaltyItem {
  id: string;
  order: number;
  code: string;
  arabicLabel: string;
  fullText: string;
  severity: PenaltySeverity;
}

export interface RulesDocument {
  siteName: string;
  title: string;
  introductionTitle: string;
  introduction: string[];
  sections: RuleSection[];
  penaltiesSectionOrder: number;
  penaltiesSectionTitle: string;
  penalties: PenaltyItem[];
  conclusionTitle: string;
  conclusion: string[];
}

export const OFFICIAL_RULES_DOCUMENT: RulesDocument = {
  siteName: 'BLACK RP',
  title: 'القوانين الرسمية لمدينة BLACK RP',
  introductionTitle: 'قوانين مدينة BLACK RP',
  introduction: [
    'أهلاً بيك في مدينة BLACK RP، قبل ما تبدأ حياتك داخل المدينة لازم تقرأ القوانين كويس وتلتزم بيها. هدفنا نوفر تجربة رول بلاي واقعية وعادلة لكل اللاعبين.',
  ],
  sections: [
    {
      id: 'section-1',
      order: 1,
      title: 'قوانين عامة',
      rules: [
        { number: 1, text: 'ممنوع مخالفة قوانين المدينة تحت أي ظرف.' },
        { number: 2, text: 'لازم تحترم جميع اللاعبين مهما كانت رتبتهم أو وظيفتهم.' },
        { number: 3, text: 'ممنوع استخدام أي هاكات أو برامج خارجية تعطيك أفضلية.' },
        { number: 4, text: 'ممنوع استغلال الثغرات (Bug Abuse).' },
        { number: 5, text: 'ممنوع مشاركة حسابك مع أي شخص آخر.' },
        { number: 6, text: 'ممنوع التدخل في سيناريو مش خاص بيك بدون سبب RP.' },
        { number: 7, text: 'ممنوع تخريب متعة الآخرين بشكل متعمد.' },
      ],
    },
    {
      id: 'section-2',
      order: 2,
      title: 'قوانين الرول بلاي',
      rules: [
        { number: 8, text: 'ممنوع الـ RDM: القتل بدون سبب أو سيناريو RP.' },
        { number: 9, text: 'ممنوع الـ VDM: استخدام العربية لدهس اللاعبين بدون سبب RP.' },
        { number: 10, text: 'ممنوع الـ Meta Gaming: استخدام معلومات خارج اللعبة داخل الرول بلاي.' },
        { number: 11, text: 'ممنوع الـ Power Gaming: القيام بأفعال غير واقعية أو مستحيلة.' },
        { number: 12, text: 'ممنوع الـ Fail RP: التصرف بشكل غير واقعي.' },
        { number: 13, text: 'ممنوع الـ Fear RP: تجاهل الخوف على حياتك في المواقف الخطيرة.' },
        { number: 14, text: 'ممنوع الـ Combat Logging: الخروج من السيرفر أثناء السيناريو للهروب من العواقب.' },
        { number: 15, text: 'ممنوع الـ Revenge Kill: الرجوع للانتقام بعد الموت.' },
        { number: 16, text: 'ممنوع الـ Cop Baiting: استفزاز الشرطة بدون سبب RP.' },
      ],
    },
    {
      id: 'section-3',
      order: 3,
      title: 'قوانين الحياة والموت',
      rules: [
        { number: 17, text: 'لازم تحافظ على حياتك وتتعامل مع الخطر بشكل واقعي.' },
        { number: 18, text: 'ممنوع الكلام بعد الموت إلا لو نظام السيرفر بيسمح.' },
        { number: 19, text: 'ممنوع نقل معلومات لزمايلك بعد الموت.' },
        { number: 20, text: 'ممنوع الرجوع لنفس السيناريو بعد الموت.' },
        { number: 21, text: 'لازم تلتزم بتعليمات الإسعاف أثناء العلاج.' },
      ],
    },
    {
      id: 'section-4',
      order: 4,
      title: 'قوانين الإجرام',
      rules: [
        { number: 22, text: 'ممنوع الإجرام بدون سيناريو واضح.' },
        { number: 23, text: 'ممنوع خطف أي شخص بدون سبب RP.' },
        { number: 24, text: 'ممنوع استخدام الرهائن بشكل عشوائي.' },
        { number: 25, text: 'ممنوع استغلال الرهائن للحصول على مكاسب غير منطقية.' },
        { number: 26, text: 'ممنوع بدء أي عملية إجرامية بدون مراعاة قوانينها الخاصة.' },
        { number: 27, text: 'ممنوع التحالفات غير المسموح بيها بين العصابات.' },
        { number: 28, text: 'ممنوع استغلال الوظائف الحكومية لمساعدة العصابات.' },
      ],
    },
    {
      id: 'section-5',
      order: 5,
      title: 'قوانين الشرطة والحكومة',
      rules: [
        { number: 29, text: 'لازم أفراد الشرطة يلتزموا بالقوانين والتعليمات.' },
        { number: 30, text: 'ممنوع استغلال السلطة أو الرتبة.' },
        { number: 31, text: 'ممنوع استخدام السلاح بدون مبرر RP.' },
        { number: 32, text: 'ممنوع التعدي على حقوق المواطنين.' },
        { number: 33, text: 'ممنوع الفساد الوظيفي بدون نظام يسمح بيه.' },
        { number: 34, text: 'ممنوع إفشاء المعلومات السرية الخاصة بالوظيفة.' },
      ],
    },
    {
      id: 'section-6',
      order: 6,
      title: 'قوانين المناطق الآمنة',
      rules: [
        { number: 35, text: 'ممنوع إطلاق النار داخل المناطق الآمنة.' },
        { number: 36, text: 'ممنوع الخطف أو السرقة داخل المناطق الآمنة.' },
        { number: 37, text: 'ممنوع افتعال المشاكل داخل المستشفيات ومراكز الشرطة.' },
        { number: 38, text: 'ممنوع استخدام المناطق الآمنة للهروب من سيناريو قائم.' },
      ],
    },
    {
      id: 'section-7',
      order: 7,
      title: 'قوانين العربيات',
      rules: [
        { number: 39, text: 'ممنوع استخدام العربيات بشكل غير واقعي.' },
        { number: 40, text: 'ممنوع قيادة العربيات بطريقة غير منطقية.' },
        { number: 41, text: 'ممنوع سرقة عربيات اللاعبين بدون سيناريو RP.' },
        { number: 42, text: 'لازم تحافظ على عربيتك وتتعامل مع الحوادث بشكل واقعي.' },
      ],
    },
    {
      id: 'section-8',
      order: 8,
      title: 'قوانين التواصل',
      rules: [
        { number: 43, text: 'ممنوع استخدام معلومات من الديسكورد داخل المدينة.' },
        { number: 44, text: 'ممنوع استخدام الميتا جيمينج عن طريق الفويس الخارجي.' },
        { number: 45, text: 'لازم يكون صوتك واضح ومناسب للرول بلاي.' },
        { number: 46, text: 'ممنوع إزعاج اللاعبين بالمايك.' },
      ],
    },
  ],
  penaltiesSectionOrder: 9,
  penaltiesSectionTitle: 'العقوبات',
  penalties: [
    {
      id: 'penalty-1',
      order: 1,
      code: 'Warning',
      arabicLabel: 'إنذار.',
      fullText: 'Warning – إنذار.',
      severity: 'warning',
    },
    {
      id: 'penalty-2',
      order: 2,
      code: 'Jail',
      arabicLabel: 'سجن إداري.',
      fullText: 'Jail – سجن إداري.',
      severity: 'jail',
    },
    {
      id: 'penalty-3',
      order: 3,
      code: 'Kick',
      arabicLabel: 'طرد من المدينة.',
      fullText: 'Kick – طرد من المدينة.',
      severity: 'kick',
    },
    {
      id: 'penalty-4',
      order: 4,
      code: 'Ban',
      arabicLabel: 'حظر مؤقت.',
      fullText: 'Ban – حظر مؤقت.',
      severity: 'ban',
    },
    {
      id: 'penalty-5',
      order: 5,
      code: 'Permanent Ban',
      arabicLabel: 'حظر نهائي.',
      fullText: 'Permanent Ban – حظر نهائي.',
      severity: 'permanent',
    },
  ],
  conclusionTitle: 'BLACK RP',
  conclusion: [
    'إنت مش داخل تلعب وخلاص، إنت داخل تعيش حياة جديدة وتصنع اسمك بنفسك.',
    'عدم معرفة القوانين مش عذر لمخالفتها، والإدارة من حقها تتخذ الإجراء المناسب حسب المخالفة.',
  ],
};

export const TOTAL_RULE_COUNT = OFFICIAL_RULES_DOCUMENT.sections.reduce(
  (acc, section) => acc + section.rules.length,
  0
);

export const TOTAL_SECTION_COUNT = OFFICIAL_RULES_DOCUMENT.sections.length + 1;
