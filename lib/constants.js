export const SECTORS = [
  { id: 'prayer', name: 'الصلاة والعبادات', color: '#22c55e', defaultWeight: 15, tip: 'ثبّت صلاة الفجر والصلوات الخمس على وقتها أولاً؛ أي فوضى في يومك تبدأ من تأخير الصلاة.' },
  { id: 'adhkar', name: 'الأذكار والقرآن والتزكية', color: '#10b981', defaultWeight: 10, tip: 'قليل دائم خير من كثير منقطع؛ 4 صفحات يومياً مع أذكار الصباح والمساء تصنع درعاً نفسياً.' },
  { id: 'projects', name: 'الإنجاز وإطلاق المشاريع', color: '#3b82f6', defaultWeight: 15, tip: 'لا تحسب التخطيط إنجازاً؛ المقياس هو إغلاق مهمة واحدة ملموسة تخرج للنور.' },
  { id: 'tech', name: 'التعمق التقني والعلمي', color: '#06b6d4', defaultWeight: 12, tip: 'المشاهدة بدون تطبيق وهم تعلّم؛ طبّق بيدك واكتب كوداً أو حل مسائل في كل جلسة.' },
  { id: 'uni', name: 'التحصيل الجامعي', color: '#6366f1', defaultWeight: 8, tip: 'ساعة منتظمة يومياً تمنع تراكم المواد وتنقذك من الانهيار في أسابيع الامتحانات.' },
  { id: 'sleep', name: 'النوم والطاقة', color: '#eab308', defaultWeight: 10, tip: 'النوم هو السيرفر الذي تعمل عليه باقي القطاعات؛ 7–8 ساعات بانتظام تضاعف إنتاجيتك.' },
  { id: 'fitness', name: 'الرياضة والتغذية', color: '#84cc16', defaultWeight: 8, tip: '30 دقيقة مشي أو تمرين مع شرب الماء وتقليل السكر ترفع صفاءك الذهني فوراً.' },
  { id: 'finance', name: 'الدخل والانضباط المالي', color: '#f97316', defaultWeight: 10, tip: 'ما لا يُسجَّل لا يُدار؛ تتبّع مصاريفك وخصص وقتاً يومياً لبناء دخل مستقل.' },
  { id: 'focus', name: 'العمل العميق والتركيز', color: '#a855f7', defaultWeight: 7, tip: 'إبعاد الهاتف لغرفة أخرى ساعتين يومياً يعادل 6 ساعات شغل متقطع.' },
  { id: 'life', name: 'الأهل والعلاقات والأثر', color: '#ec4899', defaultWeight: 5, tip: 'لا تُعطِ أهلك فضلة طاقتك؛ حضور حقيقي بلا شاشة لـ 20 دقيقة أفضل من ساعات شارد.' },
];

