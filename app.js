/* مذاكرتي — تطبيق الثانوية المصرية (أولى / تانية / تالتة ثانوي)
   كل البيانات على الموبايل (localStorage). مفيش سيرفر، مفيش مفتاح، مفيش حساب. */
'use strict';

const KEY = 'mt.v1';
const DAY = 86400000;

/* ---------------- المناهج ----------------
   ملاحظات المصادر (تاريخ الرصد: 8 ديسمبر 2026):
   - تالتة ثانوي — الثانوية العامة 2026/2027: 5 مواد لكل شعبة والمجموع 320.
     عربي 80 + لغة أجنبية أولى 60 + 3 مواد تخصص 60.
     المصدر: aloostaz.com/eg/blog/third-secondary-subjects-2027 (12/8/2026) و youm7.com/story/2026/9/28/7558142
   - البكالوريا: 4 مسارات، مواد أساسية مشتركة (عربي، لغة أجنبية أولى، تاريخ)
     + مادة تخصصية واحدة لكل مسار: الطب وعلوم الحياة (فيزياء أو رياضيات)،
     الهندسة وعلوم الحاسب (كيمياء أو البرمجة والذكاء الاصطناعي)،
     الأعمال (محاسبة أو إدارة أعمال)، الآداب والفنون (علم النفس أو اللغة الأجنبية الثانية)،
     والثقافة المالية مادة غير مضافة للمجموع.
     المصدر: youm7.com/story/2026/9/28/7558142 و masrawy (19/8/2026)
   - أولى ثانوي 2026/2027 (النظامين بنفس المواد): 7 مواد أساسية
     (عربي، لغة أجنبية أولى، رياضيات، العلوم المتكاملة، الفلسفة والمنطق، التاريخ، التربية الدينية).
     المصدر: mltzm.com/14997 و dostor.org/5693865
   - تانية ثانوي (ثانوية عامة): القوايم هنا بداية قابلة للتعديل من الطالب، لأن التوزيع الرسمي
     بيتغير من سنة لسنة. المواد بتتظبط من صفحة المواد.
   الدرجات المستخدمة أوزان لتوزيع وقت المذاكرة، مش درجات رسمية. */

const SYSTEMS = {
  thanaweya: { name: 'الثانوية العامة' },
  bakalorya: { name: 'البكالوريا' }
};

const CURRICULUM = {
  1: {
    thanaweya: {
      none: {
        name: 'أولى ثانوي',
        sub: '7 مواد أساسية',
        subjects: [
          ['اللغة العربية', 80], ['اللغة الأجنبية الأولى', 60], ['الرياضيات', 60],
          ['العلوم المتكاملة', 60], ['الفلسفة والمنطق', 60], ['التاريخ', 60], ['التربية الدينية', 30]
        ]
      }
    },
    bakalorya: {
      none: {
        name: 'أولى ثانوي',
        sub: 'نفس مواد النظامين',
        subjects: [
          ['اللغة العربية', 80], ['اللغة الأجنبية الأولى', 60], ['الرياضيات', 60],
          ['العلوم المتكاملة', 60], ['الفلسفة والمنطق', 60], ['التاريخ', 60], ['التربية الدينية', 30]
        ]
      }
    }
  },
  2: {
    thanaweya: {
      sci: { name: 'علمي', sub: 'رياضيات • فيزياء • كيمياء • أحياء', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['اللغة الأجنبية الثانية', 40], ['الرياضيات', 60], ['الفيزياء', 60], ['الكيمياء', 60], ['الأحياء', 60]] },
      lit: { name: 'أدبي', sub: 'تاريخ • جغرافيا • فلسفة', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['اللغة الأجنبية الثانية', 40], ['التاريخ', 60], ['الجغرافيا', 60], ['الفلسفة والمنطق', 60], ['علم النفس والاجتماع', 60]] }
    },
    bakalorya: {
      med: { name: 'مسار الطب وعلوم الحياة', sub: 'عربي • لغة أولى • تاريخ • فيزياء', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['الفيزياء', 60]] },
      eng: { name: 'مسار الهندسة وعلوم الحاسب', sub: 'عربي • لغة أولى • تاريخ • كيمياء', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['الكيمياء', 60]] },
      biz: { name: 'مسار الأعمال', sub: 'عربي • لغة أولى • تاريخ • محاسبة', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['المحاسبة', 60]] },
      art: { name: 'مسار الآداب والفنون', sub: 'عربي • لغة أولى • تاريخ • علم نفس', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['علم النفس', 60]] }
    }
  },
  3: {
    thanaweya: {
      bio: { name: 'علمي علوم', sub: 'أحياء • فيزياء • كيمياء', subjects: [['اللغة العربية', 80], ['اللغة الأجنبية الأولى', 60], ['الأحياء', 60], ['الفيزياء', 60], ['الكيمياء', 60]] },
      math: { name: 'علمي رياضة', sub: 'رياضيات • فيزياء • كيمياء', subjects: [['اللغة العربية', 80], ['اللغة الأجنبية الأولى', 60], ['الرياضيات', 60], ['الفيزياء', 60], ['الكيمياء', 60]] },
      lit: { name: 'أدبي', sub: 'تاريخ • جغرافيا • إحصاء', subjects: [['اللغة العربية', 80], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['الجغرافيا', 60], ['الإحصاء', 60]] }
    },
    bakalorya: {
      med: { name: 'مسار الطب وعلوم الحياة', sub: 'عربي • لغة أولى • تاريخ • فيزياء', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['الفيزياء', 60]] },
      eng: { name: 'مسار الهندسة وعلوم الحاسب', sub: 'عربي • لغة أولى • تاريخ • كيمياء', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['الكيمياء', 60]] },
      biz: { name: 'مسار الأعمال', sub: 'عربي • لغة أولى • تاريخ • محاسبة', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['المحاسبة', 60]] },
      art: { name: 'مسار الآداب والفنون', sub: 'عربي • لغة أولى • تاريخ • علم نفس', subjects: [['اللغة العربية', 60], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['علم النفس', 60]] }
    }
  }
};

/* محتوى المراجعة — بيتحط هنا كملفات ثابتة وقت البناء.
   الشكل: { 'اسم المادة': { points: [..], questions: [{q, choices:[], answer, why}] } } */
const REVISION = {};

/* ---------------- بصمة الامتحان ----------------
   كل رقم هنا متسند لورقة امتحان منشورة أو لمواصفات رسمية، ومكتوب جنبه مصدره.
   الأسئلة اتقرت واحدة واحدة من أوراق 2024/2025/2026 المنشورة وإجاباتها.
   تاريخ الرصد: 8 ديسمبر 2026.
   المصادر:
   - مواصفات العربي 2026 (55 سؤال: 51 اختيار + 4 مقالي، 80 درجة: 70 + 10، النجاح 40):
     masrawy.com/news/education-schooleducation/details/2026/6/27/3009078
   - توزيع درجات فروع العربي 2026: almasryalyoum.com/news/details/4303266
   - ورقة العربي 2026 وإجاباتها: shbabbek.com/show/275840 — shbabbek.com/show/275843 — tafsela.net/68430
   - ورقة العربي 2025 وإجاباتها: tafsela.net/12540
   - ورقة العربي 2024 وإجاباتها (نظام قديم، ترتيب الورقة مختلف):
     masrawy.com/news/education-schooleducation/details/2024/6/22/2601147
   - مواصفات الرياضيات البحتة 2026 (20 سؤال: 18 اختيار + 2 مقالي، 30 درجة):
     masrawy.com/news/education-schooleducation/details/2026/3/22/2960825
   - ورقة رياضيات بحتة 2026: shbabbek.com/show/277195
   اللي لسه مش متسند بيتعلّم في الشاشة إنه ناقص، مش بيتخم. */
