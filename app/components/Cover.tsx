import type { CSSProperties } from 'react';
import type { CoverArt } from '@/app/data/site';
import { asset } from '@/app/base-path';

/* Capa de um projeto: a foto, quando existe; senão uma ilustração leve em
   CSS/SVG no tom do projeto. Preenche o elemento pai (position: relative). */

interface CoverProps {
  image?: string;
  art?: CoverArt;
  tone: string;
  focus?: string;
  alt?: string;
  eager?: boolean;
  priority?: boolean;
}

export default function Cover({ image, art, tone, focus, alt = '', eager, priority }: CoverProps) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="cover-img"
        src={asset(image)}
        alt={alt}
        draggable={false}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        style={{ objectPosition: focus }}
      />
    );
  }

  return (
    <div className={`cover-art cover-art--${art}`} style={{ '--tone': tone } as CSSProperties} aria-hidden="true">
      <div className="art-frame">
        {art === 'agent' && <AgentArt />}
        {art === 'track' && <TrackArt />}
        {art === 'study' && <StudyArt />}
        {art === 'exam' && <ExamArt />}
        {art === 'shop' && <ShopArt />}
      </div>
    </div>
  );
}

/* A mesma prancheta 3:2 se encaixa no card e na área acima da fileira. */
function AgentArt() {
  return (
    <svg className="art-chat" viewBox="0 0 300 200">
      <g className="chat-in">
        <path d="M0 4h185q16 0 16 16v11q0 16-16 16H24Q8 47 8 31V14Z" />
        <text x="23" y="32">Tem horário?</text>
      </g>
      <g className="chat-out">
        <path d="M89 54h211l-8 10v17q0 16-16 16H89q-16 0-16-16V70q0-16 16-16Z" />
        <text x="88" y="82">Hoje às 14h?</text>
        <path d="m253 78 5 5 10-12m-5 8 4 4 10-12" fill="none" stroke="#065e50" strokeWidth="2.5" />
      </g>
      <g className="chat-in">
        <path d="M0 104h126q16 0 16 16v11q0 16-16 16H24q-16 0-16-16v-17Z" />
        <text x="23" y="132">Fechado!</text>
      </g>
      <g className="chat-out">
        <rect x="210" y="154" width="82" height="40" rx="16" />
        {[236, 251, 266].map((x, i) => (
          <circle key={x} cx={x} cy="174" r="4.5" style={{ animationDelay: `${i * .16}s` }} />
        ))}
      </g>
    </svg>
  );
}

function StudyArt() {
  return (
    <svg className="art-panel art-study" viewBox="0 0 300 200">
      <defs>
        <linearGradient id="study-progress" x2="1" y2="1">
          <stop stopColor="#ff7352" /><stop offset="1" stopColor="#ffda72" />
        </linearGradient>
      </defs>
      <path d="m16 29 18-9 18 9-18 9ZM23 36v7q11 7 22 0v-7l-11 5Z" fill="#ffc06b" />
      <text x="62" y="40" fontSize="23" fontWeight="700">Meus estudos</text>
      <path d="M17 57h266" stroke="#ffffff26" />
      <g fill="none" strokeWidth="10">
        <circle cx="68" cy="127" r="43" stroke="#ffffff20" />
        <circle className="study-ring" cx="68" cy="127" r="43" transform="rotate(-90 68 127)"
          pathLength="100" strokeDasharray="72 100" strokeLinecap="round" stroke="url(#study-progress)" />
      </g>
      <text x="68" y="137" textAnchor="middle" fontWeight="700" fontSize="29">72%</text>
      {['Simulado', 'Matemática', 'Redação'].map((label, i) => (
        <g transform={`translate(138 ${86 + i * 42})`} key={label}>
          <text fontSize="18">{label}</text>
          <rect y="9" width="142" height="7" rx="3.5" fill="#ffffff26" />
          <rect className="art-bar" y="9" width={125 - 31 * i} height="7" rx="3.5"
            fill="url(#study-progress)" style={{ animationDelay: `${i * .15}s` }} />
        </g>
      ))}
    </svg>
  );
}