export const DAILY_QUESTIONS = [
  // 1. الصلاة والعبادات (5)
  { id: 'prayers_count', sectorId: 'prayer', type: 'count', label: 'كام فرض صليته في وقته النهارده؟', target: 5, max: 5, step: 1, unit: 'من 5' },
  { id: 'fajr_ontime', sectorId: 'prayer', type: 'bool', label: 'صليت الفجر في وقته؟' },
  { id: 'jamaah_prayer', sectorId: 'prayer', type: 'bool', label: 'صليت فرضاً واحداً على الأقل في المسجد / جماعة؟' },
  { id: 'qiyam_rakaat', sectorId: 'prayer', type: 'bonus', label: 'كام ركعة تهجد / ضحى / وتر؟ (بونص)', max: 20, step: 1, unit: 'ركعة' },

  // 2. الأذكار والقرآن والتزكية (4)
  { id: 'adhkar_am', sectorId: 'adhkar', type: 'bool', label: 'قلت أذكار الصباح؟' },
  { id: 'adhkar_pm', sectorId: 'adhkar', type: 'bool', label: 'قلت أذكار المساء؟' },
  { id: 'quran_pages', sectorId: 'adhkar', type: 'number', label: 'كام صفحة قرآن قرأت أو راجعت النهارده؟', target: 4, max: 50, step: 1, unit: 'صفحة (هدف 4)' },
  { id: 'sharia_hifz', sectorId: 'adhkar', type: 'bool', label: 'أنجزت وردك في الحفظ أو العلم الشرعي؟' },

  // 3. الإنجاز وإطلاق المشاريع (4)
  { id: 'top_priority', sectorId: 'projects', type: 'bool', label: 'حددت أهم مهمة واحدة لليوم قبل ما تبدأ شغل؟' },
  { id: 'shipped_task', sectorId: 'projects', type: 'bool', label: 'قفّلت مهمة حقيقية وطلّعت ناتج ملموس (مش تخطيط بس)؟' },
  { id: 'project_hours', sectorId: 'projects', type: 'number', label: 'كام ساعة اشتغلت فعلياً على مشاريعك؟', target: 2, max: 14, step: 0.5, unit: 'ساعة (هدف 2)' },
  { id: 'no_shiny_object', sectorId: 'projects', type: 'bool', label: 'التزمت بمشروعك الحالي بدون تشتت بأفكار مشاريع جديدة؟' },

  // 4. التعمق التقني والعلمي (4)
  { id: 'learn_hours', sectorId: 'tech', type: 'number', label: 'كام ساعة تعلّم ومذاكرة تقنية أو علمية؟', target: 2, max: 14, step: 0.5, unit: 'ساعة (هدف 2)' },
  { id: 'hands_on_code', sectorId: 'tech', type: 'bool', label: 'طبّقت عملي بإيدك (كود فعلي مش فرجة بس)؟' },
  { id: 'tech_reading', sectorId: 'tech', type: 'bool', label: 'قرأت في كتاب تقني أو علمي (ولو 10 صفحات)؟' },
  { id: 'tech_notes', sectorId: 'tech', type: 'bool', label: 'لخّصت أو وثّقت اللي اتعلمته النهارده؟' },

  // 5. التحصيل الجامعي (4)
  { id: 'uni_attend', sectorId: 'uni', type: 'tri', label: 'رحت الكلية أو أدّيت التزاماتها النهارده؟' },
  { id: 'uni_hours', sectorId: 'uni', type: 'number', label: 'كام ساعة ذاكرت لمواد الكلية؟', target: 2, max: 12, step: 0.5, unit: 'ساعة (هدف 2)', skipWhen: { id: 'uni_attend', value: 'na' } },
  { id: 'uni_review', sectorId: 'uni', type: 'bool', label: 'راجعت محاضرة أو لخّصت جزء من مادة؟', skipWhen: { id: 'uni_attend', value: 'na' } },
  { id: 'uni_practice', sectorId: 'uni', type: 'bool', label: 'حلّيت تمارين أو امتحانات سابقة (مش قراية بس)؟', skipWhen: { id: 'uni_attend', value: 'na' } },

  // 6. النوم والطاقة (4)
  { id: 'sleep_hours', sectorId: 'sleep', type: 'sleep', label: 'كام ساعة نمت؟ (المثالي 7–8 ساعات)', max: 16, step: 0.5, unit: 'ساعة' },
  { id: 'woke_alarm', sectorId: 'sleep', type: 'bool', label: 'صحيت على المنبه بدون تسويف؟' },
  { id: 'sleep_early', sectorId: 'sleep', type: 'bool', label: 'نمت في موعد ثابت قبل 12:30 بالليل؟' },
  { id: 'no_screens_bed', sectorId: 'sleep', type: 'bool', label: 'قفلت الشاشات قبل النوم بـ 30 دقيقة على الأقل؟' },

  // 7. الرياضة والتغذية (3)
  { id: 'sport_mins', sectorId: 'fitness', type: 'number', label: 'كام دقيقة رياضة أو مشي جاد؟', target: 30, max: 180, step: 5, unit: 'دقيقة (هدف 30)' },
  { id: 'water_liters', sectorId: 'fitness', type: 'number', label: 'كام لتر ميه شربت النهارده؟', target: 2.5, max: 6, step: 0.5, unit: 'لتر (هدف 2.5)' },
  { id: 'clean_food', sectorId: 'fitness', type: 'bool', label: 'أكلت أكل نضيف وتجنبت السكر والوجبات السريعة والمقليات؟' },

  // 8. الدخل والانضباط المالي (4)
  { id: 'logged_expenses', sectorId: 'finance', type: 'bool', label: 'سجّلت كل مصاريفك النهارده؟' },
  { id: 'budget_control', sectorId: 'finance', type: 'bool', label: 'التزمت بميزانيتك بدون شراء عشوائي؟' },
  { id: 'freelance_day', sectorId: 'finance', type: 'tri', label: 'اشتغلت على مصدر الدخل الحر النهارده؟' },
  { id: 'income_hours', sectorId: 'finance', type: 'number', label: 'كام ساعة شغل فريلانس (عروض / تسليمات / تطوير)؟', target: 1, max: 12, step: 0.5, unit: 'ساعة (هدف 1)', skipWhen: { id: 'freelance_day', value: 'na' } },

  // 9. العمل العميق والتركيز (3)
  { id: 'phone_hours', sectorId: 'focus', type: 'inverse', label: 'إجمالي وقت الشاشة (من Digital Wellbeing)؟', goodMax: 3, badMax: 7, max: 16, step: 0.5, unit: 'ساعة (مثالي ≤3)' },
  { id: 'deep_hours', sectorId: 'focus', type: 'number', label: 'كام ساعة عمل عميق صافي بدون تشتيت؟', target: 2, max: 12, step: 0.5, unit: 'ساعة (هدف 2)' },
  { id: 'first_hour_clean', sectorId: 'focus', type: 'bool', label: 'عدّيت أول ساعة بعد الصحيان من غير سوشيال ميديا؟' },

  // 10. الأهل والعلاقات والأثر (5)
  { id: 'family_time', sectorId: 'life', type: 'bool', label: 'قعدت أو تواصلت مع أهلك بحضور حقيقي بدون موبايل؟' },
  { id: 'helped_others', sectorId: 'life', type: 'bool', label: 'ساعدت حد أو قدّمت نفع لغيرك النهارده؟' },
  { id: 'content_created', sectorId: 'life', type: 'bool_bonus', label: 'كتبت أو جهّزت محتوى/مقال ذو قيمة؟ (بونص)' },
  { id: 'self_care', sectorId: 'life', type: 'bool', label: 'عملت حاجة نضيفة لنفسك (راحة حقيقية مش سكرول)؟' },
  { id: 'calm_attitude', sectorId: 'life', type: 'bool', label: 'حافظت على هدوء أعصابك وحسن تعاملك رغم ضغط اليوم؟' },
];