const EXAM = {
  'اللغة العربية': {
    total: 80,
    checked: ['2023', '2024', '2025', '2026'],
    spec: '55 سؤال: 51 اختيار من متعدد + 4 مقالي. 70 درجة للاختياري و10 للمقالي.',
    coverage: 'اتقرت ورقة 2026 سؤال بسؤال، و2025 و2024 و2023 كمان. في 2023 النحو جه في آخر الورقة (س34-س49).',
    src: 'مواصفات وزارة التربية والتعليم 2026 + توزيع درجات الفروع',
    branches: [
      { name: 'النصوص', marks: 24 },
      { name: 'النحو', marks: 22 },
      { name: 'القراءة', marks: 17 },
      { name: 'التعبير', marks: 8 },
      { name: 'الأدب', marks: 5 },
      { name: 'القصة', marks: 4 }
    ],
    patterns: [
      { t: 'اسم التفضيل وحالته', y: ['2024', '2025', '2026'], d: 'بييجي كل سنة. 2026: (أصعبُ ما يُلقى الفتى) مضاف إلى معرفة. 2025: (الشجاع أكثر ثقة). 2024: المفضل في المقولة.' },
      { t: 'المحل الإعرابي لجملة بعد نكرة', y: ['2023', '2024', '2026'], d: 'الجملة بعد النكرة نعت، مش خبر ولا حال. 2026: جملة (قد خرجت) بعد (صبابة) → نصب نعت. 2024: (كافئة الشكر) → رفع نعت. 2023 س34: (يُمسى قديرًا) بعد (عجائز أهلها) → رفع نعت.' },
      { t: 'الفعل اللازم والفعل المتعدي', y: ['2025', '2026'], d: '2026: الفعل المتعدي بين أربع أفعال → (أسبغها). 2025: ميّز الفعل اللازم → (تعيش).' },
      { t: 'الممنوع من الصرف', y: ['2023', '2024', '2026'], d: '2026: (نوافذ) مجرور بالفتحة لأنه صيغة منتهى جموع. 2024: (مساع). 2023 س45: (أمان) مجرورة بالفتحة.' },
      { t: 'لا النافية للجنس العاملة', y: ['2023', '2024', '2026'], d: '2026: (لا أمنيات تتحقق). 2024: (لا مهملين أبناءهم مفلحون). 2023 س48: وضع (لا) مكان (ليس) → (لا ذا همة راضٍ).' },
      { t: 'توكيد الفعل بالنون', y: ['2024', '2026'], d: '2026: (يظن) هو اللي يجوز توكيده. 2024: (تحمد).' },
      { t: 'المصدر ونوعه والمصدر الميمي', y: ['2023', '2024', '2026'], d: '2026: (إيلاف) مصدر رباعي. 2024: المصدر الميمي (معاشي). 2023 س46: اسم المرة (مبايعة).' },
      { t: 'المدح والذم والمخصوص به', y: ['2024', '2025'], d: '2025: (بئس أمرأ الناسي ذكر خالقه). 2024: المخصوص بالمدح (التضحية).' },
      { t: 'القراءة: نموذج الربط بين فقرتين', y: ['2024', '2026'], d: 'الإجابة في الحالتين (مشكلة - حل). 2026 سؤال 50.' },
      { t: 'القراءة: التفصيلة اللي يجدر حذفها', y: ['2024', '2026'], d: 'الجملة الخارجة عن الفكرة الرئيسة. 2026: التمائم السحرية.' },
      { t: 'فاء السببية', y: ['2023', '2026'], d: 'لازم قبلها طلب (أمر أو نهي أو تمني). 2026: (افعلوا الخير فتجدوا). 2023 س38: (لا تسعُ الناس بمالك فليسهُم) → منصوب بفاء السببية.' },
      { t: 'المنادى نكرة مقصودة', y: ['2026'], d: 'مبني على الضم في محل نصب: (رفاقُ) مش (رفاقي).' },
      { t: 'المصدر المؤول بعد (لولا)', y: ['2026'], d: 'مبتدأ خبره محذوف وجوبًا.' },
      { t: 'علاقة العبارة بما قبلها (تعليل / نتيجة / تفصيل / استدراك)', y: ['2023'], d: '2023 س3 وس27: استنتاج علاقة عبارة بما قبلها في نفس الفقرة. سؤالان في ورقة واحدة، وده بيدل إنه نوع ثابت في القراءة.' },
      { t: 'أسلوب التعجب القياسي', y: ['2023'], d: '2023 س42: تمييز التعجب القياسي (ما أفعلَ / أفعلْ بـ) من الصيغ الغلط.' }
    ],
    traps: [
      { t: 'جملة بعد نكرة = نعت', d: 'أشهر فخ في النحو. الطالب بيختار خبر إنّ أو حال لأن الجملة فعلية.' },
      { t: 'الفعل المبني على الضم', d: '2026: (أساؤوا) مبني على الضم لاتصاله بواو الجماعة، مش على الفتح.' },
      { t: 'الإضافة بتمنع الفتحة', d: 'الممنوع من الصرف المجرور بالفتحة لازم يكون من غير أل ومن غير إضافة. (قضايا) و(معاني) في نفس السؤال مجرورين بالكسرة.' },
      { t: 'اسم الفعل + المصدر المؤول', d: '2026: بعد (حذار) المصدر المؤول مفعول به، مش مضاف إليه.' },
      { t: 'التعجب من المبني للمجهول', d: '2026: من (نُحِبُّ) التعجب الصحيح (أحبِبْ بالأوفياء)، مش (ما أحبَّ).' },
      { t: 'المستثنى اللي هو مفعول به', d: '2026: (المتقاعسَ) مفعول به للفعل (سبق)، مش مستثنى.' },
      { t: 'فاء السببية مش بعد طلب', d: '2026: (متى تفعلون الخير فتجدوا) مش طلب، فالفاء مش سببية.' },
      { t: 'المنادى النكرة المقصودة', d: 'مبني على الضم. (رفاقي) مضاف ومجرور، مش منادى.' }
    ],
    order: [
      { n: 'النحو', w: '22 درجة', d: 'أكبر مكسب في أقل وقت: قواعد محدودة وأسئلتها بتتكرر. 18 سؤال في ورقة 2026.' },
      { n: 'النصوص', w: '24 درجة', d: 'أعلى فرع في الورقة، بس محتاج حفظ النصوص وتحليلها.' },
      { n: 'القراءة', w: '17 درجة', d: 'قطعتين + متحررة. مهارة مش حفظ: الفكرة الرئيسة، علاقة الجمل، نموذج الربط.' },
      { n: 'التعبير', w: '8 درجات', d: 'درجتان لكل سؤال مقالي، والتصحيح بيدي درجات على كل خطوة صحيحة.' },
      { n: 'الأدب', w: '5 درجات', d: 'المدارس والأعلام: حفظ.' },
      { n: 'القصة', w: '4 درجات', d: 'أقل فرع في الورقة.' }
    ],
    caveat: 'ترتيب المراجعة ده استنتاج من وزن الدرجات وتكرار الأسئلة في ورق 2023/2024/2025/2026، مش قايمة رسمية من الوزارة. ورق 2023 و2024 كانت بنظام وترتيب مختلفين، والنحو في 2023 جه في آخر الورقة.'
  },
  'الفيزياء': {
    total: 60,
    checked: ['2024', '2025', '2026'],
    spec: '46 سؤال: 32 اختيار بدرجة + 12 اختيار بدرجتين + سؤالين مقالي. 60 درجة.',
    coverage: 'الورق التلاتة (2024 و2025 و2026) اتقرت سؤال بسؤال من نسخ PDF منشورة. أهم حاجة طلعت: الورقة بتمشي بنفس ترتيب الفصول في التلات سنين تقريبًا، من التيار الكهربي لآخر الورقة عند الإلكترونيات.',
    src: 'مواصفات وزارة التربية والتعليم 2026: 32×1 + 12×2 + 2×2 = 60 درجة',
    branches: [
      { name: 'اختيار بدرجة', marks: 32 },
      { name: 'اختيار بدرجتين', marks: 24 },
      { name: 'مقالي', marks: 4 }
    ],
    patterns: [
      { t: 'المقاومة الكهربية للموصل المعدني', y: ['2024', '2025', '2026'], d: '2026 س1: أي تغير يقلل مقاومة موصل معدني (الإجابة نقص درجة الحرارة). 2025 س2: نفس الفكرة بالعكس (زيادة المقاومة). 2024 س1-س2: موصل بجزئين مختلفي المقطع، وأسلاك من ثلاث مواد مختلفة.' },
      { t: 'المقاومة المكافئة لتوصيل مقاومات', y: ['2024', '2025', '2026'], d: '2026 س2: المقاومة المكافئة الخارجية لدائرة مغلقة. 2025 س3: عدة مقاومات متصلة معًا. 2024 س3: أي شكل من الأشكال له نفس المقاومة المكافئة.' },
      { t: 'قانون أوم للدائرة المغلقة: قراءة الأجهزة لما المفتاح يتقفل', y: ['2024', '2025', '2026'], d: '2026 س3: غلق المفتاح K وقراءة الفولتميتر لا تتغير، س4: تأثير نقص المقاومة المتغيرة. 2025 س4: ماذا يحدث لقراءتي الفولتميتر والأميتر، س5: ثلاثة مصابيح. 2024 س4: قراءة الفولتميتر، س5: غلق K1 وK3.' },
      { t: 'قانونا كيرشوف', y: ['2024', '2025', '2026'], d: '2026 س5: دائرة ببطاريتين، س6: فرق الجهد بين نقطتين في جزء من دائرة. 2025 س6: قيمة V_B. 2024 س6: العلاقة بين شدتي التيارين I1 وI2.' },
      { t: 'المجال المغناطيسي لسلك مستقيم وملف لولبي', y: ['2024', '2025', '2026'], d: 'أكبر فصل في الوحدة الكهربية. 2026 س7-س9: ملف لولبي وسلكان طويلان. 2025 س7-س10: حلقة معدنية وملف لولبي. 2024 س7-س11: تحديد النقطة الأقوى مجالًا بين أسلاك.' },
      { t: 'القوة المغناطيسية وعزم الازدواج', y: ['2024', '2025', '2026'], d: '2026 س10-س12: ملف في مجال، سلك في مجال، ثلاثة أسلاك متوازية. 2025 س11-س12: ثلاثة أسلاك متماثلة، ملف مستطيل. 2024 س12: أشكال مختلفة لسلك يمر به تيار.' },
      { t: 'أجهزة القياس: جلفانومتر → أميتر / فولتميتر / أوميتر', y: ['2024', '2025', '2026'], d: '4 أسئلة كل سنة تقريبًا وقواعدها ثابتة. 2026 س13-س16: جلفانومتران، أوميتر، أميتر متعدد المدى. 2025 س13-س16: تدريج الجلفانومتر، أميتر بمجزئ تيار، فولتميتر بمضاعف جهد، أوميتر. 2024 س13-س15: جلفانومتران، مجزئ تيار، تركيب أوميتر.' },
      { t: 'قانون فاراداي والحث الكهرومغناطيسي', y: ['2024', '2025', '2026'], d: '5 أسئلة في 2026 لوحده. 2026 س17-س21: قضيب متحرك، حلقة ببطارية وأميتر، ملفان متماثلان، حلقتان في مجال. 2025 س17-س20: حركة نسبية، ملف 100 لفة، قلب معدني في ملف لولبي، ساق متحركة. 2024 س16-س21: ستة أشكال للحث، منحنى emf، ملف 60 لفة.' },
      { t: 'الحث المتبادل ومعامل الحث', y: ['2024', '2025', '2026'], d: '2026 س22-س23: دائرة بملف حث، معامل الحث المتبادل بين ملفين. 2025 س21-س22: منحنى ق.د.ك المتبادلة، ملف لولبي 200 لفة. 2024 س22: مجموعة ملفات لولبية بأطوال ولفات مختلفة.' },
      { t: 'الدينامو والمولد: القوة الدافعة المستحثة مع الزمن', y: ['2024', '2025', '2026'], d: '2026 س24: دينامو بسرعة زاوية ω. 2025 س23: منحنى ε لملف دينامو. 2024 س23-س24: منحنى الفيض ومنحنى emf لنفس الملف.' },
      { t: 'المحول الكهربي والكفاءة', y: ['2024', '2025', '2026'], d: '2026 س25-س26: محرك بسيط، محول غير مثالي قدرة الثانوي فيه 20W. 2025 س24-س26: قلب المحول، مولد متصل بجلفانومتر، نقل الطاقة من محطة. 2024 س25-س26: محول خافض كفاءته 90%، منحنيات قدرة الثانوي.' },
      { t: 'دوائر التيار المتردد: مفاعلة ومكثفات وملفات', y: ['2024', '2025', '2026'], d: '2026 س27-س30: ملف ومقاومة، ثلاثة مكثفات، ملف بقلب حديد مطاوع، دائرة RLC. 2025 س27-س29: الأميتر الحراري، دائرة R ومكثف، مجموعة مكثفات. 2024 س27-س30: أشكال أميتر، ملفات حث، مكثف وملف.' },
      { t: 'الدائرة المهتزة ودائرة الرنين', y: ['2024', '2025', '2026'], d: '2026 س31-س32: رنين RLC، دائرة مهتزة بمكثفين C و4C. 2025 س30-س32: دائرة مهتزة، منحنى الرنين، LCR بمصدر 220V. 2024 س31: تغير التردد في الدائرة المهتزة.' },
      { t: 'إشعاع الجسم الأسود والتأثير الكهروضوئي', y: ['2024', '2025', '2026'], d: 'أول سؤال في الوحدة الحديثة. 2026 س33: منحنى أقصى طاقة حركة للإلكترونات. 2025 س33-س34: منحنى شدة الإشعاع، التأثير الكهروضوئي في حالتين. 2024 س32-س34: منحنى الطول الموجي، جهد الشبكة، معدل سقوط الفوتونات.' },
      { t: 'الطبيعة الموجية للجسيم: فوتون ودي برولي والمجهر الإلكتروني', y: ['2024', '2025', '2026'], d: '2026 س34-س37: فوتونان، نسبة كمية الحركة، كومتون، مجهر إلكتروني. 2025 س35-س37: كومتون، إلكترون وفوتون بين قطبين، مجهر إلكتروني. 2024 س35-س36: فوتون طاقته hυ، مجهر ضوئي وأقل كمية حركة.' },
      { t: 'الأطياف الذرية وأشعة إكس', y: ['2024', '2025', '2026'], d: '2026 س38-س40: ثلاثة انتقالات طيفية، منحنى شدة الأشعة السينية، إثارة ذرة الهيدروجين. 2025 س38-س40: انتقالات محتملة، طيفان على لوح فوتوغرافي، أنبوبة كولدج. 2024 س37-س39: الموجة الموقوفة، انتقالات الهيدروجين، طيف الأشعة السينية.' },
      { t: 'الليزر ووضع الاستقرار', y: ['2024', '2025', '2026'], d: '2026 س41-س43: شدة شعاع الليزر، وضع الاستقرار في هيليوم-نيون، مخططات مستويات الطاقة. 2025 س41-س43: مقارنة طاقة فوتون ليزر بضوء عادي، انتقالات هيليوم-نيون، التصوير ثلاثي الأبعاد. 2024 س40-س42: فرق الطور، التصوير المجسم، مدى الطيفين.' },
      { t: 'أشباه الموصلات والوصلة الثنائية', y: ['2024', '2025', '2026'], d: '2026 س44: وصلة ثنائية مع مصباح ومصدر متردد. 2025 س44: وصلة ثنائية غير متصلة بمصدر جهد. 2024 س43-س44: بلورتان من الجرمانيوم، وصلتان ثنائيتان في دائرتين.' },
      { t: 'الترانزستور والبوابات المنطقية', y: ['2024', '2025', '2026'], d: 'آخر سؤالين في الورقة كل سنة. 2026 س45-س46: بوابات منطقية متصلة، ترانزستور npn في دائرة باعث مشترك. 2025 س45-س46: زيادة R_B، بوابات منطقية. 2024 س45-س46: معامل التكبير β=99، دائرة مكافئة لدائرة بوابة.' },
      { t: 'قانون كومتون', y: ['2025', '2026'], d: '2025 س35: سبب زيادة طول الموجة المصاحبة لفوتون الأشعة السينية. 2026 س36: فوتون من أشعة جاما يسقط على إلكترون.' },
      { t: 'التصوير المجسم (الهولوجرافي)', y: ['2024', '2025'], d: '2025 س43: حزمة مترابطة من أشعة ليزر على جسم. 2024 س40: فرق الطور بين موجتين منعكستين π/4، وس41: أي شعاع يستخدم في التصوير.' }
    ],
    traps: [
      { t: 'المقاومة بتقل لما الحرارة تقل', d: 'في الموصل المعدني العلاقة طردية: نقص درجة الحرارة = نقص المقاومة. كتير بيجاوب بالعكس. 2026 س1 و2025 س2.' },
      { t: 'الأوميتر: صفر التدريج عند أقصى تيار', d: '2026 س15: المؤشر ينحرف لصفر التدريج عند مرور أقصى تيار في الجهاز، مش عند أصغر تيار.' },
      { t: 'الأميتر الحراري بيقرأ القيمة الفعالة', d: '2025 س27: قراءة الأميتر في دائرة تيار متردد هي القيمة الفعالة (rms)، مش العظمى ولا المتوسطة.' },
      { t: 'المحول غير المثالي: القدرة في الثانوي أقل', d: '2026 س26: قدرة الثانوي 20W، فالقدرة الداخلة أكبر بسبب الفقد. الفرق مش في الجهد.' },
      { t: 'الحساسية الأعلى = أصغر تيار انحراف كامل', d: '2025 س13: تدريج الجلفانومتر الأعلى حساسية هو اللي ينحرف بكامل تدريجه عند أصغر تيار، مش عند أكبر تيار.' },
      { t: 'قانون فاراداي: المستحث على معدل التغير مش على الفيض', d: '2024 س18: منحنى emf مع الزمن. القوة الدافعة المستحثة صفر لما الفيض ثابت، حتى لو الفيض نفسه كبير.' },
      { t: 'ترانزستور npn: زيادة R_B بتقلل تيار القاعدة', d: '2025 س45: زيادة المقاومة المتغيرة في القاعدة تقلل تيار القاعدة، وبالتالي تيار المجمع والجهد عليه.' },
      { t: 'مادة قلب المحول بتغير الفيض', d: '2025 س24: الفيض المغناطيسي في القلب بيعتمد على النفاذية المغناطيسية للمادة، مش على التوصيلية الكهربية.' }
    ],
    order: [
      { n: 'الوحدة الكهربية كلها الأول', w: '32 سؤال في 2026', d: 'أكتر من تلتين الورقة، وأغلبها مسائل بتتحل بالتعويض في نفس القوانين. لو ضبطتها، ضمنت 40 درجة تقريبًا.' },
      { n: 'قانون فاراداي والحث', w: '5 أسئلة في 2026', d: 'أكبر فصل منفرد بعد التيار المتردد، وسؤال القضيب المتحرك والحلقة بيتكرر بنفس الشكل.' },
      { n: 'أجهزة القياس', w: '4 أسئلة كل سنة', d: 'قواعدها ثابتة (مجزئ تيار، مضاعف جهد، أوميتر) وسهلة الدرجة. أحسن مكان تكسب منه درجات بسرعة.' },
      { n: 'دوائر التيار المتردد والرنين', w: '6 أسئلة في 2026', d: 'مفاعلة حثية وسعوية، ومعاوقة، وتردد الرنين. محتاجة تدريب على الرسم البياني.' },
      { n: 'الوحدة الحديثة كلها', w: '14 سؤال في 2026', d: 'مفاهيم وحفظ قليل وحسابات بسيطة. بتتراجع في يومين، وفيها أسئلة شبه مضمونة زي البوابات المنطقية والترانزستور.' }
    ],
    caveat: 'تصنيف كل سؤال على فصله وعدد الأسئلة في كل فصل اتقر من ورق 2024 و2025 و2026 نفسها. الوزارة ناشرة شكل الدرجات (32×1 + 12×2 + 2×2 = 60) بس مش ناشرة توزيع الدرجات على الفصول، فمفيش هنا درجات لكل فصل. الورقة بتمشي بنفس ترتيب الفصول في التلات سنين، والترتيب اللي فوق مبني على ده.'
  },
  'الرياضيات': {
    total: 30,
    checked: ['2026'],
    spec: '20 سؤال: 18 اختيار من متعدد + 2 مقالي. 10 أسئلة بدرجة + 8 أسئلة بدرجتين + المقاليان 2+2.',
    coverage: 'الورقة الرسمية 2026 اتقرت سؤال بسؤال: 20 سؤال اتوزعوا على التفاضل والجبر والهندسة الفراغية والتكامل. مفيش ورقة 2025 ولا 2024 متاحة لسه، فالأرقام أوزان درجات مش تكرار عبر سنين.',
    src: 'مواصفات وزارة التربية والتعليم 2026 + ورقة 2026 الرسمية',
    branches: [
      { name: 'التفاضل', marks: 12 },
      { name: 'الجبر', marks: 9 },
      { name: 'الهندسة الفراغية', marks: 6 },
      { name: 'التكامل', marks: 3 }
    ],
    patterns: [
      { t: 'تطبيقات المشتقة (ميل المماس، نقطة الانقلاب، القيم العظمى والصغرى)', y: ['2026'], d: 'أكبر تجمع في الورقة: 6 أسئلة = 9 درجات من 30. س4 ميل المماس، س5 إيجاد الدالة من ميل المماس، س8 المشتقة الثانية والقيمة العظمى، س12 نقطة الانقلاب، س16 القيمة الصغرى المطلقة على فترة، س20 مقالي أكبر مساحة مستطيل.' },
      { t: 'ذات الحدين (الحد العام، الحد الخالي من س، معامل س^ن)', y: ['2026'], d: '3 أسئلة = 4 درجات: س2 الحد الخالي من س، س7 معامل س^12، س15 الحد العام بأسس نسبية.' },
      { t: 'الأعداد المركبة (أرجاند، الصورة الأسية، جذور الواحد)', y: ['2026'], d: '3 أسئلة = 5 درجات: س1 تمثيل حاصل الضرب في أرجاند، س14 الصورة الأسية لمقلوب عدد مركب، س19 مقالي جذور الواحد التكعيبية ω.' },
      { t: 'الهندسة الفراغية (المتجهات، الضرب الاتجاهي، المستويات، الزاوية بين مستقيمين)', y: ['2026'], d: '4 أسئلة = 6 درجات: س3 طول متجه، س6 اتجاه حاصل الضرب الاتجاهي، س11 معادلة مستوى موازٍ، س13 الزاوية بين مستقيمين.' },
      { t: 'التكامل (التعويض والحجوم الدورانية)', y: ['2026'], d: 'سؤالان = 3 درجات: س10 تكامل بالتعويض، س18 حجم جسم الدوران حول محور السينات.' },
      { t: 'معدلات التغير المرتبطة', y: ['2026'], d: 'س9: معدل تزايد مساحة قطاع في دائرتين متحدتي المركز.' }
    ],
    traps: [
      { t: 'تجميع أسس س قبل مساواتها بالصفر', d: 'س2 وس7 وس15 كلهم واقفين على الحد العام. أي غلطة في الأسس بتضيّع السؤال كله.' },
      { t: 'القيمة العظمى المطلقة مش المحلية', d: 'الورقة بتفرّق بين القيمة العظمى المطلقة على فترة مغلقة (س16) والقيمة العظمى عند نقطة حرجة (س8).' },
      { t: 'المطلوب ميل المماس مش معادلته', d: 'س4 وس5 بيطلبوا الميل أو الدالة نفسها، مش معادلة الخط. قراءة المطلوب بسرعة بتضيّع درجتين.' },
      { t: 'درجات المقالي على الخطوات', d: 'المقاليان (س19 وس20) درجتان لكل واحد، والتصحيح بيدي درجات على كل خطوة صح. متسيبش فراغ.' }
    ],
    order: [
      { n: 'التفاضل', w: '12 درجة', d: 'أكبر فرع في الورقة (40%)، وتطبيقات المشتقة لوحدها 9 درجات.' },
      { n: 'الجبر', w: '9 درجات', d: 'ذات الحدين والأعداد المركبة: قواعد قليلة وأسئلة شكلها ثابت.' },
      { n: 'الهندسة الفراغية', w: '6 درجات', d: 'المتجهات والمستويات: خطوات ثابتة، بس محتاجة تركيز في الحساب.' },
      { n: 'التكامل', w: '3 درجات', d: 'أقل فرع، والتعويض بيغطي أغلب أسئلته.' }
    ],
    caveat: 'الرياضيات مادة علمي رياضة بس. التصنيف من ورقة 2026 الرسمية لوحدها، فالأرقام دي أوزان درجات في ورقة واحدة مش تكرار عبر سنين. ورقة 2025 و2024 لسه مش متاحة عندنا.'
  }
};

