/**
 * Gezeichnetes MediCenter am Wiehlpark, dieselbe Illustration wie auf dem Umzugsflyer
 * (Quelle: gebaeude.svg), für das Querformat nach links um Bäume und Gehweg verlängert.
 * Rechtsbündig beschnitten: Im Seitenverhältnis 1387:700 entspricht der Ausschnitt dem Flyer.
 * Reine Dekoration, Name und Adresse stehen daneben als Text.
 */
export default function MediCenterBild({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-800 0 2025 700"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className={className}
    >
      {/* Bäume hinten */}
      <g fill="#1D4742">
        <circle cx="-120" cy="470" r="105"/><circle cx="10" cy="420" r="120"/><circle cx="140" cy="455" r="105"/><circle cx="250" cy="490" r="90"/>
        <circle cx="1080" cy="330" r="110"/><circle cx="1200" cy="370" r="110"/><circle cx="990" cy="360" r="80"/>
        <circle cx="-250" cy="455" r="110"/><circle cx="-390" cy="490" r="100"/><circle cx="-520" cy="465" r="115"/><circle cx="-660" cy="500" r="95"/><circle cx="-780" cy="470" r="110"/>
        <rect x="-800" y="500" width="1138" height="110"/>
      </g>
      <g fill="#2A5F59">
        <circle cx="-95" cy="545" r="72"/><circle cx="0" cy="560" r="60"/><circle cx="-48" cy="562" r="50"/><circle cx="95" cy="562" r="60"/><circle cx="190" cy="548" r="66"/><circle cx="275" cy="560" r="55"/>
        <circle cx="-180" cy="560" r="58"/><circle cx="-270" cy="548" r="70"/><circle cx="-365" cy="562" r="56"/><circle cx="-450" cy="550" r="68"/><circle cx="-545" cy="560" r="58"/><circle cx="-635" cy="546" r="72"/><circle cx="-730" cy="562" r="56"/><circle cx="-800" cy="552" r="60"/>
        <rect x="-800" y="560" width="1138" height="50"/>
      </g>
      {/* Laubbaum */}
      <rect x="76" y="470" width="13" height="140" fill="#0E2926"/>
      <circle cx="82" cy="425" r="78" fill="#3C7F78"/><circle cx="40" cy="465" r="50" fill="#3C7F78"/><circle cx="128" cy="468" r="48" fill="#3C7F78"/>
      {/* Boden */}
      <rect x="-800" y="604" width="2025" height="96" fill="#C9DCD8"/>
      <polygon points="-800,604 150,604 40,700 -800,700" fill="#B3CCC7"/>
      {/* Seitenflügel rechts */}
      <polygon points="950,318 1225,318 1225,606 950,606" fill="#E3EDEB"/>
      <polygon points="985,318 1085,246 1190,318" fill="#B9C9C6"/>
      <g stroke="#93A9A5" strokeWidth="3"><path d="M1022 292V318M1053 270V318M1085 248V318M1117 269V318M1150 291V318"/></g>
      <polygon points="978,318 1085,240 1197,318 1185,318 1085,250 990,318" fill="#7E9692"/>
      <rect x="1040" y="352" width="74" height="70" fill="#F6DFA9"/><rect x="1150" y="352" width="75" height="70" fill="#F6DFA9"/>
      <path d="M1077 352V422M1188 352V422" stroke="#7E9692" strokeWidth="5"/>
      <rect x="985" y="455" width="240" height="14" fill="#93A9A5"/>
      <rect x="1030" y="492" width="62" height="114" fill="#2F4F4B"/><rect x="1125" y="492" width="100" height="114" fill="#F6DFA9"/>
      <path d="M1061 492V606M1175 492V606" stroke="#7E9692" strokeWidth="5"/>
      {/* Hauptbau: Seitenwand links */}
      <polygon points="336,268 440,262 440,606 336,606" fill="#DCE8E5"/>
      <polygon points="336,436 440,436 440,452 336,452" fill="#A9BFBB"/>
      <rect x="352" y="466" width="70" height="140" fill="#2F4F4B"/>
      {/* Vordach-Untersicht und Eingangsnische */}
      <polygon points="356,166 820,206 820,232 745,240 745,606 440,606 440,268 334,274" fill="#203F3B"/>
      {/* Verglasung, beleuchtet */}
      <polygon points="462,236 543,224 545,606 462,606" fill="#F6DFA9"/>
      <path d="M502 230V606M462 350H545M462 478H545" stroke="#41625D" strokeWidth="6"/>
      <polygon points="682,226 740,232 740,606 686,606" fill="#F6DFA9"/>
      <path d="M712 229V606M682 350H740M684 478H740" stroke="#41625D" strokeWidth="6"/>
      {/* Stele mit Schriftzug */}
      <polygon points="543,205 680,210 687,608 545,606" fill="#FFFFFF"/>
      <g className="font-body" fontWeight="600" fill="#2F4440" textAnchor="middle" fontSize="24" letterSpacing="3.4">
        <text x="615" y="306">MEDI</text><text x="615" y="336">CENTER</text><text x="615" y="386">WIEHL</text><text x="615" y="416">PARK</text>
      </g>
      <path d="M576 353H655" stroke="#2F4440" strokeWidth="2.5"/>
      {/* Rote Wand */}
      <polygon points="816,166 893,112 916,622 745,604 745,236 816,210" fill="#6E1B22"/>
      <polygon points="893,112 952,119 975,622 916,622" fill="#94303A"/>
      {/* Metallgiebel */}
      <polygon points="354,112 432,117 628,32 816,160 816,212 354,168" fill="#DDE7E5"/>
      <g stroke="#A3B7B3" strokeWidth="3.2" fill="none">
        <path d="M396 115V172M432 117V175M467 102V179M502 87V182M537 72V185M572 56V189M606 42V192M640 41V195M674 64V198M708 87V202M742 110V205M776 133V208"/>
      </g>
      <path d="M354 112L432 117L628 32L816 160" fill="none" stroke="#7E9692" strokeWidth="7" strokeLinejoin="round"/>
      <path d="M354 168L816 212" stroke="#7E9692" strokeWidth="5"/>
      {/* Stütze */}
      <polygon points="374,170 392,172 390,612 375,612" fill="#A3B7B3"/><polygon points="374,170 380,170 380,612 375,612" fill="#DDE7E5"/>
      {/* Beet */}
      <polygon points="186,604 690,604 742,628 134,640" fill="#5E9A6A"/>
      <g fill="#3F7F55"><ellipse cx="300" cy="510" rx="27" ry="112"/><ellipse cx="492" cy="516" rx="25" ry="106"/></g>
      <g fill="#5E9A6A"><ellipse cx="292" cy="516" rx="12" ry="92"/><ellipse cx="485" cy="522" rx="11" ry="86"/></g>
      <polygon points="134,638 742,626 742,687 134,699" fill="#2F4440"/>
      <polygon points="134,638 742,626 742,633 134,646" fill="#54706B"/>
      {/* Stufen */}
      <polygon points="742,640 1225,640 1225,652 742,652" fill="#A9BFBB"/><polygon points="742,664 1225,664 1225,676 742,676" fill="#A9BFBB"/>
    </svg>
  );
}