export const SECTOR_DEFAULT_TASKS = {
  prayer: ['ضبط منبه الفجر بعيداً عن السرير', 'الوضوء فور سماع الأذان وعدم التأجيل', 'تخصيص 2 دقيقة بعد الفرض للأذكار'],
  adhkar: ['ربط أذكار الصباح مباشرة بعد الفجر', 'وضع المصحف على المكتب لورد ثابت', 'مراجعة النية قبل النوم بـ 3 دقائق'],
  projects: ['تحديد مهمة واحدة كبرى قبل بدء اليوم', 'تجميد أي فكرة مشروع جديدة حتى إنهاء الحالي', 'رفع تحديث فعلي (Commit/Publish) يومياً'],
  tech: ['كتابة كود عملي لكل مفهوم جديد أتعلمه', 'حل مسألة واحدة على الأقل بدون نسخ جاهز', 'توثيق ما تعلمته في ملخص قصير'],
  uni: ['مراجعة محاضرة اليوم في نفس المساء', 'تلخيص القوانين والنقاط الصعبة أولاً بأول', 'تحديد خطة أسبوعية للمواد قبل الامتحانات'],
  sleep: ['إغلاق الشاشات قبل النوم بـ 45 دقيقة', 'تثبيت موعد الاستيقاظ حتى في الإجازة', 'منع الكافيين بعد الساعة 4 عصراً'],
  fitness: ['زجاجة ماء 1 لتر ثابتة على المكتب', 'مشي 30 دقيقة أو تمرين منزلي بلا أعذار', 'استبدال السكر والوجبات السريعة بخيار صحي'],
  finance: ['تسجيل كل مصروف فور دفعه', 'تقديم عرض عمل قوي أو تطوير خدمة أسبوعياً', 'تحويل نسبة ثابتة للادخار/الاستثمار أول الشهر'],
  focus: ['تفعيل وضع الصامت ووضع الهاتف في غرفة أخرى', 'استخدام جلسات 50 دقيقة عمل + 10 راحة', 'حذف أو تقييد تطبيقات التصفح العشوائي'],
  life: ['جلسة يومية مع الأهل بدون هاتف', 'كتابة فكرة أو مقال يضيف قيمة للناس', 'التواصل الأسبوعي مع شخص يرفع معاييرك'],
};

export const JOURNAL_TAGS = ['إنجاز', 'درس', 'تشتت', 'ضغط', 'امتنان', 'فكرة', 'قرار'];

export const PROJECT_STATUSES = [
  { id: 'active', label: 'شغّال عليه', color: '#3dae8a' },
  { id: 'paused', label: 'متوقف مؤقتاً', color: '#c9a227' },
  { id: 'done', label: 'خلصان', color: '#5e6e64' },
];

export const GOAL_HORIZONS = [
  { id: 'month', label: 'شهري' },
  { id: 'year', label: 'سنوي' },
];

export const LIBRARY_TYPES = [
  { id: 'book', label: 'كتاب' },
  { id: 'paper', label: 'بحث/ورقة' },
  { id: 'course', label: 'كورس' },
];

export const LIBRARY_STATUSES = [
  { id: 'planned', label: 'في القائمة' },
  { id: 'reading', label: 'جاري' },
  { id: 'done', label: 'خلّصته' },
];