function examFor(name) {
  if (!name) return null;
  if (EXAM[name]) return EXAM[name];
  if (/رياضيات/.test(name)) return EXAM['الرياضيات'];
  if (/عربي|العربية/.test(name)) return EXAM['اللغة العربية'];
  return null;
}

/* ---------------- أدوات ---------------- */
const pad = (n) => String(n).padStart(2, '0');
const dayStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const keyOf = (d) => { const x = dayStart(d); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
const parseKey = (k) => { const p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const addDays = (d, n) => { const x = dayStart(d); x.setDate(x.getDate() + n); return x; };
const diffDays = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const AR_DATE = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
const AR_SHORT = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
const AR_WD = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'short' });
const fmtDay = (d) => AR_DATE.format(d);
const fmtShort = (d) => AR_SHORT.format(d);
const fmtWd = (d) => AR_WD.format(d);
const YEAR_NAME = { 1: 'أولى ثانوي', 2: 'تانية ثانوي', 3: 'تالتة ثانوي' };

/* ---------------- الحالة ---------------- */
function defaultState() {
  return {
    v: 2,
    year: null,
    system: null,
    track: null,
    subjects: [],
    settings: { daily: 180, work: 25, brk: 5, aiUrl: '' },
    log: {},
    done: {},
    plan: [],
    planDay: null,
    timer: null,
    ready: false
  };
}