function ExamArt() {
  const answers = [
    { letter: 'A', percent: 12 },
    { letter: 'B', percent: 9 },
    { letter: 'C', percent: 51, correct: true },
    { letter: 'D', percent: 18 },
    { letter: 'E', percent: 10 },
  ];
  return (
    <svg className="art-panel art-exam" viewBox="0 0 300 200">
      <text x="18" y="34" fontWeight="700" fontSize="22">Questão 136</text>
      <g className="exam-tri">
        <rect x="178" y="13" width="104" height="28" rx="14" fill="#79c6ff26" />
        <text x="230" y="32" textAnchor="middle" fontSize="14" fill="#b4e1ff">TRI b = 1,4</text>
      </g>
      {answers.map(({ letter, percent, correct }, i) => (
        <g key={letter} transform={`translate(0 ${64 + 28 * i})`} color={correct ? '#5ef0b3' : '#90c9ff'}>
          {correct && (
            <>
              <rect x="10" y="-14" width="280" height="28" rx="9" fill="#4fffa91f" />
              <path d="m190 0 4 4 9-10" stroke="currentColor" strokeWidth="3" fill="none" />
            </>
          )}
          <circle cx="30" r="11" fill={correct ? 'currentColor' : '#ffffff17'} />
          <text x="30" y="6" textAnchor="middle" fontWeight="700" fontSize="16" fill={correct ? '#063527' : '#fff'}>{letter}</text>
          <rect x="52" y="-4" width="167" height="8" rx="4" fill="#ffffff1c" />
          <rect className="art-bar" x="52" y="-4" width={167 * percent / 100} height="8" rx="4"
            fill="currentColor" style={{ animationDelay: `${i * .11}s` }} />
          <text x="274" y="6" textAnchor="end" fontSize="18" fill={correct ? 'currentColor' : '#fff'}>{percent}%</text>
        </g>
      ))}
    </svg>
  );
}

function ShopArt() {
  return (
    <svg className="art-shop" viewBox="0 0 300 200">
      <defs>
        <linearGradient id="shop-paper" x2="1" y2="1">
          <stop stopColor="#ffbc59" /><stop offset="1" stopColor="#ed5227" />
        </linearGradient>
      </defs>
      <g className="shop-bag">
        <path d="M116 62V43a34 34 0 0 1 68 0v19" fill="none" stroke="#ffeaca" strokeWidth="8" />
        <path d="M72 47h156l14 125H58Z" fill="url(#shop-paper)" />
        <path d="m208 47 7 125h27L228 47Z" fill="#ae401b" />
        <path d="m208 47 16 31 18 94-14-125Z" fill="#d75f22" />
        <circle cx="116" cy="63" r="5" fill="#8f441a" />
        <circle cx="184" cy="63" r="5" fill="#8f441a" />
        <path d="M116 62a34 34 0 0 0 68 0" fill="none" stroke="#fff2d8" strokeLinecap="round" strokeWidth="7" />
      </g>
      <rect x="34" y="132" width="232" height="58" rx="29" fill="#fff7e8" />
      <text x="55" y="168" fontSize="20" fontWeight="700" fill="#482109">Finalizar compra</text>
      <path d="M225 161h19m-8-8 8 8-8 8" fill="none" stroke="#482109" strokeWidth="3" />
    </svg>
  );
}

function TrackArt() {
  return (
    <svg className="art-map" viewBox="0 0 300 200">
      <defs>
        <pattern id="map-blocks" width="64" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
          <path d="M0 48V0h64" stroke="#547192" strokeWidth="4" fill="none" />
          <path d="M0 24h64M21 0v48m22 0V24" stroke="#384d66" strokeWidth="1.5" />
        </pattern>
        <path id="map-route" d="M36 168 24 138 83 114 114 128 183 100 172 73 268 34" />
        <radialGradient id="map-fade">
          <stop offset=".42" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="map-edges" maskUnits="userSpaceOnUse" x="-200" y="-150" width="700" height="500">
          <rect x="-200" y="-150" width="700" height="500" fill="url(#map-fade)" />
        </mask>
      </defs>
      <g mask="url(#map-edges)">
        <rect x="-200" y="-150" width="700" height="500" fill="url(#map-blocks)" />
        <path d="M-200-40-80 23q102 97 212 37T360-4L500-30" stroke="#256187" strokeWidth="19" fill="none" />
        <path d="M-200-20 80 111 119 129 500 300M52-150 172 73 300 380" stroke="#7086a4" strokeWidth="5" fill="none" />
      </g>
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <use href="#map-route" stroke="#201f27" strokeWidth="12" />
        <use href="#map-route" stroke="#ffcf71" strokeWidth="7" />
        <use href="#map-route" className="map-trail" stroke="#fff" strokeWidth="4" strokeDasharray="14 300" />
      </g>
      <circle cx="36" cy="168" r="9" fill="#0c2741" stroke="#fff" strokeWidth="5" />
      <circle className="map-ping" cx="268" cy="34" r="22" fill="#ffc13c" opacity=".35" />
      <circle cx="268" cy="34" r="16" fill="#ffbe43" stroke="#fff" strokeWidth="3" />
      <path d="m260 34 16-8-7 17-2-7Z" fill="#112135" />
    </svg>
  );
}
