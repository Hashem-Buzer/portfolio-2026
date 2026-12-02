// Every project on the site, in both languages. Adding a project is one edit here:
// the Work list, its filter and the map pins all read this file.
// The types below are the contract; `astro check` fails the build if an entry breaks them.

export type Lang = 'en' | 'ar'

/** Which filter tab the project shows under. */
export type ProjectKind = 'product' | 'engineering' | 'community'

/** A point on the hero map (see places in Scene.jsx); null for remote work. */
export type Place = 'benghazi' | 'tripoli' | 'malta' | 'italy' | 'tunisia' | 'egypt' | 'turkey'

export interface Project {
  kind: ProjectKind
  title: string
  /** Short line under the title, e.g. "Full-stack, 2025". */
  meta: string
  /** Free text: "2025", "2021 to 2022", or empty when it is ongoing. */
  year: string
  place: Place | null
  /** One or two sentences: what it is and what I did. */
  desc: string
  stack: string[]
  points: string[]
}

export const projects: Record<Lang, Project[]> = {
  en: [
    {
      kind: 'product',
      title: 'Benofam',
      meta: 'Product',
      year: '',
      place: 'turkey',
      desc: 'A B2B marketplace for trade between Libya and Turkey. I managed the product and helped build it.',
      stack: [
        'Requirements',
        'User stories',
        'Backlog',
        'Jira',
      ],
      points: [
        'Managed a B2B marketplace platform supporting trade between Libya and Turkey.',
        'Turned business needs into requirements and user stories, and owned the backlog and priorities.',
        'Worked with the developers through testing and release, and contributed to the build.',
      ],
    },
    {
      kind: 'engineering',
      title: 'NeoCad',
      meta: 'Full-stack, 2025',
      year: '2025',
      place: 'italy',
      desc: 'Full-stack features in NestJS and Angular for an Italian company, with external AI APIs wired into the product.',
      stack: [
        'NestJS',
        'Angular',
        'TypeScript',
        'REST APIs',
        'AI APIs',
      ],
      points: [
        'Developed full-stack features on a NestJS backend with CRUD operations.',
        'Refactored backend and frontend code structure for scalability and maintainability.',
        'Integrated external AI APIs into the product.',
        'Remote role, January to March 2025.',
      ],
    },
    {
      kind: 'engineering',
      title: 'Ventura',
      meta: 'Frontend, 2022',
      year: '2022',
      place: 'malta',
      desc: 'The admin dashboard for Avant: full CRUD, permissions and pagination, in React.',
      stack: [
        'React',
        'JavaScript',
        'CRUD',
        'Dashboards',
      ],
      points: [
        'Built and maintained the admin dashboard of the Ventura project with full CRUD support.',
        'Debugged and improved frontend performance, including sidebar permissions and pagination.',
        'Remote contract for Avant, Malta, April to August 2022.',
      ],
    },
    {
      kind: 'product',
      title: 'OOTC',
      meta: 'Product',
      year: '',
      place: null,
      desc: 'Set the requirements and the budget, then ran a remote development team through delivery.',
      stack: [
        'Requirements',
        'Budgeting',
        'Remote teams',
        'Scrum',
      ],
      points: [
        'Defined the product requirements and specifications.',
        'Set the project budget.',
        'Coordinated a remote development team and the stakeholder through delivery.',
      ],
    },
    {
      kind: 'community',
      title: 'DevFest Libya & Techzaar',
      meta: 'GDG Benghazi',
      year: '',
      place: 'tripoli',
      desc: '600+ and 350+ attendees, bringing developers, robotics teams and tech companies together.',
      stack: [
        'Event management',
        'Sponsorships',
        'Volunteers',
      ],
      points: [
        'Led DevFest Libya (600+ attendees) and Techzaar (350+ attendees).',
        'Secured sponsorships and coordinated partners, logistics and volunteers across Benghazi and Tripoli.',
        'Brought together developers, robotics teams and tech companies.',
      ],
    },
    {
      kind: 'community',
      title: 'National Technology Day 2026',
      meta: 'Events, 2026',
      year: '2026',
      place: 'benghazi',
      desc: 'Planned and ran the Benghazi edition for the Libyan Technology Foundation.',
      stack: [
        'Event planning',
        'Partnerships',
      ],
      points: [
        "Planned and delivered NTD Benghazi 2026 as part of LTF's Benghazi office programme.",
        'Worked with academic institutions, private companies and civil society organisations.',
        'Coordinated with the main LTF administration in Tripoli.',
      ],
    },
    {
      kind: 'engineering',
      title: 'Babak System & Al-Ahly Club',
      meta: 'Frontend, 2021 to 2022',
      year: '2021 to 2022',
      place: null,
      desc: "Responsive interface components in Angular for the Babak System and Al-Ahly Club's platforms.",
      stack: [
        'Angular',
        'TypeScript',
        'HTML',
        'CSS',
      ],
      points: [
        "Developed responsive UI components for the Babak System and Al-Ahly Club's platforms.",
        'Optimised frontend code for performance and accessibility.',
        'Part-time role at MENA Technology Solutions, Libya.',
      ],
    },
    {
      kind: 'community',
      title: 'GDSC University of Benghazi',
      meta: 'Community, 2021 to 2022',
      year: '2021 to 2022',
      place: 'benghazi',
      desc: 'A student-led tech education community, with workshops and hands-on coding sessions.',
      stack: [
        'Workshops',
        'Training',
        'Partnerships',
      ],
      points: [
        'Led the Google Developer Student Club at the University of Benghazi, 2021 to 2022.',
        'Organised workshops and hands-on coding sessions with 600+ student participants.',
        'Built partnerships with local businesses.',
      ],
    },
  ],
  ar: [
    {
      kind: 'product',
      title: 'Benofam',
      meta: 'إدارة منتج',
      year: '',
      place: 'turkey',
      desc: 'منصة تجارة بين الشركات للتبادل التجاري بين ليبيا وتركيا. أدرت المنتج وساهمت في بنائه.',
      stack: [
        'المتطلبات',
        'قصص المستخدم',
        'قائمة المهام',
        'Jira',
      ],
      points: [
        'إدارة منصة B2B تدعم التبادل التجاري بين ليبيا وتركيا.',
        'تحويل احتياجات العمل إلى متطلبات وقصص مستخدم، وإدارة قائمة المهام وأولوياتها.',
        'متابعة المطورين خلال الاختبار والإطلاق، والمساهمة في التطوير.',
      ],
    },
    {
      kind: 'engineering',
      title: 'NeoCad',
      meta: 'تطوير شامل، 2025',
      year: '2025',
      place: 'italy',
      desc: 'ميزات متكاملة بتقنيتي NestJS و Angular لشركة إيطالية، مع ربط واجهات ذكاء اصطناعي خارجية بالمنتج.',
      stack: [
        'NestJS',
        'Angular',
        'TypeScript',
        'REST APIs',
        'AI APIs',
      ],
      points: [
        'تطوير ميزات متكاملة على خادم NestJS مع عمليات CRUD.',
        'إعادة هيكلة شيفرة الخادم والواجهة لتسهيل التوسّع والصيانة.',
        'ربط واجهات ذكاء اصطناعي خارجية بالمنتج.',
        'عمل عن بُعد من يناير إلى مارس 2025.',
      ],
    },
    {
      kind: 'engineering',
      title: 'Ventura',
      meta: 'واجهات، 2022',
      year: '2022',
      place: 'malta',
      desc: 'لوحة التحكم لشركة Avant: عمليات CRUD كاملة وصلاحيات وتقسيم صفحات، بتقنية React.',
      stack: [
        'React',
        'JavaScript',
        'CRUD',
        'لوحات التحكم',
      ],
      points: [
        'بناء لوحة تحكم مشروع Ventura وصيانتها مع دعم كامل لعمليات CRUD.',
        'تتبّع الأخطاء وتحسين أداء الواجهة، ومنها صلاحيات القائمة الجانبية وتقسيم الصفحات.',
        'عقد عن بُعد مع شركة Avant في مالطا، من أبريل إلى أغسطس 2022.',
      ],
    },
    {
      kind: 'product',
      title: 'OOTC',
      meta: 'إدارة منتج',
      year: '',
      place: null,
      desc: 'حدّدت المتطلبات والميزانية، ثم قدت فريق تطوير عن بُعد حتى التسليم.',
      stack: [
        'المتطلبات',
        'الميزانية',
        'فرق عن بُعد',
        'Scrum',
      ],
      points: [
        'تحديد متطلبات المنتج ومواصفاته.',
        'وضع ميزانية المشروع.',
        'التنسيق بين فريق التطوير عن بُعد وصاحب المشروع حتى التسليم.',
      ],
    },
    {
      kind: 'community',
      title: 'DevFest Libya و Techzaar',
      meta: 'GDG بنغازي',
      year: '',
      place: 'tripoli',
      desc: 'أكثر من 600 و350 مشاركًا، جمعت المطورين وفرق الروبوتات وشركات التقنية.',
      stack: [
        'إدارة الفعاليات',
        'الرعاية',
        'المتطوعون',
      ],
      points: [
        'قيادة DevFest Libya (أكثر من 600 مشارك) و Techzaar (أكثر من 350 مشاركًا).',
        'تأمين الرعاة والتنسيق مع الشركاء والمتطوعين وترتيب الجوانب اللوجستية في بنغازي وطرابلس.',
        'جمع المطورين وفرق الروبوتات وشركات التقنية في مكان واحد.',
      ],
    },
    {
      kind: 'community',
      title: 'اليوم الوطني للتقنية 2026',
      meta: 'فعاليات، 2026',
      year: '2026',
      place: 'benghazi',
      desc: 'خطّطت لنسخة بنغازي ونفّذتها لصالح المؤسسة الليبية للتقنية.',
      stack: [
        'تخطيط الفعاليات',
        'الشراكات',
      ],
      points: [
        'التخطيط لنسخة بنغازي 2026 وتنفيذها ضمن برامج مكتب المؤسسة في بنغازي.',
        'العمل مع مؤسسات أكاديمية وشركات خاصة ومنظمات مجتمع مدني.',
        'التنسيق مع الإدارة الرئيسية للمؤسسة في طرابلس.',
      ],
    },
    {
      kind: 'engineering',
      title: 'Babak System والنادي الأهلي',
      meta: 'واجهات، من 2021 إلى 2022',
      year: 'من 2021 إلى 2022',
      place: null,
      desc: 'مكوّنات واجهة متجاوبة بتقنية Angular لمنصتي Babak System والنادي الأهلي.',
      stack: [
        'Angular',
        'TypeScript',
        'HTML',
        'CSS',
      ],
      points: [
        'تطوير مكوّنات واجهة متجاوبة لمنصتي Babak System والنادي الأهلي.',
        'تحسين شيفرة الواجهة من حيث الأداء وسهولة الوصول.',
        'عمل بدوام جزئي في MENA Technology Solutions، ليبيا.',
      ],
    },
    {
      kind: 'community',
      title: 'GDSC جامعة بنغازي',
      meta: 'مجتمع، من 2021 إلى 2022',
      year: 'من 2021 إلى 2022',
      place: 'benghazi',
      desc: 'مجتمع طلابي لتعليم التقنية، يقدّم ورش عمل وجلسات برمجة تطبيقية.',
      stack: [
        'ورش العمل',
        'التدريب',
        'الشراكات',
      ],
      points: [
        'قيادة نادي Google Developer Student Club في جامعة بنغازي، من 2021 إلى 2022.',
        'تنظيم ورش عمل وجلسات برمجة تطبيقية شارك فيها أكثر من 600 طالب.',
        'بناء شراكات مع شركات محلية.',
      ],
    },
  ],
}