let state = defaultState();
let ui = { view: 'today', step: 'year', planAll: false, timerSubject: null, examSubject: null, rescheduled: false };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = Object.assign(defaultState(), JSON.parse(raw));
    s.settings = Object.assign({ daily: 180, work: 25, brk: 5, aiUrl: '' }, s.settings || {});
    if (!Array.isArray(s.subjects)) s.subjects = [];
    if (!Array.isArray(s.plan)) s.plan = [];
    return s;
  } catch (e) { return defaultState(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

/* ---------------- حسابات ---------------- */
const subById = (id) => state.subjects.find((s) => s.id === id) || { id: id, name: 'مادة', marks: 60 };
const dayLog = (k) => state.log[k] || {};
const dayMinutes = (k) => Object.values(dayLog(k)).reduce((a, b) => a + (Number(b) || 0), 0);
const todayKey = () => keyOf(new Date());
const setupDone = () => !!(state.ready && state.year && state.system && state.track && state.subjects.length);

function nextExam() {
  const t = todayKey();
  const up = state.subjects.filter((s) => s.exam && s.exam >= t).sort((a, b) => (a.exam < b.exam ? -1 : 1));
  if (!up.length) return null;
  return { subject: up[0], days: diffDays(new Date(), parseKey(up[0].exam)) };
}

function streak() {
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const k = keyOf(addDays(new Date(), -i));
    if (dayMinutes(k) > 0) n++;
    else if (i > 0) break;
  }
  return n;
}

function addMinutes(subjectId, mins) {
  if (!mins || mins < 1) return;
  const k = todayKey();
  state.log[k] = state.log[k] || {};
  state.log[k][subjectId] = (state.log[k][subjectId] || 0) + mins;
  syncDoneFromLog();
}

const sessionKey = (date, item, i) => date + '|' + item.subjectId + '|' + i;

function syncDoneFromLog() {
  const k = todayKey();
  const day = state.plan.find((d) => d.date === k);
  if (!day) return;
  const log = dayLog(k);
  day.items.forEach((it, i) => {
    if ((log[it.subjectId] || 0) >= it.minutes) state.done[sessionKey(k, it, i)] = true;
  });
}

function subjectTotals() {
  const out = {};
  state.subjects.forEach((s) => { out[s.id] = { studied: 0, planned: 0 }; });
  Object.keys(state.log).forEach((k) => {
    Object.keys(state.log[k]).forEach((id) => {
      if (!out[id]) out[id] = { studied: 0, planned: 0 };
      out[id].studied += Number(state.log[k][id]) || 0;
    });
  });
  state.plan.forEach((d) => d.items.forEach((it) => {
    if (!out[it.subjectId]) out[it.subjectId] = { studied: 0, planned: 0 };
    out[it.subjectId].planned += it.minutes;
  }));
  return out;
}

/* ---------------- بناء الجدول ---------------- */
function buildPlan() {
  const today = dayStart(new Date());
  const subs = state.subjects.filter((s) => s.name && s.name.trim());
  if (!subs.length) return [];

  const examKeys = subs.map((s) => s.exam).filter(Boolean).sort();
  let end = examKeys.length ? parseKey(examKeys[examKeys.length - 1]) : addDays(today, 29);
  if (end < today) end = addDays(today, 6);

  const span = Math.max(1, diffDays(today, end));
  const budget = clamp(Number(state.settings.daily) || 180, 60, 480);
  const days = [];
  const seen = {};
  const recent = [];

  for (let i = 0; i <= span; i++) {
    const d = addDays(today, i);
    const dk = keyOf(d);
    const active = subs.filter((s) => !s.exam || parseKey(s.exam) >= d);
    if (!active.length) break;

    const examToday = active.filter((s) => s.exam === dk);
    const pool = active.filter((s) => s.exam !== dk);
    const items = [];

    if (pool.length) {
      const blocks = clamp(Math.round(budget / 60), 2, 4);
      const scored = pool.map((s) => {
        const left = s.exam ? Math.max(0, diffDays(d, parseKey(s.exam))) : span;
        const urg = 1 + 2 * (1 - Math.min(left, span) / span);
        let w = (Number(s.marks) || 60) * urg;
        const idx = recent.indexOf(s.id);
        if (idx === 0) w *= 0.5; else if (idx === 1) w *= 0.75;
        return { s: s, w: w };
      }).sort((a, b) => b.w - a.w);

      const chosen = scored.slice(0, Math.min(blocks, scored.length));
      const alloc = [];
      const tomorrow = chosen.find((c) => c.s.exam === keyOf(addDays(d, 1)));

      if (tomorrow && chosen.length > 1) {
        const big = Math.round((budget * 0.55) / 15) * 15;
        alloc.push({ s: tomorrow.s, minutes: big, focus: 'مراجعة قبل الامتحان' });
        const others = chosen.filter((c) => c !== tomorrow);
        const tot = others.reduce((a, c) => a + c.w, 0) || 1;
        others.forEach((c) => alloc.push({
          s: c.s, minutes: Math.max(30, Math.round(((budget - big) * (c.w / tot)) / 15) * 15), focus: ''
        }));
      } else {
        const tot = chosen.reduce((a, c) => a + c.w, 0) || 1;
        chosen.forEach((c) => alloc.push({
          s: c.s, minutes: Math.max(30, Math.round((budget * (c.w / tot)) / 15) * 15), focus: ''
        }));
      }

      alloc.forEach((a) => {
        if (!a.focus) {
          seen[a.s.id] = (seen[a.s.id] || 0) + 1;
          const n = seen[a.s.id];
          a.focus = n % 3 === 0 ? 'حل أسئلة' : (n % 3 === 2 ? 'مراجعة' : 'مذاكرة');
        }
        items.push({ subjectId: a.s.id, minutes: a.minutes, focus: a.focus });
      });
    }

    days.push({ date: dk, items: items, exams: examToday.map((s) => s.id) });
    recent.unshift(active.map((s) => s.id));
    if (recent.length > 3) recent.pop();
  }
  return days;
}

function replan(quiet) {
  state.plan = buildPlan();
  state.planDay = todayKey();
  syncDoneFromLog();
  save();
  if (!quiet) toast('الجدول اتظبط على الأيام اللي فاضلة');
}

/* ---------------- المؤقت ---------------- */
function tRemaining(t) {
  if (!t) return 0;
  return t.paused ? Math.max(0, t.remainingMs) : Math.max(0, t.endsAt - Date.now());
}

function tStart(phase, subjectId) {
  const mins = phase === 'work' ? (Number(state.settings.work) || 25) : (Number(state.settings.brk) || 5);
  const total = mins * 60000;
  state.timer = {
    subjectId: subjectId || ui.timerSubject || (state.subjects[0] && state.subjects[0].id),
    phase: phase, totalMs: total, remainingMs: total, paused: false, endsAt: Date.now() + total
  };
  save(); render();
}

function tPause() {
  const t = state.timer;
  if (!t || t.paused) return;
  t.remainingMs = tRemaining(t); t.paused = true;
  save(); render();
}

function tResume() {
  const t = state.timer;
  if (!t || !t.paused) return;
  t.endsAt = Date.now() + t.remainingMs; t.paused = false;
  save(); render();
}

function tStop() {
  const t = state.timer;
  if (!t) return;
  const spent = Math.round((t.totalMs - tRemaining(t)) / 60000);
  if (t.phase === 'work' && spent >= 1) addMinutes(t.subjectId, spent);
  state.timer = null;
  save(); render();
  toast(t.phase === 'work' && spent >= 1 ? 'سجلنا ' + spent + ' دقيقة مذاكرة' : 'المؤقت وقف');
}

function tComplete() {
  const t = state.timer;
  if (!t) return;
  beep();
  if (t.phase === 'work') {
    addMinutes(t.subjectId, Math.round(t.totalMs / 60000));
    const brk = Number(state.settings.brk) || 0;
    if (brk > 0) {
      state.timer = { subjectId: t.subjectId, phase: 'break', totalMs: brk * 60000, remainingMs: brk * 60000, paused: false, endsAt: Date.now() + brk * 60000 };
      toast('خلصت جلسة — خد راحة ' + brk + ' دقايق');
    } else { state.timer = null; toast('خلصت جلسة مذاكرة 👌'); }
  } else { state.timer = null; toast('خلصت الراحة — يلا نكمّل'); }
  save(); render();
}

let tickHandle = null;
function startTick() {
  if (tickHandle) return;
  tickHandle = setInterval(() => {
    const t = state.timer;
    if (!t) return;
    if (!t.paused && tRemaining(t) <= 0) { tComplete(); return; }
    if (ui.view === 'timer') paintTimer();
  }, 500);
}

function beep() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 880; g.gain.value = 0.06;
    o.connect(g); g.connect(ctx.destination); o.start();
    o.frequency.setValueAtTime(660, ctx.currentTime + 0.18);
    o.stop(ctx.currentTime + 0.42);
  } catch (e) {}
}

