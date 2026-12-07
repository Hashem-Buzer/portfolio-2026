// The résumé-by-need roles. Each role picks and orders what already lives in content.js and
// projects.ts, so a fact is written once and every résumé stays in step with the site.
// Adding a role is one entry here: the Contact picker and the /resume/<slug> pages read this list.
// Summaries and skills must trace to content.js (exp, bg, now) or projects.ts; roles.test.ts checks the links.

import type { Lang } from './projects'

type Text = Record<Lang, string>

export interface Role {
  /** URL part: /resume/<slug> and /ar/resume/<slug>. */
  slug: string
  /** The job title the résumé is written for. */
  title: Text
  /** Two sentences at the top of the page: who I am for this role. */
  summary: Text
  /** Experience ids from content.js `exp`, in order, four at most so the page fits one A4 sheet. The rest go under "Also" as one line each. */
  exp: string[]
  /** English project titles from projects.ts, in order. */
  projects: string[]
  skills: Record<Lang, string[]>
  /** Indexes into the Recognition list in content.js `bg`. */
  recognition: number[]
}

export const roles: Role[] = [
  {
    slug: 'product-manager',
    title: { en: 'Product Manager', ar: 'مدير منتجات' },
    summary: {
      en: 'Product manager with a software engineering degree, managing web products as a freelancer since 2022. I turn client needs into specifications and a prioritised backlog, deliver with remote engineering teams. I now also build with AI-assisted development when that is the quickest way to test an idea.',
      ar: 'مدير منتجات بخلفية في هندسة البرمجيات، أدير منتجات ويب بشكل حر منذ 2022. أحوّل احتياجات العميل إلى مواصفات وقائمة مهام مرتّبة الأولويات، وأسلّم مع فرق هندسية عن بُعد. وأبني الآن أيضًا بالتطوير بمساعدة الذكاء الاصطناعي حين يكون ذلك أسرع طريق لاختبار فكرة.',
    },
    exp: ['freelance', 'naseem', 'neocad', 'ltf'],
    projects: ['Benofam', 'OOTC'],
    skills: {
      en: [
        'Requirements & specifications',
        'User stories & backlog',
        'Prioritisation',
        'Scrum',
        'Jira',
        'Budgeting',
        'Remote team delivery',
        'AI-assisted development (Claude Code)',
      ],
      ar: [
        'المتطلبات والمواصفات',
        'قصص المستخدم وقائمة المهام',
        'ترتيب الأولويات',
        'Scrum',
        'Jira',
        'الميزانيات',
        'التسليم مع فرق عن بُعد',
        'التطوير بمساعدة الذكاء الاصطناعي (Claude Code)',
      ],
    },
    recognition: [2, 0, 1],
  },
  {
    slug: 'full-stack-engineer',
    title: { en: 'Full-stack Software Engineer', ar: 'مهندس برمجيات (تطوير شامل)' },
    summary: {
      en: 'Full-stack engineer who has built NestJS and Node.js backends, Angular and React frontends, and external AI API integrations with remote teams in Italy and Malta since 2021, and taught full-stack web development at RBK. My new work is AI-assisted, built with Claude Code.',
      ar: 'مهندس برمجيات شامل بنيت خوادم NestJS و Node.js وواجهات Angular و React وربطت واجهات ذكاء اصطناعي خارجية، مع فرق عن بُعد في إيطاليا ومالطا منذ 2021، ودرّست تطوير الويب الشامل في RBK. أعمالي الجديدة أبنيها بمساعدة الذكاء الاصطناعي عبر Claude Code.',
    },
    exp: ['neocad', 'avant', 'mena', 'rbk'],
    projects: ['NeoCad', 'Ventura', 'Babak System & Al-Ahly Club'],
    skills: {
      en: [
        'AI-assisted development (Claude Code)',
        'TypeScript, JavaScript',
        'NestJS, Node.js',
        'Angular',
        'React',
        'REST & AI API integration',
        'PostgreSQL, Firebase',
        'Three.js',
      ],
      ar: [
        'التطوير بمساعدة الذكاء الاصطناعي (Claude Code)',
        'TypeScript و JavaScript',
        'NestJS و Node.js',
        'Angular',
        'React',
        'ربط REST وواجهات الذكاء الاصطناعي',
        'PostgreSQL و Firebase',
        'Three.js',
      ],
    },
    recognition: [0],
  },
  {
    slug: 'project-manager',
    title: { en: 'Project Manager', ar: 'مدير مشاريع' },
    summary: {
      en: 'Project manager with a software engineering degree and Google’s Foundations of Project Management certificate. Since 2021 I have gathered requirements, set budgets and overseen delivery on software projects, and planned large events with many partners.',
      ar: 'مدير مشاريع بخلفية في هندسة البرمجيات، وحاصل على شهادة أساسيات إدارة المشاريع من Google. منذ 2021 أجمع المتطلبات وأضع الميزانيات وأشرف على التسليم في مشاريع برمجية، وخطّطت فعاليات كبيرة مع شركاء كثيرين.',
    },
    exp: ['naseem', 'freelance', 'ltf', 'gdg'],
    projects: ['OOTC', 'DevFest Libya & Techzaar'],
    skills: {
      en: [
        'Requirements & scope',
        'Budgets',
        'Delivery oversight',
        'Stakeholder coordination',
        'Remote teams',
        'Scrum',
        'Jira',
        'Partners & sponsors',
      ],
      ar: [
        'المتطلبات والنطاق',
        'الميزانيات',
        'الإشراف على التسليم',
        'التنسيق مع أصحاب المصلحة',
        'الفرق عن بُعد',
        'Scrum',
        'Jira',
        'الشركاء والرعاة',
      ],
    },
    recognition: [2, 1, 0],
  },
  {
    slug: 'programme-operations-manager',
    title: { en: 'Programme & Operations Manager', ar: 'مدير برامج وعمليات' },
    summary: {
      en: 'I run the Libyan Technology Foundation’s first regional office in Benghazi: operations, admin, partnerships and a programme of forums, awareness and capacity-building work. I have also set up Bitrix24 CRM workflows and automation for a holding company, and founded and ran GDG Benghazi.',
      ar: 'أدير أول مكتب إقليمي للمؤسسة الليبية للتقنية في بنغازي: العمليات والإدارة والشراكات وبرنامج من الملتقيات والتوعية وبناء القدرات. وجهّزت أيضًا مسارات عمل وأتمتة على Bitrix24 لشركة قابضة، وأسّست GDG بنغازي وأدرته.',
    },
    exp: ['ltf', 'senwan', 'gdg', 'freelance'],
    projects: ['National Technology Day 2026', 'DevFest Libya & Techzaar'],
    skills: {
      en: [
        'Office operations & admin',
        'Programme planning',
        'Partnerships',
        'Coordination with head office',
        'Process automation',
        'Bitrix24 CRM',
        'Permissions & data governance',
        'Event delivery',
      ],
      ar: [
        'عمليات المكتب والإدارة',
        'تخطيط البرامج',
        'الشراكات',
        'التنسيق مع الإدارة الرئيسية',
        'أتمتة الإجراءات',
        'Bitrix24 CRM',
        'الصلاحيات وحوكمة البيانات',
        'تنفيذ الفعاليات',
      ],
    },
    recognition: [1, 2, 3],
  },
  {
    slug: 'community-events-manager',
    title: { en: 'Community & Events Manager', ar: 'مدير مجتمعات وفعاليات' },
    summary: {
      en: 'Founder of GDG Benghazi, where I led DevFest Libya (600+ attendees) and Techzaar (350+), and planner of National Technology Day Benghazi 2026 for the Libyan Technology Foundation. I handle sponsors, partners, logistics, volunteers and the programme.',
      ar: 'مؤسس GDG بنغازي، حيث قدت DevFest Libya (أكثر من 600 مشارك) و Techzaar (أكثر من 350)، ومخطط اليوم الوطني للتقنية في بنغازي 2026 للمؤسسة الليبية للتقنية. أتولى الرعاة والشركاء واللوجستيات والمتطوعين والبرنامج.',
    },
    exp: ['gdg', 'ltf', 'rbk'],
    projects: ['DevFest Libya & Techzaar', 'National Technology Day 2026', 'GDSC University of Benghazi'],
    skills: {
      en: [
        'Event planning & delivery',
        'Sponsorships',
        'Partnerships',
        'Volunteer coordination',
        'Logistics',
        'Programme design',
        'Workshops',
        'Community building',
      ],
      ar: [
        'تخطيط الفعاليات وتنفيذها',
        'الرعايات',
        'الشراكات',
        'تنسيق المتطوعين',
        'اللوجستيات',
        'تصميم البرامج',
        'ورش العمل',
        'بناء المجتمعات',
      ],
    },
    recognition: [1, 0, 3],
  },
  {
    slug: 'technical-trainer',
    title: { en: 'Technical Trainer', ar: 'مدرّب تقني' },
    summary: {
      en: 'Software engineer who trains developers. I taught full-stack web development to junior developers at RBK, organised workshops and coding sessions for 600+ students at GDSC, and completed IREX’s Training of Trainers.',
      ar: 'مهندس برمجيات يدرّب المطورين. درّبت مطورين مبتدئين على تطوير الويب الشامل في RBK، ونظّمت ورش عمل وجلسات برمجة لأكثر من 600 طالب في GDSC، وأتممت برنامج تدريب المدربين من IREX.',
    },
    exp: ['rbk', 'gdg', 'ltf', 'neocad'],
    projects: ['GDSC University of Benghazi', 'DevFest Libya & Techzaar'],
    skills: {
      en: [
        'Full-stack web training',
        'Coding challenges',
        'Mentoring',
        'Workshops',
        'Scrum',
        'AI-assisted development (Claude Code)',
        'Arabic & English delivery',
      ],
      ar: [
        'تدريب تطوير الويب الشامل',
        'التحديات البرمجية',
        'الإرشاد',
        'ورش العمل',
        'Scrum',
        'التطوير بمساعدة الذكاء الاصطناعي (Claude Code)',
        'التدريب بالعربية والإنجليزية',
      ],
    },
    recognition: [3, 0, 1],
  },
]
