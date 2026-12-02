// All page text lives here. Edit this file to update the portfolio.
// Source: Hashem's Management, Development, Software Developer and Product Manager CVs (2025 to 2026).
// `place` links a row to a point on the map (see places in Scene.jsx).

export const links = {
  email: 'hbuzer.work@gmail.com',
  github: 'https://github.com/Hashem-Buzer',
  linkedin: 'https://www.linkedin.com/in/hashem-buzer',
  // wa.me needs digits only, with country code, no + or spaces
  whatsapp: '218926328512',
  whatsappShown: '+218 92 632 8512',
}

export const content = {
  en: {
    dir: 'ltr',
    switchTo: 'العربية',
    status: 'Available for work',
    location: 'Benghazi 32.12°N 20.07°E',
    localTime: 'Local time',
    themeLabel: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    workCols: ['No.', 'Project', 'Role', 'Place'],
    expCols: ['When', 'Role', 'Where'],
    ui: { codes: { yr: 'YR', rl: 'RL', org: 'ORG', loc: 'LOC', st: 'ST' }, list: 'List', spec: 'Spec', viewLabel: 'Row view', timeline: 'Timeline', today: 'Now', sunrise: 'Sunrise', sunset: 'Sunset', kmFrom: 'km from Benghazi', base: 'Base', coords: 'Coordinates', distance: 'Distance', years: 'Years', open: 'Open', copyCode: 'Copy', copiedAt: 'Copied', version: 'v2.0', updated: 'Updated', nav: 'Sections', navWork: 'Work', navExp: 'Experience', navContact: 'Contact', backTop: 'Back to top', emailMe: 'Email me', fig: 'Mediterranean' },
    remote: 'Remote',
    kicker: 'Product Manager & Software Engineer, Benghazi',
    name: 'Hashem Buzer',
    intro: 'I manage digital products from the first requirement to release, and I write the code when that is the quickest way to get there.',
    intro2: 'Since 2020 I have worked with teams in Italy, Malta, Egypt, Tunisia and Turkey, mostly from home in Benghazi.',
    mapNote: 'Where the work happened. Point at a place, or at a project below.',
    places: { benghazi: 'Benghazi', tripoli: 'Tripoli', malta: 'Malta', italy: 'Italy', tunisia: 'Tunisia', egypt: 'Egypt', turkey: 'Turkey' },
    notes: {
      benghazi: 'Home. LTF office, GDG Benghazi, NTD 2026',
      tripoli: 'DevFest Libya and Techzaar',
      malta: 'Avant, Ventura dashboard, 2022',
      italy: 'NeoCad, full-stack and AI, 2025',
      tunisia: 'RBK, teaching full-stack, 2020',
      egypt: 'Naseem Digital Solutions, 2021 to 2022',
      turkey: 'Benofam, trade with Libya',
    },

    nowTitle: 'Now',
    now: [
      "Running the Libyan Technology Foundation's first regional office, in Benghazi.",
      'Taking on freelance product work: requirements, budgets and remote teams.',
      'Learning to build with AI in Tamakkan, Cohort 1, by Tanmia 360. This site is part of that.',
    ],

    workTitle: 'Selected work',
    workFilter: { label: 'Filter projects by type', all: 'All', product: 'Product', engineering: 'Engineering', community: 'Events & community', shown: 'Projects shown:', empty: 'No projects of this type yet.' },

    expTitle: 'Experience',
    exp: [
      {
        id: 'ltf', w: '2026 to now', r: 'Benghazi Office Manager', o: 'Libyan Technology Foundation', place: 'benghazi',
        stack: [],
        points: [
          "Leads LTF's first official regional office, covering operations, admin and programmes in eastern Libya.",
          "Aligns the office's work with the main administration in Tripoli.",
          'Builds partnerships with universities, private companies and civil society organisations.',
          'Plans technology forums, awareness programmes and capacity-building work, including NTD Benghazi 2026.',
        ],
      },
      {
        id: 'freelance', w: '2022 to now', r: 'IT Product Manager', o: 'Freelance',
        stack: ['Jira', 'Scrum', 'Requirements', 'Budgeting'],
        points: [
          "Client's point of contact for web products, from needs and workflows to written specifications.",
          'Prioritises the backlog and delivers with remote engineering teams through release.',
          'Projects include OOTC and the Benofam B2B marketplace.',
        ],
      },
      {
        id: 'senwan', w: '2026', r: 'System Administrator & IT Support', o: 'Senwan Holding Company',
        stack: ['Bitrix24', 'CRM', 'Automation'],
        points: [
          'Designed Bitrix24 CRM workflows and sales pipelines for the sales and operations teams.',
          'Built automation rules and business processes.',
          'Managed system roles, permissions and data governance controls.',
        ],
      },
      {
        id: 'neocad', w: '2025', r: 'Software Developer', o: 'NeoCad, Italy (remote)', place: 'italy',
        stack: ['NestJS', 'Angular', 'AI APIs'],
        points: [
          'Built full-stack features with a NestJS backend and CRUD operations.',
          'Refactored backend and frontend code for scalability and maintainability.',
          'Integrated external AI APIs.',
        ],
      },
      {
        id: 'gdg', w: '2022 to 2025', r: 'Founder & Community Lead', o: 'Google Developer Groups Benghazi', place: 'benghazi',
        stack: [],
        points: [
          'Founded GDG Benghazi with official approval from Google.',
          'Planned programmes to teach programming and emerging tech to the local community.',
          'Led DevFest Libya (600+ attendees) and Techzaar (350+ attendees) in Benghazi and Tripoli.',
          'Worked with regional and global GDG chapters on resources and outreach.',
        ],
      },
      {
        id: 'avant', w: '2022', r: 'Frontend Developer', o: 'Avant, Malta (remote)', place: 'malta',
        stack: ['React', 'JavaScript'],
        points: [
          'Built and maintained the Ventura admin dashboard with full CRUD support.',
          'Fixed and improved sidebar permissions and pagination.',
        ],
      },
      {
        id: 'naseem', w: '2021 to 2022', r: 'Software Engineer', o: 'Naseem Digital Solutions, Egypt (remote)', place: 'egypt',
        stack: [],
        points: [
          'Gathered and documented project requirements.',
          'Managed project budgets and oversaw the development process.',
          'Delivered software built to client specifications.',
        ],
      },
      {
        id: 'mena', w: '2021 to 2022', r: 'Frontend Developer', o: 'MENA Technology Solutions',
        stack: ['Angular', 'HTML', 'CSS'],
        points: [
          "Developed responsive UI components for the Babak System and Al-Ahly Club's platforms.",
          'Optimised frontend code for performance and accessibility.',
        ],
      },
      {
        id: 'rbk', w: '2020', r: 'Software Engineering Instructor', o: 'RebootKamp (RBK), Tunisia', place: 'tunisia',
        stack: ['JavaScript', 'Full-stack', 'Scrum'],
        points: [
          'Trained junior developers in full-stack web development through real-world projects.',
          'Prepared coding challenges and mentored students, following Scrum.',
        ],
      },
    ],

    bgTitle: 'Background',
    bg: [
      { h: 'Education', items: ["Bachelor's in Software Engineering, Libyan International University, 2025", 'Computer Science coursework, University of Benghazi'] },
      { h: 'Recognition', items: ['HackToAct MENA Hackathon, winning team', 'Hult Prize Campus Director, 2022 to 2023', 'Foundations of Project Management, Google', 'Training of Trainers, IREX'] },
      { h: 'Tools', items: ['React, Angular, TypeScript, Node.js, NestJS', 'PostgreSQL, Firebase, Three.js', 'Claude Code, Jira, Bitrix24, Scrum'] },
      { h: 'Languages', items: ['Arabic, native', 'English, advanced'] },
    ],

    contactTitle: 'Contact',
    contactText: 'Email or WhatsApp, whichever is easier for you.',
    emailLabel: 'Email',
    cvTitle: 'Hiring? Get a one-page résumé for the role',
    waHello: 'Hi Hashem, I saw your portfolio and would like to talk about ',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Copy failed, select the address instead',
    footer: 'Built with React and Three.js. Map data from Natural Earth.',
  },

  ar: {
    dir: 'rtl',
    switchTo: 'English',
    status: 'متاح للعمل',
    location: 'بنغازي 32.12° شمالًا 20.07° شرقًا',
    localTime: 'التوقيت المحلي',
    themeLabel: 'المظهر',
    themeLight: 'فاتح',
    themeDark: 'داكن',
    workCols: ['رقم', 'المشروع', 'الدور', 'المكان'],
    expCols: ['متى', 'الدور', 'أين'],
    ui: { codes: { yr: 'السنة', rl: 'الدور', org: 'الجهة', loc: 'المكان', st: 'الأدوات' }, list: 'قائمة', spec: 'تفاصيل', viewLabel: 'طريقة العرض', timeline: 'الخط الزمني', today: 'الآن', sunrise: 'الشروق', sunset: 'الغروب', kmFrom: 'كم من بنغازي', base: 'المقر', coords: 'الإحداثيات', distance: 'المسافة', years: 'السنوات', open: 'فتح', copyCode: 'نسخ', copiedAt: 'نُسخ', version: 'v2.0', updated: 'آخر تحديث', nav: 'الأقسام', navWork: 'الأعمال', navExp: 'الخبرة', navContact: 'تواصل', backTop: 'إلى الأعلى', emailMe: 'راسلني', fig: 'البحر المتوسط' },
    remote: 'عن بُعد',
    kicker: 'مدير منتجات ومهندس برمجيات، بنغازي',
    name: 'هاشم بوزر',
    intro: 'أدير المنتجات الرقمية من أول متطلب حتى الإطلاق، وأكتب الشيفرة بنفسي عندما تكون أسرع طريق إلى الهدف.',
    intro2: 'منذ 2020 عملت مع فرق في إيطاليا ومالطا ومصر وتونس وتركيا، وأغلب ذلك من مدينتي بنغازي.',
    mapNote: 'أين تمّ العمل. مرّر المؤشر على أي مكان، أو على مشروع في الأسفل.',
    places: { benghazi: 'بنغازي', tripoli: 'طرابلس', malta: 'مالطا', italy: 'إيطاليا', tunisia: 'تونس', egypt: 'مصر', turkey: 'تركيا' },
    notes: {
      benghazi: 'مدينتي. مكتب المؤسسة، GDG بنغازي، اليوم الوطني للتقنية 2026',
      tripoli: 'DevFest Libya و Techzaar',
      malta: 'Avant، لوحة تحكم Ventura، 2022',
      italy: 'NeoCad، تطوير شامل وذكاء اصطناعي، 2025',
      tunisia: 'RBK، تدريس التطوير الشامل، 2020',
      egypt: 'Naseem Digital Solutions، من 2021 إلى 2022',
      turkey: 'Benofam، التجارة مع ليبيا',
    },

    nowTitle: 'الآن',
    now: [
      'أدير أول مكتب إقليمي للمؤسسة الليبية للتقنية، في بنغازي.',
      'أعمل بشكل حر على إدارة المنتجات: المتطلبات والميزانيات والفرق عن بُعد.',
      'أتعلّم البناء بالذكاء الاصطناعي في برنامج تمكّن، الدفعة الأولى، من تنمية 360. وهذا الموقع جزء من ذلك.',
    ],

    workTitle: 'أعمال مختارة',
    workFilter: { label: 'تصفية المشاريع حسب النوع', all: 'الكل', product: 'إدارة المنتج', engineering: 'هندسة البرمجيات', community: 'فعاليات ومجتمع', shown: 'عدد المشاريع المعروضة:', empty: 'لا توجد مشاريع من هذا النوع بعد.' },

    expTitle: 'الخبرات',
    exp: [
      {
        id: 'ltf', w: '2026 إلى الآن', r: 'مدير مكتب بنغازي', o: 'المؤسسة الليبية للتقنية', place: 'benghazi',
        stack: [],
        points: [
          'إدارة أول مكتب إقليمي رسمي للمؤسسة، بما يشمل العمليات والإدارة والبرامج في شرق ليبيا.',
          'مواءمة عمل المكتب مع الإدارة الرئيسية في طرابلس.',
          'بناء شراكات مع الجامعات والشركات الخاصة ومنظمات المجتمع المدني.',
          'تخطيط ملتقيات تقنية وبرامج توعية وبناء قدرات، منها اليوم الوطني للتقنية في بنغازي 2026.',
        ],
      },
      {
        id: 'freelance', w: '2022 إلى الآن', r: 'مدير منتجات تقنية', o: 'عمل حر',
        stack: ['Jira', 'Scrum', 'المتطلبات', 'الميزانية'],
        points: [
          'نقطة التواصل مع العميل في منتجات الويب، من فهم احتياجاته إلى كتابة المواصفات.',
          'ترتيب أولويات قائمة المهام والتسليم مع فرق هندسية عن بُعد حتى الإطلاق.',
          'من المشاريع: OOTC ومنصة Benofam للتجارة بين الشركات.',
        ],
      },
      {
        id: 'senwan', w: '2026', r: 'مدير أنظمة ودعم تقني', o: 'شركة صنوان القابضة',
        stack: ['Bitrix24', 'CRM', 'الأتمتة'],
        points: [
          'تصميم مسارات عمل ومسارات مبيعات على Bitrix24 لفريقي المبيعات والعمليات.',
          'بناء قواعد أتمتة وإجراءات عمل.',
          'إدارة أدوار النظام وصلاحياته وضوابط حوكمة البيانات.',
        ],
      },
      {
        id: 'neocad', w: '2025', r: 'مطوّر برمجيات', o: 'NeoCad، إيطاليا (عن بُعد)', place: 'italy',
        stack: ['NestJS', 'Angular', 'AI APIs'],
        points: [
          'بناء ميزات متكاملة على خادم NestJS مع عمليات CRUD.',
          'إعادة هيكلة شيفرة الخادم والواجهة لتسهيل التوسّع والصيانة.',
          'ربط واجهات ذكاء اصطناعي خارجية.',
        ],
      },
      {
        id: 'gdg', w: '2022 إلى 2025', r: 'مؤسس وقائد المجتمع', o: 'Google Developer Groups بنغازي', place: 'benghazi',
        stack: [],
        points: [
          'تأسيس GDG بنغازي بموافقة رسمية من Google.',
          'وضع برامج لتعليم البرمجة والتقنيات الناشئة للمجتمع المحلي.',
          'قيادة DevFest Libya (أكثر من 600 مشارك) و Techzaar (أكثر من 350) في بنغازي وطرابلس.',
          'التعاون مع مجموعات GDG إقليمية وعالمية في تبادل الموارد والتواصل.',
        ],
      },
      {
        id: 'avant', w: '2022', r: 'مطوّر واجهات', o: 'Avant، مالطا (عن بُعد)', place: 'malta',
        stack: ['React', 'JavaScript'],
        points: [
          'بناء لوحة تحكم Ventura وصيانتها مع دعم كامل لعمليات CRUD.',
          'إصلاح صلاحيات القائمة الجانبية وتقسيم الصفحات وتحسينها.',
        ],
      },
      {
        id: 'naseem', w: '2021 إلى 2022', r: 'مهندس برمجيات', o: 'Naseem Digital Solutions، مصر (عن بُعد)', place: 'egypt',
        stack: [],
        points: [
          'جمع متطلبات المشاريع وتوثيقها.',
          'إدارة ميزانيات المشاريع والإشراف على عملية التطوير.',
          'تسليم برمجيات مبنية وفق مواصفات العملاء.',
        ],
      },
      {
        id: 'mena', w: '2021 إلى 2022', r: 'مطوّر واجهات', o: 'MENA Technology Solutions',
        stack: ['Angular', 'HTML', 'CSS'],
        points: [
          'تطوير مكوّنات واجهة متجاوبة لمنصتي Babak System والنادي الأهلي.',
          'تحسين شيفرة الواجهة من حيث الأداء وسهولة الوصول.',
        ],
      },
      {
        id: 'rbk', w: '2020', r: 'مدرّب هندسة برمجيات', o: 'RebootKamp (RBK)، تونس', place: 'tunisia',
        stack: ['JavaScript', 'تطوير شامل', 'Scrum'],
        points: [
          'تدريب مطورين مبتدئين على تطوير الويب الشامل من خلال مشاريع واقعية.',
          'إعداد تحديات برمجية وإرشاد المتدربين وفق منهجية Scrum.',
        ],
      },
    ],

    bgTitle: 'الخلفية',
    bg: [
      { h: 'التعليم', items: ['بكالوريوس هندسة البرمجيات، الجامعة الليبية الدولية، 2025', 'دراسة علوم الحاسوب، جامعة بنغازي'] },
      { h: 'الإنجازات', items: ['هاكاثون HackToAct على مستوى المنطقة، الفريق الفائز', 'مدير برنامج Hult Prize في الحرم الجامعي، 2022 إلى 2023', 'أساسيات إدارة المشاريع، Google', 'تدريب المدربين، IREX'] },
      { h: 'الأدوات', items: ['React و Angular و TypeScript و Node.js و NestJS', 'PostgreSQL و Firebase و Three.js', 'Claude Code و Jira و Bitrix24 و Scrum'] },
      { h: 'اللغات', items: ['العربية، اللغة الأم', 'الإنجليزية، مستوى متقدم'] },
    ],

    contactTitle: 'تواصل',
    contactText: 'راسلني على البريد أو واتساب، الأسهل لك.',
    emailLabel: 'البريد',
    cvTitle: 'توظّف؟ خذ سيرة ذاتية من صفحة واحدة حسب الوظيفة',
    waHello: 'مرحبًا هاشم، اطلعت على موقعك وأود الحديث عن ',
    copy: 'نسخ',
    copied: 'تم النسخ',
    copyFailed: 'تعذّر النسخ، حدّد العنوان بدلًا من ذلك',
    footer: 'صُمّم بتقنية React و Three.js. بيانات الخريطة من Natural Earth.',
  },
}