/* ---------------- الرسم ---------------- */
const el = (id) => document.getElementById(id);

function render() {
  const onb = el('onboard'), main = el('main'), tabbar = el('tabbar');
  if (!setupDone()) {
    onb.hidden = false; main.hidden = true; tabbar.hidden = true;
    renderOnboard();
    return;
  }
  onb.hidden = true; main.hidden = false; tabbar.hidden = false;
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.view === ui.view));
  const ne = nextExam();
  el('topbar-meta').textContent = ne ? (ne.days === 0 ? 'امتحان النهاردة' : 'فاضل ' + ne.days + ' يوم') : '';
  const v = el('view');
  if (ui.view === 'today') v.innerHTML = viewToday();
  else if (ui.view === 'plan') v.innerHTML = viewPlan();
  else if (ui.view === 'timer') v.innerHTML = viewTimer();
  else if (ui.view === 'revision') v.innerHTML = viewRevision();
  else if (ui.view === 'exam') v.innerHTML = viewExam();
  else v.innerHTML = viewSubjects();
}

/* ---------------- الترحيب: سؤالين وبس ---------------- */
function renderOnboard() {
  const box = el('onboard-inner');
  const step = ui.step;

  if (step === 'year') {
    box.innerHTML = '<div class="mark">' + logo() + '</div>' +
      '<h1 class="q-title">إنت في سنة كام؟</h1>' +
      '<div class="choices">' +
      [3, 2, 1].map((y) => '<button class="choice" data-act="year" data-year="' + y + '" type="button">' +
        '<b>' + YEAR_NAME[y] + '</b><span>' + (y === 3 ? 'سنة الامتحان' : 'من أول السنة للامتحان') + '</span></button>').join('') +
      '</div>';
    return;
  }

  if (step === 'system') {
    box.innerHTML = '<button class="back" data-act="back" type="button">رجوع</button>' +
      '<h1 class="q-title">نظامك إيه؟</h1>' +
      '<div class="choices">' +
      Object.keys(SYSTEMS).map((k) => '<button class="choice" data-act="system" data-system="' + k + '" type="button">' +
        '<b>' + SYSTEMS[k].name + '</b><span>' + (k === 'thanaweya' ? 'المواد اللي بتتحسب في المجموع' : 'المسارات الأربعة') + '</span></button>').join('') +
      '</div>';
    return;
  }

  if (step === 'track') {
    const tracks = CURRICULUM[state.year][state.system];
    box.innerHTML = '<button class="back" data-act="back" type="button">رجوع</button>' +
      '<h1 class="q-title">' + (state.system === 'bakalorya' ? 'مسارك إيه؟' : 'شعبتك إيه؟') + '</h1>' +
      '<div class="choices">' +
      Object.keys(tracks).map((k) => '<button class="choice" data-act="track" data-track="' + k + '" type="button">' +
        '<b>' + tracks[k].name + '</b><span>' + tracks[k].sub + '</span></button>').join('') +
      '</div>';
    return;
  }

  // confirm
  box.innerHTML = '<button class="back" data-act="back" type="button">رجوع</button>' +
    '<h1 class="q-title">دي موادك؟</h1>' +
    '<p class="q-sub">' + YEAR_NAME[state.year] + ' • ' + SYSTEMS[state.system].name + ' • ' + (CURRICULUM[state.year][state.system][state.track] || {}).name + '</p>' +
    '<div class="chips">' + state.subjects.map((s) => '<span class="chip2">' + esc(s.name) + '</span>').join('') + '</div>' +
    '<button class="big-btn" data-act="finish" type="button">ذاكر النهاردة</button>' +
    '<p class="tiny">تقدر تعدّل المواد وتضيف مادة وتحدد مواعيد الامتحانات من صفحة المواد بعد كده.</p>';
}

