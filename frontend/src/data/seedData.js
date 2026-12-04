export const DEFAULT_CASE_SETUP = {
  caseDescription:
    'A citizen challenges detention without being informed of the grounds of arrest and being produced before a magistrate only after 48 hours.',
  evidenceText:
    '• Arrest memo does not list grounds of arrest\n• Magistrate production log shows 48 hours elapsed\n• Police station entry register records custody time',
}

export const EXAMPLE_SESSION = {
  id: 'CF-024',
  title: 'Unexplained Detention & 48-Hour Custody',
  date: 'Dec 4, 2026',
  caseDescription: DEFAULT_CASE_SETUP.caseDescription,
  evidence: [
    'Arrest memo does not list grounds of arrest',
    'Magistrate production log shows 48 hours elapsed',
    'Police station entry register records custody time',
  ],
  transcript: [
    {
      time: '00:08',
      speaker: 'defense',
      label: 'Defense lawyer',
      text: 'The 48-hour custody log violates Article 22(2), which mandates production before the nearest magistrate within 24 hours excluding journey time.',
    },
    {
      time: '00:21',
      speaker: 'prosecution',
      label: 'Prosecution lawyer',
      text: 'An arrest memo omitting written grounds does not conclusively establish non-communication under Article 22(1) if oral notice or station records exist.',
    },
    {
      time: '00:34',
      speaker: 'judge',
      label: 'Judge',
      text: 'How does the record account for the 48-hour delay beyond journey time, and were grounds communicated outside the memo?',
    },
  ],
  judgeOpinion:
    '1. Case Summary\nThe petitioner challenges an arrest where the memo omits written grounds and magistrate production occurred after 48 hours.\n\n2. Arguments Considered\n- Defense relied on the custody log under Article 22(2) and memo silence under Article 22(1).\n- Prosecution argued memo omission alone does not prove grounds were never communicated.\n\n3. Constitutional and Legal Analysis\n- Article 22(1) requires informing an arrestee of grounds of arrest; silence in the memo warrants scrutiny but is not automatic proof of non-communication.\n- Article 22(2) mandates production before a magistrate within 24 hours excluding journey time, making a 48-hour delay presumptively unlawful absent travel justification.\n- Under Indian law, unlawful detention does not automatically render independently recovered evidence inadmissible.\n\n4. Final Verdict\nThe 48-hour delay raises a prima facie Article 22(2) violation unless justified by travel time, while the Article 22(1) claim requires verification of oral or other records. Educational simulation only, not a binding judgment.',
}

export const INITIAL_CASE_FILES = [
  EXAMPLE_SESSION,
  {
    id: 'CF-023',
    title: 'Prior Restraint on Campus Publication',
    date: 'Dec 2, 2026',
    caseDescription:
      'A student magazine challenges a college directive requiring pre-approval of articles criticizing hostel administration.',
    evidence: [
      'Circular requiring administrative pre-clearance',
      'Draft editorial on hostel maintenance',
      'Article 19(1)(a) & 19(2) reference',
    ],
    transcript: [
      {
        time: '00:09',
        speaker: 'defense',
        label: 'Defense lawyer',
        text: 'Mandatory pre-censorship chills protected expression under Article 19(1)(a) and exceeds reasonable restrictions under Article 19(2).',
      },
      {
        time: '00:22',
        speaker: 'prosecution',
        label: 'Prosecution lawyer',
        text: 'The administration relies on institutional discipline guidelines to prevent defamatory or disruptive publications on campus.',
      },
      {
        time: '00:36',
        speaker: 'judge',
        label: 'Judge',
        text: 'Under Article 19(2), prior restraint is strictly scrutinized; disciplinary policy must align with enumerated constitutional grounds.',
      },
    ],
    judgeOpinion: '',
  },
  {
    id: 'CF-022',
    title: 'Equal Access to Municipal Hearing',
    date: 'Nov 28, 2026',
    caseDescription:
      'Residents challenge a municipal rule barring unregistered associations from speaking at public budget hearings.',
    evidence: [
      'Municipal notice limiting speaker list',
      'Written petition signed by 40 residents',
      'Article 14 & Article 19(1)(b) reference',
    ],
    transcript: [
      {
        time: '00:07',
        speaker: 'defense',
        label: 'Defense lawyer',
        text: 'Excluding unregistered civic groups creates an arbitrary classification lacking a rational nexus under Article 14.',
      },
      {
        time: '00:19',
        speaker: 'prosecution',
        label: 'Prosecution lawyer',
        text: 'Registration rules help manage limited hearing slots and verify local residency for orderly proceedings.',
      },
      {
        time: '00:31',
        speaker: 'judge',
        label: 'Judge',
        text: 'Procedural orderliness is legitimate, yet blanket exclusion of affected residents must satisfy Article 14 reasonableness.',
      },
    ],
    judgeOpinion: '',
  },
]

export const INITIAL_CHATS = [
  {
    id: 'chat-art-22',
    title: 'Article 22 arrest protections',
    messages: [
      {
        role: 'user',
        text: 'What protections does Article 22 provide upon arrest?',
      },
      {
        role: 'assistant',
        text: 'Article 22 of the Indian Constitution sets core safeguards for arrested persons:\n- **Grounds of arrest (Art. 22(1))** — Right to be informed as soon as may be of the grounds for arrest.\n- **Legal counsel (Art. 22(1))** — Right to consult and be defended by a legal practitioner of choice.\n- **24-hour magistrate production (Art. 22(2))** — Every arrested and detained person must be produced before the nearest magistrate within 24 hours, excluding journey time.\n- **Preventive detention exceptions (Art. 22(3)–(7))** — Distinct rules apply to enemy aliens and preventive detention laws.',
        source: 'SOURCE · ARTICLE 22',
      },
    ],
  },
  {
    id: 'chat-art-14',
    title: 'Equal protection under Article 14',
    messages: [
      {
        role: 'user',
        text: 'How does Article 14 evaluate reasonable classification?',
      },
      {
        role: 'assistant',
        text: 'Article 14 guarantees equality before the law and equal protection of the laws within India. While class legislation is barred, reasonable classification is permitted when it rests on an **intelligible differentia** and bears a **rational nexus** to the statutory objective, alongside protection against manifest arbitrariness.',
        source: 'SOURCE · ARTICLE 14',
      },
    ],
  },
  {
    id: 'chat-judicial-review',
    title: 'Basic structure & judicial review',
    messages: [
      {
        role: 'user',
        text: 'What is judicial review in the Indian Constitution?',
      },
      {
        role: 'assistant',
        text: 'Judicial review empowers the Supreme Court (Article 32) and High Courts (Article 226) to examine legislative enactments and executive actions for constitutional compliance, including consistency with Fundamental Rights under Article 13 and the Basic Structure doctrine.',
        source: 'SOURCE · ARTICLES 13, 32 & 226',
      },
    ],
  },
]

export const CHAT_SUGGESTIONS = [
  'How does Article 22(1) differ from 22(2)?',
  'What restrictions apply under Article 19(2)?',
]
