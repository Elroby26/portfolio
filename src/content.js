export const content = {
  en: {
    dir: 'ltr',
    langLabel: 'عربي',
    name: 'Ahmed Elroby',
    kicker: 'Portfolio — 2026',
    nav: ['Start', 'Stack', 'Work', 'Now', 'Contact'],
    hero: {
      role: 'Full-stack developer, front-end focused.',
      line: 'I build interfaces in React and the PHP/Laravel behind them. Early in the road, and honest about it.',
      status: 'Open to a first junior role',
      loc: 'Damanhour, Egypt — Cairo, Alexandria, remote',
      scroll: 'Scroll'
    },
    stack: {
      fig: 'Fig. 01',
      title: 'The stack',
      lede: 'What I actually work with — everything here I have used to build something that runs.',
      layers: [
        { n: '01', name: 'Interface', note: 'Where most of my hours go.', items: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Bootstrap 5', 'Responsive UI'] },
        { n: '02', name: 'Server', note: 'The part that decides what is allowed.', items: ['PHP', 'Laravel', 'REST APIs', 'Auth & roles', 'CRUD'] },
        { n: '03', name: 'Data', note: 'Know the schema before the query.', items: ['MySQL', 'PostgreSQL', 'SQL'] },
        { n: '04', name: 'Tooling', note: 'Git for everything; AI as a second pair of eyes.', items: ['Git', 'GitHub', 'VS Code', 'AI assistants', 'WordPress · Next.js (basics)'] }
      ]
    },
    work: {
      fig: 'Fig. 02',
      title: 'The work',
      lede: 'Four things I have built. Status on each is the real one.',
      hint: 'Hover a shape',
      projects: [
        {
          id: 'muyassir',
          name: 'Muyassir',
          subtitle: 'Tax-incentive assistant for Egypt',
          year: '2026',
          status: 'Live',
          statusTone: 'live',
          desc: 'Answers questions about Egypt’s tax incentives in Arabic and English, and ties every answer to the law, the article and the date it applies. When it cannot answer from a published text, it says so and hands the question to a person instead of guessing.',
          stack: ['React', 'PWA', 'On-device model', 'Arabic'],
          note: 'Built for the AI in Public Finance hackathon — Ministry of Finance, ITIDA, MCIT.',
          links: [
            { label: 'Open the app', href: 'https://elroby26.github.io/muyassir/' },
            { label: 'Source', href: 'https://github.com/Elroby26/muyassir' }
          ]
        },
        {
          id: 'trailmark',
          name: 'Trailmark',
          subtitle: 'The decision trail for Jira',
          year: '2026',
          status: 'Codegeist entry',
          statusTone: 'entry',
          desc: 'A Forge app that rebuilds the decisions buried in a Jira issue’s comments, then shows which of them a later edit quietly made unsafe to rely on. No language model: the output is deterministic, so it can be argued with.',
          stack: ['Atlassian Forge', 'JavaScript', 'Jira REST'],
          note: 'Submitted to Atlassian Codegeist 2026.',
          links: [
            { label: 'Devpost entry', href: 'https://codegeist2026.devpost.com/submissions/1342957-trailmark' },
            { label: 'Source', href: 'https://github.com/Elroby26/trailmark-demo' }
          ]
        },
        {
          id: 'medlink',
          name: 'MedLink',
          subtitle: 'One patient record for Egypt',
          year: '2025–26',
          status: 'Prototype',
          statusTone: 'proto',
          desc: 'A platform to connect clinics, labs and pharmacies around a single patient record, with role-based access and consent. A prototype: not launched, and not holding real patient data.',
          stack: ['React', 'TypeScript', 'Laravel', 'PostgreSQL'],
          note: 'Repository is private — I can walk you through it.',
          links: []
        },
        {
          id: 'clinic',
          name: 'Clinic system',
          subtitle: 'Dental clinic management',
          year: '2026',
          status: 'Local build',
          statusTone: 'local',
          desc: 'Patient records, appointments and invoicing for a dental clinic, with roles for the front desk and the dentist. Runs on my own machine; the code is not published yet.',
          stack: ['Laravel', 'MySQL', 'Blade'],
          note: 'Not deployed.',
          links: []
        }
      ]
    },
    now: {
      fig: 'Fig. 03',
      title: 'Now',
      body: 'I am a front-end AI engineering intern at FlyRank AI, remote, and a 2025 Management Information Systems graduate from Abou Kir Higher Institutes in Alexandria. There are no professional years behind me yet — what I have is shipped code, two hackathon builds and a lot of hours in the editor. I am looking for a first full-time junior role where the work itself does the teaching.',
      facts: [
        ['Based in', 'Damanhour, Egypt'],
        ['Open to', 'Cairo, Alexandria, remote'],
        ['Languages', 'Arabic (native), English (intermediate)'],
        ['Available', 'Immediately']
      ]
    },
    contact: {
      fig: 'Fig. 04',
      title: 'Say hello',
      body: 'The fastest way is email. I answer the same day.',
      email: 'ahmedmohamedelroby26@gmail.com',
      links: [
        { label: 'GitHub', href: 'https://github.com/Elroby26' },
        { label: 'LinkedIn', href: 'https://linkedin.com/in/ahmed-mohamed-0946b2199' }
      ],
      cv: 'CV on request — ask and I will send it.',
      foot: 'Built with React Three Fiber. Written and coded by hand.'
    }
  },
  ar: {
    dir: 'rtl',
    langLabel: 'EN',
    name: 'أحمد الروبي',
    kicker: 'بورتفوليو — ٢٠٢٦',
    nav: ['البداية', 'الطبقات', 'الشغل', 'دلوقتي', 'تواصل'],
    hero: {
      role: 'مطوّر Full-Stack، تركيزي على الواجهة الأمامية.',
      line: 'ببني الواجهات بـ React، وببني اللي وراها بـ PHP و Laravel. لسه في أول الطريق، وبقولها بصراحة.',
      status: 'بدوّر على أول شغل Junior',
      loc: 'دمنهور، مصر — القاهرة، الإسكندرية، أو عن بُعد',
      scroll: 'انزل'
    },
    stack: {
      fig: 'شكل ٠١',
      title: 'الطبقات',
      lede: 'اللي بشتغل بيه فعلًا — كل حاجة هنا استخدمتها وبَنيت بيها حاجة بتشتغل.',
      layers: [
        { n: '٠١', name: 'الواجهة', note: 'هنا بيعدّي معظم وقتي.', items: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Bootstrap 5', 'تصميم متجاوب'] },
        { n: '٠٢', name: 'السيرفر', note: 'الطبقة اللي بتحدد مين مسموح له.', items: ['PHP', 'Laravel', 'REST APIs', 'صلاحيات وأدوار', 'CRUD'] },
        { n: '٠٣', name: 'البيانات', note: 'اعرف الـ schema قبل ما تكتب الاستعلام.', items: ['MySQL', 'PostgreSQL', 'SQL'] },
        { n: '٠٤', name: 'الأدوات', note: 'Git لكل حاجة، والذكاء الاصطناعي كعين تانية.', items: ['Git', 'GitHub', 'VS Code', 'مساعدات AI', 'WordPress · Next.js (أساسيات)'] }
      ]
    },
    work: {
      fig: 'شكل ٠٢',
      title: 'الشغل',
      lede: 'أربع حاجات بنيتها. حالة كل واحدة مكتوبة زي ما هي.',
      hint: 'قرّب على الشكل',
      projects: [
        {
          id: 'muyassir',
          name: 'مُيَسِّر',
          subtitle: 'مساعد التيسيرات الضريبية في مصر',
          year: '٢٠٢٦',
          status: 'شغّال',
          statusTone: 'live',
          desc: 'بجاوب على أسئلة التيسيرات الضريبية بالعربي والإنجليزي، وكل إجابة مربوطة بالقانون والمادة وتاريخ السريان. لو مش لاقي نص منشور يجاوب منه، بيقول كده ويحوّل السؤال لموظف بدل ما يخمّن.',
          stack: ['React', 'PWA', 'موديل على الجهاز', 'عربي'],
          note: 'اتبنى لهاكاثون الذكاء الاصطناعي في المالية العامة — وزارة المالية وITIDA وMCIT.',
          links: [
            { label: 'افتح التطبيق', href: 'https://elroby26.github.io/muyassir/' },
            { label: 'الكود', href: 'https://github.com/Elroby26/muyassir' }
          ]
        },
        {
          id: 'trailmark',
          name: 'Trailmark',
          subtitle: 'خط القرارات جوّه Jira',
          year: '٢٠٢٦',
          status: 'مشاركة في Codegeist',
          statusTone: 'entry',
          desc: 'تطبيق Forge بيرجّع القرارات المدفونة في تعليقات الـ issue، وبعدين بيوريك أنهي قرار بقى غير آمن للاعتماد عليه بعد تعديل حصل بعده. من غير أي LLM: الناتج ثابت وممكن تتناقش فيه.',
          stack: ['Atlassian Forge', 'JavaScript', 'Jira REST'],
          note: 'مشاركة في Atlassian Codegeist 2026.',
          links: [
            { label: 'صفحة المشروع', href: 'https://codegeist2026.devpost.com/submissions/1342957-trailmark' },
            { label: 'الكود', href: 'https://github.com/Elroby26/trailmark-demo' }
          ]
        },
        {
          id: 'medlink',
          name: 'MedLink',
          subtitle: 'سجل طبي واحد لمصر',
          year: '٢٠٢٥–٢٦',
          status: 'نموذج أولي',
          statusTone: 'proto',
          desc: 'منصة تربط العيادات والمعامل والصيدليات حوالين سجل مريض واحد، بصلاحيات حسب الدور وموافقة المريض. نموذج أولي: مش منشور، ومش شايل بيانات مرضى حقيقية.',
          stack: ['React', 'TypeScript', 'Laravel', 'PostgreSQL'],
          note: 'الريبو خاص — أقدر أشرحه لك.',
          links: []
        },
        {
          id: 'clinic',
          name: 'نظام العيادة',
          subtitle: 'إدارة عيادة أسنان',
          year: '٢٠٢٦',
          status: 'نسخة محلية',
          statusTone: 'local',
          desc: 'ملفات المرضى والمواعيد والفواتير لعيادة أسنان، بأدوار للموظف والطبيب. بيشتغل على جهازي، والكود لسه مش منشور.',
          stack: ['Laravel', 'MySQL', 'Blade'],
          note: 'غير منشور على سيرفر.',
          links: []
        }
      ]
    },
    now: {
      fig: 'شكل ٠٣',
      title: 'دلوقتي',
      body: 'أنا متدرب هندسة واجهات بالذكاء الاصطناعي في FlyRank AI عن بُعد، وخريج ٢٠٢٥ من معاهد أبو قير العليا في الإسكندرية، قسم نظم المعلومات الإدارية. مفيش سنين خبرة ورايا لسه — اللي عندي كود اشتغل، ومشروعين هاكاثون، وساعات كتير في المحرر. بدوّر على أول شغل Junior بدوام كامل، الشغل نفسه هو اللي يعلّمني.',
      facts: [
        ['ساكن في', 'دمنهور، مصر'],
        ['متاح في', 'القاهرة، الإسكندرية، أو عن بُعد'],
        ['اللغات', 'عربي (أم)، إنجليزي (متوسط)'],
        ['متاح', 'فورًا']
      ]
    },
    contact: {
      fig: 'شكل ٠٤',
      title: 'كلّمني',
      body: 'أسرع طريقة الإيميل. بردّ في نفس اليوم.',
      email: 'ahmedmohamedelroby26@gmail.com',
      links: [
        { label: 'GitHub', href: 'https://github.com/Elroby26' },
        { label: 'LinkedIn', href: 'https://linkedin.com/in/ahmed-mohamed-0946b2199' }
      ],
      cv: 'الـ CV متاح لو طلبته — اطلبه وأبعته.',
      foot: 'مبني بـ React Three Fiber. مكتوب ومبرمج بإيدي.'
    }
  }
}