function logo() {
  return '<svg viewBox="0 0 48 48" width="46" height="46"><rect x="3" y="3" width="42" height="42" rx="12" fill="#0d6b5f"/><path d="M15 25.5l5.5 5.5L33 19" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
}

/* ---------------- النهاردة ---------------- */
function viewToday() {
  const tk = todayKey();
  const day = state.plan.find((d) => d.date === tk);
  const studied = dayMinutes(tk);
  const target = day ? day.items.reduce((a, i) => a + i.minutes, 0) : 0;
  const pct = target ? Math.min(100, Math.round((studied / target) * 100)) : 0;
  const ne = nextExam();
  const st = streak();
  const noExams = state.subjects.some((s) => !s.exam);
  const firstOpen = day ? day.items.findIndex((it, i) => !state.done[sessionKey(tk, it, i)]) : -1;

  let html = '<section class="hero">' +
    '<div class="hero-top"><div><div class="hero-date">' + fmtDay(new Date()) + '</div>' +
    '<div class="hero-title">' + (day && day.items.length ? 'خطة النهاردة' : 'مفيش جلسات النهاردة') + '</div></div>' +
    (ne ? '<span class="chip">' + (ne.days === 0 ? 'امتحان ' + esc(ne.subject.name) : 'فاضل ' + ne.days + ' يوم') + '</span>' : '') + '</div>' +
    '<div class="hero-stats">' +
    '<div class="stat"><b>' + fmtMins(studied) + '</b><span>ذاكرت النهاردة</span></div>' +
    '<div class="stat"><b>' + fmtMins(target) + '</b><span>هدف النهاردة</span></div>' +
    '<div class="stat"><b>' + st + '</b><span>أيام ورا بعض</span></div>' +
    '</div>' +
    '<div class="hero-bar"><div class="bar"><i style="width:' + pct + '%"></i></div><small>' + pct + '% من خطة النهاردة</small></div>' +
    '</section>';

  if (day && day.items.length) {
    const label = firstOpen >= 0 ? 'ذاكر النهاردة' : 'خلّصت النهاردة';
    html += '<button class="big-btn" data-act="start-first" type="button"' + (firstOpen < 0 ? ' disabled' : '') + '>' + label + '</button>';
  }

  if (noExams) {
    html += '<div class="note"><div><b>حط مواعيد امتحاناتك</b><br>عشان الجدول يوزّع المذاكرة صح على الأيام اللي فاضلة.' +
      '<br><button data-act="goto" data-view="subjects">افتح صفحة المواد</button></div></div>';
  }

  if (!day || !day.items.length) {
    html += '<div class="card"><p class="muted">' + (day && day.exams.length ? 'النهاردة امتحان. راجع بسرعة واهدى.' : 'مفيش جلسات محددة. ظبط مواعيد الامتحانات أو ضيف مواد.') + '</p>' +
      '<button class="btn wide" style="margin-top:12px" data-act="replan">رتّب الجدول تاني</button></div>';
    return html;
  }

  if (day.exams.length) {
    html += '<div class="note"><div><b>امتحان النهاردة: ' + day.exams.map((id) => esc(subById(id).name)).join(' و ') + '</b></div></div>';
  }

  html += '<h3 class="sec-title">جلسات النهاردة</h3>';
  day.items.forEach((it, i) => {
    const k = sessionKey(tk, it, i);
    const done = !!state.done[k];
    const got = dayLog(tk)[it.subjectId] || 0;
    html += '<div class="sess' + (done ? ' done' : '') + '">' +
      '<button class="s-check" data-act="toggle" data-key="' + k + '" aria-label="تم">' +
      (done ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>' : '') +
      '</button>' +
      '<div class="s-main"><div class="s-name">' + esc(subById(it.subjectId).name) + '</div>' +
      '<div class="s-meta">' + it.minutes + ' دقيقة • ' + esc(it.focus) + (got ? ' • ذاكرت ' + got + ' د' : '') + '</div></div>' +
      '<button class="s-go" data-act="start" data-subject="' + it.subjectId + '">ابدأ</button></div>';
  });

  html += '<h3 class="sec-title">إجمالي الأسبوع</h3>' + weekCard();
  return html;
}

function weekCard() {
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(new Date(), i);
    const k = keyOf(d);
    const m = dayMinutes(k);
    const plan = state.plan.find((x) => x.date === k);
    const target = plan ? plan.items.reduce((a, x) => a + x.minutes, 0) : 0;
    rows.push('<div class="row"><span class="row-k">' + fmtWd(d) + ' ' + fmtShort(d) + '</span><span class="row-v">' +
      (m ? fmtMins(m) + ' / ' : '') + (target ? fmtMins(target) : '—') + '</span></div>');
  }
  return '<div class="card">' + rows.join('') + '</div>';
}

/* ---------------- الجدول ---------------- */
function viewPlan() {
  const tk = todayKey();
  const days = state.plan;
  if (!days.length) {
    return '<div class="card"><p class="muted">مفيش مواد لسه.</p><button class="btn wide" style="margin-top:12px" data-act="goto" data-view="subjects">افتح صفحة المواد</button></div>';
  }
  const shown = ui.planAll ? days : days.slice(0, 8);
  let html = '<div class="note"><div><b>' + days.length + ' يوم</b> لحد آخر امتحان. الجدول بيتظبط كل يوم، ولو فاتك يوم بيرتّب الباقي.</div></div>';
  shown.forEach((d) => {
    const dt = parseKey(d.date);
    const total = d.items.reduce((a, i) => a + i.minutes, 0);
    const isToday = d.date === tk;
    const label = isToday ? 'النهاردة' : (d.date === keyOf(addDays(new Date(), 1)) ? 'بكرة' : fmtDay(dt));
    html += '<div class="day' + (isToday ? ' today' : '') + '">' +
      '<div class="day-h"><span class="day-d">' + label + '</span><span class="day-t">' +
      (d.exams.length ? 'امتحان' : (total ? fmtMins(total) : 'راحة')) + '</span></div>' +
      '<div class="day-items">' +
      d.exams.map((id) => '<span class="pill exam">امتحان ' + esc(subById(id).name) + '</span>').join('') +
      d.items.map((i) => '<span class="pill">' + esc(subById(i.subjectId).name) + ' · ' + i.minutes + 'د</span>').join('') +
      '</div></div>';
  });
  if (days.length > 8) {
    html += '<button class="btn ghost wide" data-act="planmore">' + (ui.planAll ? 'اقفل باقي الجدول' : 'شوف باقي الجدول (' + (days.length - 8) + ' يوم)') + '</button>';
  }
  html += '<button class="btn wide" data-act="replan" style="margin-top:10px">رتّب الجدول من جديد</button>';
  return html;
}

