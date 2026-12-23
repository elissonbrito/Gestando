/** Ilustrações próprias, em traço suave, que usam as cores do tema (claro/escuro). */

const skin = '#F2C3A5';
const skinDeep = '#C98B6B';
const hair = '#5B3A30';

export function FamilyIllustration({ title = 'Casal abraçado esperando o bebê' }: { title?: string }) {
  return (
    <svg className="illustration" viewBox="0 0 320 240" role="img" aria-label={title}>
      <title>{title}</title>
      <ellipse cx="160" cy="214" rx="130" ry="16" fill="var(--primary-soft)" />
      <circle cx="68" cy="58" r="40" fill="var(--sun-soft)" />
      <circle cx="262" cy="70" r="26" fill="var(--sage-soft)" />
      <path d="M40 120c20-30 60-36 80-10" stroke="var(--lavender)" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".5" />
      {/* parceria */}
      <g>
        <path d="M196 214c0-60 12-100 44-100s44 40 44 100z" fill="var(--sage)" />
        <circle cx="240" cy="86" r="24" fill={skinDeep} />
        <path d="M216 82c2-20 18-30 32-24 10 4 16 14 16 22-14-2-30-6-48 2z" fill={hair} />
        <path d="M206 150c-20 6-38 18-48 30" stroke={skinDeep} strokeWidth="14" strokeLinecap="round" fill="none" />
      </g>
      {/* mãe */}
      <g>
        <path d="M74 214c0-70 16-110 52-110 30 0 44 30 46 60 14 6 22 22 18 36-4 10-12 14-22 14z" fill="var(--primary)" />
        <ellipse cx="164" cy="176" rx="34" ry="30" fill="var(--primary)" />
        <circle cx="124" cy="76" r="25" fill={skin} />
        <path d="M98 80c-6-26 14-42 34-38 18 4 24 20 20 34-6-12-18-18-30-16-8 2-16 10-24 20z" fill={hair} />
        <circle cx="96" cy="96" r="12" fill={hair} />
        <path d="M128 150c14 14 30 22 44 20" stroke={skin} strokeWidth="13" strokeLinecap="round" fill="none" />
      </g>
      {/* coração na barriga */}
      <path
        d="M168 186c-10-7-17-13-17-21 0-5 4-9 9-9 3 0 6 2 8 5 2-3 5-5 8-5 5 0 9 4 9 9 0 8-7 14-17 21z"
        fill="#fff"
        opacity=".9"
      />
      <g fill="var(--sun)">
        <circle cx="200" cy="40" r="4" />
        <circle cx="110" cy="24" r="3" />
        <circle cx="290" cy="130" r="3" />
      </g>
    </svg>
  );
}

export function CareHandsIllustration({ title = 'Mãos acolhendo um coração' }: { title?: string }) {
  return (
    <svg className="illustration" viewBox="0 0 240 160" role="img" aria-label={title} style={{ maxWidth: 220 }}>
      <title>{title}</title>
      <circle cx="120" cy="78" r="64" fill="var(--sage-soft)" />
      <path
        d="M120 96c-18-12-30-22-30-36 0-10 8-17 17-17 6 0 10 3 13 8 3-5 7-8 13-8 9 0 17 7 17 17 0 14-12 24-30 36z"
        fill="var(--primary)"
      />
      <path d="M40 120c20-4 40 0 56 14 8 6 24 8 24 8s-24 6-44 0c-16-4-28-10-36-22z" fill={skin} />
      <path d="M200 120c-20-4-40 0-56 14-8 6-24 8-24 8s24 6 44 0c16-4 28-10 36-22z" fill={skinDeep} />
    </svg>
  );
}

export function MoonIllustration({ title = 'Lua e nuvens tranquilas' }: { title?: string }) {
  return (
    <svg className="illustration" viewBox="0 0 240 140" role="img" aria-label={title} style={{ maxWidth: 200 }}>
      <title>{title}</title>
      <circle cx="120" cy="64" r="44" fill="var(--sun-soft)" />
      <path d="M134 30a38 38 0 1 0 0 68 30 30 0 0 1 0-68z" fill="var(--sun)" />
      <path d="M40 112c0-12 10-20 22-20 4-12 16-20 28-18 10-10 30-6 34 8 14 0 22 10 22 22H40z" fill="var(--lavender-soft)" />
      <g fill="var(--lavender)">
        <circle cx="190" cy="30" r="3" />
        <circle cx="60" cy="36" r="2.5" />
        <circle cx="206" cy="80" r="2" />
      </g>
    </svg>
  );
}