/* ---------------- المؤقت ---------------- */
function viewTimer() {
  const t = state.timer;
  const subjectId = (t && t.subjectId) || ui.timerSubject || (state.subjects[0] && state.subjects[0].id);
  const phase = t ? t.phase : 'work';
  const total = t ? t.totalMs : (Number(state.settings.work) || 25) * 60000;
  const rem = t ? tRemaining(t) : total;
  const pct = total ? (1 - rem / total) : 0;
  const C = 2 * Math.PI * 100;
  const tk = todayKey();
  const log = dayLog(tk);

  let html = '<div class="timer-card">' +
    '<div class="t-subject"><select id="tsubject">' +
    state.subjects.map((s) => '<option value="' + s.id + '"' + (s.id === subjectId ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') +
    '</select></div>' +
    '<div class="t-ring"><svg width="230" height="230" viewBox="0 0 230 230">' +
    '<circle cx="115" cy="115" r="100" fill="none" stroke="#e8efec" stroke-width="14"/>' +
    '<circle id="tarc" cx="115" cy="115" r="100" fill="none" stroke="' + (phase === 'break' ? '#c9761a' : '#0d6b5f') + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"/></svg>' +
    '<div class="t-time"><b id="tclock">' + clock(rem) + '</b><span id="tphase">' + (phase === 'break' ? 'راحة' : 'مذاكرة') + (t && t.paused ? ' · متوقف' : '') + '</span></div></div>' +
    '<div class="seg">' +
    [15, 25, 50].map((n) => '<button class="' + (Number(state.settings.work) === n ? 'on' : '') + '" data-act="wlen" data-n="' + n + '">' + n + ' دقيقة</button>').join('') +
    '</div><div class="t-actions">' +
    (t ? (t.paused
      ? '<button class="btn" data-act="tresume">كمّل</button><button class="btn ghost" data-act="tstop">خلصت</button>'
      : '<button class="btn ghost" data-act="tpause">وقف مؤقت</button><button class="btn" data-act="tstop">خلصت</button>')
      : '<button class="btn" data-act="tstart">ابدأ جلسة</button>') +
    '</div></div>';

  html += '<h3 class="sec-title">سجل النهاردة</h3>';
  const entries = Object.keys(log);
  if (!entries.length) {
    html += '<div class="card"><p class="muted">لسه مفيش دقايق متسجلة النهاردة.</p></div>';
  } else {
    html += '<div class="card">' + entries.map((id) =>
      '<div class="row"><span class="row-k">' + esc(subById(id).name) + '</span><span class="row-v">' + fmtMins(log[id]) + '</span></div>').join('') +
      '<div class="row total"><b>الإجمالي</b><b>' + fmtMins(dayMinutes(tk)) + '</b></div></div>';
  }
  return html;
}

function paintTimer() {
  const t = state.timer;
  const clockEl = el('tclock'), arc = el('tarc');
  if (!t || !clockEl || !arc) return;
  const rem = tRemaining(t);
  const pct = t.totalMs ? 1 - rem / t.totalMs : 0;
  const C = 2 * Math.PI * 100;
  clockEl.textContent = clock(rem);
  arc.setAttribute('stroke-dashoffset', (C * (1 - pct)).toFixed(1));
}

/* ---------------- المراجعة ---------------- */
function readiness(ratio) {
  if (ratio >= 0.8) return { label: 'قوي', cls: 'good' };
  if (ratio >= 0.45) return { label: 'متوسط', cls: 'mid' };
  return { label: 'محتاج شغل', cls: 'low' };
}

function viewRevision() {
  const totals = subjectTotals();
  const rows = state.subjects.map((s) => {
    const t = totals[s.id] || { studied: 0, planned: 0 };
    const ratio = t.planned ? Math.min(1, t.studied / t.planned) : 0;
    return { s: s, t: t, ratio: ratio, r: readiness(ratio) };
  }).sort((a, b) => a.ratio - b.ratio);

  let html = '<div class="note"><div><b>المراجعة النهائية</b><br>أهم النقط اللي بتتكرر في الامتحان، وأسئلة على نمط الامتحان، وفي الآخر قراءة سريعة لمستواك في كل مادة.</div></div>';

  if (!state.subjects.length) return html + '<div class="card"><p class="muted">ضيف موادك الأول.</p></div>';

  const weakest = rows[0];
  if (weakest && weakest.t.planned > 0) {
    html += '<div class="card ready-card"><div class="ready-top"><span>أضعف مادة عندك دلوقتي</span><b>' + esc(weakest.s.name) + '</b></div>' +
      '<div class="ready-bar"><i class="' + weakest.r.cls + '" style="width:' + Math.round(weakest.ratio * 100) + '%"></i></div>' +
      '<div class="ready-foot"><span>' + weakest.r.label + '</span><span>' + Math.round(weakest.ratio * 100) + '% من المخطط</span></div></div>';
  }

  html += '<h3 class="sec-title">مستواك في كل مادة</h3>';
  html += '<div class="card">' + rows.map((x) =>
    '<div class="ready-row"><span class="ready-name">' + esc(x.s.name) + '</span>' +
    '<span class="ready-mini"><i class="' + x.r.cls + '" style="width:' + Math.round(x.ratio * 100) + '%"></i></span>' +
    '<span class="ready-tag ' + x.r.cls + '">' + x.r.label + '</span></div>').join('') + '</div>';

  html += '<h3 class="sec-title">بصمة الامتحان لكل مادة</h3>';
  state.subjects.forEach((s) => {
    const ex = examFor(s.name);
    if (!ex) {
      html += '<div class="day rev">' +
        '<div class="day-h"><span class="day-d">' + esc(s.name) + '</span><span class="day-t">لسه</span></div>' +
        '<p class="muted small">بصمة الامتحان بتتجهز للمادة دي: أنماط الأسئلة، الفخاخ، وتوزيع الدرجات من ورق امتحانات حقيقية.</p></div>';
      return;
    }
    html += '<div class="day rev">' +
      '<div class="day-h"><span class="day-d">' + esc(s.name) + '</span><span class="day-t">' + ex.total + ' درجة</span></div>' +
      '<p class="small muted">' + esc(ex.spec) + '</p>' +
      '<div class="ex-chips">' + ex.branches.map((b) => '<span class="chip-s">' + esc(b.name) + ' ' + b.marks + '</span>').join('') + '</div>' +
      '<button class="s-go wide-go" data-act="exam" data-subject="' + s.id + '">بصمة الامتحان (' + ex.patterns.length + ' نمط)</button></div>';
  });
  return html;
}

function viewExam() {
  const s = state.subjects.find((x) => x.id === ui.examSubject) || state.subjects[0];
  const ex = s && examFor(s.name);
  if (!ex) return '<div class="card"><p class="muted">مفيش محتوى للمادة دي لسه.</p></div>';
  let html = '<button class="back-btn" data-act="goto" data-view="revision">رجوع للمراجعة</button>';
  html += '<div class="ex-head"><div class="ex-big">' + ex.total + '</div><div><b>' + esc(s.name) + '</b>' +
    '<div class="small muted">' + esc(ex.spec) + '</div></div></div>';
  html += '<p class="src">' + esc(ex.coverage) + '</p>';
  html += '<h3 class="sec-title">الدرجات على الفروع</h3><div class="card">' + ex.branches.map((b) => {
    const w = ex.total ? Math.round((b.marks / ex.total) * 100) : 0;
    return '<div class="br-row"><span class="br-name">' + esc(b.name) + '</span>' +
      '<span class="br-bar"><i style="width:' + w + '%"></i></span>' +
      '<span class="br-marks">' + b.marks + '</span></div>';
  }).join('') + '<p class="src">' + esc(ex.src) + '</p></div>';

  html += '<h3 class="sec-title">الأسئلة اللي بتتكرر</h3>';
  html += ex.patterns.map((p) => '<div class="card pat">' +
    '<div class="pat-h"><b>' + esc(p.t) + '</b><span class="pat-n">' + p.y.length + '/' + ex.checked.length + '</span></div>' +
    '<div class="small muted">ظهرت في: ' + p.y.join(' • ') + '</div>' +
    '<p class="small">' + esc(p.d) + '</p></div>').join('');

  html += '<h3 class="sec-title">الفخاخ</h3><div class="card">' + ex.traps.map((t) =>
    '<div class="trap"><b>' + esc(t.t) + '</b><p class="small muted">' + esc(t.d) + '</p></div>').join('') + '</div>';

  html += '<h3 class="sec-title">ترتيب المراجعة</h3><div class="card">' + ex.order.map((o, i) =>
    '<div class="ord"><span class="ord-n">' + (i + 1) + '</span><div><b>' + esc(o.n) + '</b> ' +
    '<span class="small muted">' + esc(o.w) + '</span><p class="small muted">' + esc(o.d) + '</p></div></div>').join('') + '</div>';

  if (ex.caveat) html += '<div class="note"><div>' + esc(ex.caveat) + '</div></div>';
  return html;
}

/* ---------------- المواد ---------------- */
function viewSubjects() {
  let html = '<h3 class="sec-title">إنت في</h3><div class="card"><b>' + YEAR_NAME[state.year] + ' • ' + SYSTEMS[state.system].name + '</b>' +
    '<div class="muted small">' + esc((CURRICULUM[state.year][state.system][state.track] || {}).name || '') + '</div></div>';

  const cur = (CURRICULUM[state.year] && CURRICULUM[state.year][state.system] && CURRICULUM[state.year][state.system][state.track]) || null;
  const missing = cur ? cur.subjects.map((x) => x[0]).filter((n) => !state.subjects.some((s) => s.name === n)) : [];
  if (missing.length) {
    html += '<div class="note"><div><b>ناقصك من شعبتك: ' + esc(missing.join(' • ')) + '</b>' +
      '<p class="small muted">مواد الشعبة كاملة موجودة عندنا، وتقدر ترجّعها من غير ما تمسح مواعيد الامتحانات اللي كتبتها.</p></div></div>' +
      '<button class="btn wide" data-act="sub-restore" style="margin-top:10px">رجّع مواد الشعبة</button>';
  }

  html += '<h3 class="sec-title">المواد ومواعيد الامتحانات</h3>';
  state.subjects.forEach((s) => {
    html += '<div class="sub-row">' +
      '<div class="sub-top"><input class="sub-name" data-act="sub-name" data-id="' + s.id + '" value="' + esc(s.name) + '" />' +
      '<button class="sub-del" data-act="sub-del" data-id="' + s.id + '" aria-label="امسح">×</button></div>' +
      '<div class="sub-fields">' +
      '<div class="field"><label>الوزن</label><input type="number" inputmode="numeric" data-act="sub-marks" data-id="' + s.id + '" value="' + (s.marks || 60) + '" /></div>' +
      '<div class="field" style="flex:1.6"><label>تاريخ الامتحان</label><input type="date" data-act="sub-exam" data-id="' + s.id + '" value="' + (s.exam || '') + '" /></div>' +
      '</div></div>';
  });
  html += '<button class="btn ghost wide" data-act="sub-add">+ ضيف مادة</button>';

  html += '<h3 class="sec-title">هدف المذاكرة اليومي</h3><div class="card"><div class="range-row">' +
    '<input type="range" min="60" max="480" step="30" id="daily" value="' + state.settings.daily + '" />' +
    '<span class="range-val" id="daily-val">' + fmtMins(state.settings.daily) + '</span></div>' +
    '<div class="muted small">ده اللي الجدول هيوزّعه على موادك كل يوم.</div></div>';

  html += '<h3 class="sec-title">إعدادات</h3><div class="card">' +
    '<div class="field"><label>رابط خدمة الشرح</label>' +
    '<input type="url" data-act="ai-url" placeholder="https://..." value="' + esc(state.settings.aiUrl) + '" dir="ltr" /></div>' +
    '<div class="muted small">اختياري — الشرح الجاهز بيفتح من غير نت.</div></div>';

  html += '<div style="margin-top:18px"><button class="btn ghost wide" data-act="reset">امسح كل البيانات وابدأ من جديد</button></div>';
  return html;
}

/* ---------------- مساعدات صغيرة ---------------- */
function clock(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  return pad(Math.floor(total / 60)) + ':' + pad(total % 60);
}

function fmtMins(m) {
  m = Math.round(Number(m) || 0);
  if (m < 60) return m + ' دقيقة';
  const h = Math.floor(m / 60), r = m % 60;
  return h + ' س ' + (r ? r + ' د' : '');
}

let toastTimer = null;
function toast(msg) {
  const t = el('toast');
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------------- الأحداث ---------------- */
function bind() {
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;

    if (act === 'year') {
      state.year = Number(btn.dataset.year);
      ui.step = 'system';
      save(); render(); return;
    }
    if (act === 'system') {
      state.system = btn.dataset.system;
      const tracks = CURRICULUM[state.year][state.system];
      const keys = Object.keys(tracks);
      if (keys.length === 1) { state.track = keys[0]; ui.step = 'confirm'; prepSubjects(true); }
      else ui.step = 'track';
      save(); render(); return;
    }
    if (act === 'track') {
      state.track = btn.dataset.track;
      prepSubjects(true);
      ui.step = 'confirm';
      save(); render(); return;
    }
    if (act === 'back') {
      ui.step = ui.step === 'system' ? 'year' : (ui.step === 'track' ? 'system' : 'track');
      save(); render(); return;
    }
    if (act === 'finish') {
      state.ready = true;
      replan(true);
      ui.view = 'today';
      save(); render();
      toast('تمام. خطة النهاردة جاهزة');
      return;
    }

    if (act === 'goto') { ui.view = btn.dataset.view; render(); return; }
    if (act === 'exam') { ui.examSubject = btn.dataset.subject; ui.view = 'exam'; render(); return; }
    if (act === 'planmore') { ui.planAll = !ui.planAll; render(); return; }
    if (act === 'replan') { replan(false); render(); return; }

    if (act === 'toggle') {
      state.done[btn.dataset.key] = !state.done[btn.dataset.key];
      save(); render(); return;
    }
    if (act === 'start') {
      ui.timerSubject = btn.dataset.subject;
      ui.view = 'timer';
      if (!state.timer) tStart('work', ui.timerSubject); else render();
      return;
    }
    if (act === 'start-first') {
      const tk = todayKey();
      const day = state.plan.find((d) => d.date === tk);
      if (!day) return;
      const i = day.items.findIndex((it, idx) => !state.done[sessionKey(tk, it, idx)]);
      if (i < 0) return;
      ui.timerSubject = day.items[i].subjectId;
      ui.view = 'timer';
      if (!state.timer) tStart('work', ui.timerSubject); else render();
      return;
    }
    if (act === 'sub-del') {
      state.subjects = state.subjects.filter((s) => s.id !== btn.dataset.id);
      replan(true); render(); return;
    }
    if (act === 'sub-add') {
      state.subjects.push({ id: uid(), name: 'مادة جديدة', marks: 60, exam: '' });
      replan(true); render(); return;
    }
    if (act === 'sub-restore') {
      prepSubjects(true); replan(true); save(); render(); return;
    }
    if (act === 'wlen') {
      state.settings.work = Number(btn.dataset.n);
      if (state.timer) state.timer = null;
      save(); render(); return;
    }
    if (act === 'tstart') { const sel = el('tsubject'); tStart('work', sel ? sel.value : ui.timerSubject); return; }
    if (act === 'tpause') { tPause(); return; }
    if (act === 'tresume') { tResume(); return; }
    if (act === 'tstop') { tStop(); return; }
    if (act === 'quiz') { toast('الأسئلة بتتجهز للمادة دي'); return; }
    if (act === 'reset') {
      if (confirm('هتمسح كل البيانات وتبدأ من جديد؟')) {
        localStorage.removeItem(KEY);
        state = defaultState();
        ui = { view: 'today', step: 'year', planAll: false, timerSubject: null, examSubject: null, rescheduled: false };
        render();
      }
      return;
    }
  });

  document.addEventListener('input', (ev) => {
    const t = ev.target;
    const act = t.dataset && t.dataset.act;
    if (!act) return;
    if (act === 'sub-name') {
      const s = state.subjects.find((x) => x.id === t.dataset.id);
      if (s) { s.name = t.value; save(); }
      return;
    }
    if (act === 'sub-marks') {
      const s = state.subjects.find((x) => x.id === t.dataset.id);
      if (s) { s.marks = Number(t.value) || 60; save(); }
      return;
    }
    if (act === 'sub-exam') {
      const s = state.subjects.find((x) => x.id === t.dataset.id);
      if (s) { s.exam = t.value; save(); replan(true); }
      return;
    }
    if (act === 'ai-url') { state.settings.aiUrl = t.value.trim(); save(); return; }
    if (t.id === 'daily') {
      state.settings.daily = Number(t.value);
      const lab = el('daily-val');
      if (lab) lab.textContent = fmtMins(t.value);
      save();
    }
  });

  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.id === 'tsubject') { ui.timerSubject = t.value; return; }
    if (t.dataset && t.dataset.act === 'sub-exam') { replan(false); render(); }
    if (t.id === 'daily') { replan(false); render(); }
  });

  document.querySelectorAll('.tab').forEach((b) => {
    b.addEventListener('click', () => { ui.view = b.dataset.view; render(); });
  });

  window.addEventListener('online', () => { el('offline-bar').hidden = true; });
  window.addEventListener('offline', () => { el('offline-bar').hidden = false; });
}

function prepSubjects(rebuild) {
  /* لو الطالب غيّر الشعبة، قايمة المواد لازم تتبني من المنهج من جديد،
     وإلا هيفضل شايف مواد شعبة تانية. بنحافظ على نفس السجل لو المادة موجودة في الشعبة الجديدة. */
  const t = CURRICULUM[state.year][state.system][state.track];
  const existing = new Map(state.subjects.map((s) => [s.name, s]));
  if (state.subjects.length && !rebuild) return;
  state.subjects = t.subjects.map((s) => {
    const old = existing.get(s[0]);
    return old ? { id: old.id, name: s[0], marks: s[1], exam: old.exam || '' }
               : { id: uid(), name: s[0], marks: s[1], exam: '' };
  });
}

/* ---------------- التشغيل ---------------- */
function boot() {
  state = load();
  const today = todayKey();

  if (setupDone()) {
    if (!state.plan.length || state.planDay !== today) {
      const yesterday = keyOf(addDays(new Date(), -1));
      const yPlan = state.plan.find((d) => d.date === yesterday);
      const yTarget = yPlan ? yPlan.items.reduce((a, i) => a + i.minutes, 0) : 0;
      const yDone = dayMinutes(yesterday);
      state.plan = buildPlan();
      state.planDay = today;
      save();
      if (yTarget && yDone < yTarget * 0.6) ui.rescheduled = true;
    }
    ui.timerSubject = state.subjects[0] && state.subjects[0].id;
  } else if (state.year) {
    ui.step = state.system ? (state.track ? 'confirm' : 'track') : 'system';
  }

  bind();
  render();
  startTick();

  if (ui.rescheduled) setTimeout(() => toast('فاتك يوم امبارح — رتّبنا الباقي'), 700);
  if (!navigator.onLine) el('offline-bar').hidden = false;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}

boot();
