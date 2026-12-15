'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import Cover from '@/app/components/Cover';
import { ME, PROJECTS, CONTACT, BIO_URL, type CoverArt } from '@/app/data/site';
import { asset } from '@/app/base-path';
import { useRailMouse } from './useRailMouse';

/* ═══════════════════════════════════════════════════════
   Slider "timed card opening": o slide ativo ocupa a tela; os próximos
   ficam numa fileira de cards. A cada AUTOPLAY_MS o primeiro card se
   expande e vira o fundo, e o slide que saiu volta para o fim da fila.
═══════════════════════════════════════════════════════ */

const AUTOPLAY_MS = 7000;
const GROW_MS = 900; // tem que bater com --grow no CSS

interface Slide {
  key: string;
  eyebrow: string;
  display: string;
  text: string;
  cardEyebrow: string;
  cardTitle: string;
  image?: string;
  art?: CoverArt;
  focus?: string;
  tone: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  status?: string;
}

const SLIDES: Slide[] = [
  {
    key: 'me',
    eyebrow: `${ME.role} · ${ME.city}`,
    display: 'Mateus\nPires',
    text: ME.short,
    cardEyebrow: 'Sobre mim',
    cardTitle: 'Mateus Pires',
    image: ME.photo,
    focus: '50% 35%',
    tone: '#1b2a44',
    primary: { label: 'Falar comigo', href: CONTACT[0].href },
    secondary: { label: 'Currículo (PDF)', href: asset(ME.resume) },
  },
  ...PROJECTS.map<Slide>((p) => ({
    key: p.slug,
    eyebrow: `${p.kind} · ${p.year}`,
    display: p.display,
    text: p.desc,
    cardEyebrow: p.kind,
    cardTitle: p.name,
    image: p.image,
    art: p.art,
    focus: p.focus,
    tone: p.tone,
    primary: p.url ? { label: 'Ver projeto', href: `https://${p.url}` } : undefined,
    status: p.status,
  })),
];

const N = SLIDES.length;

/* Modo de animação de um item durante a troca de slide. */
type Mode =
  | 'grow'    // card que está virando o fundo (por cima do fundo antigo)
  | 'held'    // fundo antigo, parado embaixo até o novo terminar de crescer
  | 'hide'    // reposicionado no fim da fila, invisível e sem transição
  | 'enter'   // entrando no fim da fila
  | 'snap'    // voltar: vira fundo na hora, por baixo
  | 'shrink'; // voltar: fundo atual encolhe para o primeiro card

const pad = (n: number) => String(n).padStart(2, '0');
const ext = (href: string) =>
  /^https?:/.test(href) || href.endsWith('.pdf') ? { target: '_blank', rel: 'noreferrer' } : {};

// Antes de zerar a rolagem, compensa o deslocamento na posição dos cards.
// A transição de left passa a partir do ponto exato em que houve o toque.
function resetRail(rail: HTMLDivElement | null) {
  if (!rail?.scrollLeft) return;
  rail.style.setProperty('--offset', `${rail.scrollLeft}px`);
  rail.classList.add('is-resetting');
  rail.scrollLeft = 0;
  void rail.offsetWidth; // consolida a posição inicial sem transição
  rail.classList.remove('is-resetting');
  rail.style.removeProperty('--offset');
}

export default function Hub() {
  const [active, setActive] = useState(0);
  const [modes, setModes] = useState<Record<number, Mode>>({});
  const [stopped, setStopped] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [touching, setTouching] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [manual, setManual] = useState(false);
  const [visibleCards, setVisibleCards] = useState(() => new Set<string>());
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const prevButton = useRef<HTMLButtonElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const activeRef = useRef(0);
  const timer = useRef<number>(0);
  const frame = useRef<number>(0);
  const scrollTimer = useRef(0);
  const { pressing, cancelMouse } = useRailMouse(stage, busy);

  // Na troca instantânea o snap pode tentar seguir o antigo primeiro card.
  useLayoutEffect(() => {
    if (stage.current) stage.current.scrollLeft = 0;
  }, [active]);

  // A inércia e o encaixe nativo continuam depois que o dedo sai da tela.
  const onRailScroll = () => {
    setScrolling(true);
    window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(() => setScrolling(false), 160);
  };
  useEffect(() => () => window.clearTimeout(scrollTimer.current), []);

  // Só há um timeout ou um frame pendente por vez, inclusive na entrada da fila.
  const cancelTransition = useCallback(() => {
    window.clearTimeout(timer.current);
    cancelAnimationFrame(frame.current);
    busy.current = false;
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      if (!motion.matches) return;
      cancelTransition();
      setModes({});
    };
    motion.addEventListener('change', onChange);
    return () => {
      motion.removeEventListener('change', onChange);
      cancelTransition();
    };
  }, [cancelTransition]);

  // A interseção acompanha a fileira durante o resize e a troca de slide.
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      setVisibleCards(previous => {
        const visible = new Set(previous);
        for (const entry of entries) {
          const key = (entry.target as HTMLElement).dataset.slide;
          if (!key) continue;
          if (entry.intersectionRatio >= .99) visible.add(key);
          else visible.delete(key);
        }
        return visible;
      });
    }, { root: stage.current, threshold: .99 });
    stage.current?.querySelectorAll('.hub-item').forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const go = useCallback((to: number, dir: 1 | -1, automatic = false) => {
    const from = activeRef.current;
    if (busy.current || to === from) return;
    // Se o card ou link focado vai sumir, mantém o foco nos controles.
    if (stage.current?.contains(document.activeElement) || copy.current?.contains(document.activeElement)) {
      (dir === 1 ? nextButton : prevButton).current?.focus({ preventScroll: true });
    }
    cancelTransition();
    resetRail(stage.current);
    cancelMouse.current();
    activeRef.current = to;
    setManual(!automatic);
    setActive(to);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setModes({});
      return;
    }
    busy.current = true;

    const finish = () => {
      timer.current = 0;
      setModes({});
      busy.current = false;
    };

    if (dir === 1) {
      // Tudo que estava antes do destino (o fundo atual e cards pulados) vai pro fim da fila.
      const steps = (to - from + N) % N;
      const wrapping = Array.from({ length: steps }, (_, s) => (from + s) % N);
      const m: Record<number, Mode> = { [to]: 'grow', [from]: 'held' };
      wrapping.slice(1).forEach((i) => (m[i] = 'hide'));
      setModes(m);

      timer.current = window.setTimeout(() => {
        timer.current = 0;
        const hiddenCards: Record<number, Mode> = {};
        wrapping.forEach((i) => (hiddenCards[i] = 'hide'));
        setModes(hiddenCards);
        // dois frames: garante que o "hide" foi pintado antes de animar a entrada
        frame.current = requestAnimationFrame(() => {
          frame.current = requestAnimationFrame(() => {
            frame.current = 0;
            const entering: Record<number, Mode> = {};
            wrapping.forEach((i) => (entering[i] = 'enter'));
            setModes(entering);
            // O fim da fila pode continuar entrando enquanto se abre outro card.
            busy.current = false;
            timer.current = window.setTimeout(finish, 650);
          });
        });
      }, GROW_MS);
    } else {
      setModes({ [to]: 'snap', [from]: 'shrink' });
      timer.current = window.setTimeout(finish, GROW_MS);
    }
  }, [cancelTransition, cancelMouse]);

  const next = useCallback(() => go((activeRef.current + 1) % N, 1), [go]);
  const prev = useCallback(() => go((activeRef.current - 1 + N) % N, -1), [go]);

  // Teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  // Pausa o autoplay com a aba em segundo plano
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    onVis();
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // O gesto que começa na fileira pertence ao scroll nativo, inclusive nos vãos.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    setTouching(true);
    touch.current = stage.current?.contains(e.target as Node)
      ? null
      : { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const resetTouch = () => {
    setTouching(false);
    touch.current = null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    resetTouch();
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
  };

  // Preserva a mesma árvore do slide anterior só enquanto o fundo troca.
  const leaving = SLIDES.find((_, i) => modes[i] === 'held' || modes[i] === 'shrink');
  const slide = SLIDES[active];
  const paused = stopped || hidden || touching || pressing || scrolling;

  return (
    <main
      className={`hub ${paused ? 'is-paused' : ''}`}
      style={{ '--autoplay': `${AUTOPLAY_MS}ms`, '--grow': `${GROW_MS}ms` } as CSSProperties}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={resetTouch}
    >
      {/* ── Topo ── */}
      <header className="hub-nav">
        <a href={BIO_URL} className="brand" aria-label="mateuzzp — voltar para a bio">
          <span className="brand-mark" aria-hidden="true">M</span>
          <span className="brand-name">mateuzzp</span>
        </a>
        <nav className="hub-links" aria-label="Contato">
          {CONTACT.map((c) => (
            <a key={c.label} href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
              {c.label}
            </a>
          ))}
        </nav>
        <div className="hub-nav-right">
          <a href={BIO_URL} className="hub-social">← Bio</a>
          <a href={asset(ME.resume)} className="pill pill-accent" target="_blank" rel="noreferrer">
            Currículo <span aria-hidden="true">↓</span>
          </a>
        </div>
      </header>

      {/* ── Texto do slide ativo ── */}
      <div ref={copy} aria-live={manual ? 'polite' : 'off'} aria-atomic="true">
        {leaving && <SlideCopy key={leaving.key} slide={leaving} leaving />}
        <SlideCopy key={slide.key} slide={slide} />
      </div>

      {/* ── Fundo + cards ── */}
      <div ref={stage} className="hub-stage" role="group" aria-label="Próximos slides" onScroll={onRailScroll}>
        <div className="hub-track" style={{ '--cards': N - 1 } as CSSProperties}>
          {SLIDES.map((s, i) => {
            const order = (i - active + N) % N;
            const mode = modes[i];
            const full = mode === 'held' || mode === 'snap' || (order === 0 && mode !== 'shrink');
            const isCard = !full;
            const tabbable = isCard && !mode && visibleCards.has(s.key);
            return (
              <div
                key={s.key}
                data-slide={s.key}
                className={`hub-item ${full ? 'is-full' : 'is-card'} ${mode ? `m-${mode}` : ''}`}
                style={{ '--o': Math.max(order - 1, 0), '--tone': s.tone } as CSSProperties}
                role={isCard ? 'button' : undefined}
                tabIndex={tabbable ? 0 : undefined}
                aria-label={isCard ? `Abrir ${s.cardTitle}` : undefined}
                aria-hidden={!tabbable}
                onClick={isCard ? () => go(i, 1) : undefined}
                onKeyDown={isCard ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go(i, 1)) : undefined}
              >
                <Cover image={s.image} art={s.art} tone={s.tone} focus={s.focus} eager={i < 2} priority={i === 0} />
                <div className="hub-shade" />
                <div className="hub-card-label" aria-hidden="true">
                  <span className="hub-card-dash" />
                  <small>{s.cardEyebrow}</small>
                  <strong>{s.cardTitle.split(' · ')[0]}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Controles ── */}
      <div className="hub-controls">
        <button ref={prevButton} className="ctrl" onClick={prev} aria-label="Slide anterior">
          <span aria-hidden="true">‹</span>
        </button>
        <button ref={nextButton} className="ctrl" onClick={next} aria-label="Próximo slide">
          <span aria-hidden="true">›</span>
        </button>
        <button
          className="ctrl ctrl-play"
          onClick={() => setStopped(value => !value)}
          aria-label={stopped ? 'Retomar apresentação automática' : 'Pausar apresentação automática'}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={stopped ? 'M3 1 15 8 3 15Z' : 'M3 2h3v12H3zM10 2h3v12h-3z'} />
          </svg>
        </button>
        <div className="hub-progress" aria-hidden="true">
          <span className="hub-progress-fill" key={active} onAnimationEnd={() => go((active + 1) % N, 1, true)} />
        </div>
        <div className="hub-count" role="status" aria-live="off" aria-label={`Slide ${active + 1} de ${N}`}>
          <span key={active} aria-hidden="true">{pad(active + 1)}</span>
          <small aria-hidden="true">/{pad(N)}</small>
        </div>
      </div>
    </main>
  );
}

function SlideCopy({ slide, leaving = false }: { slide: Slide; leaving?: boolean }) {
  return (
    <section className={`hub-copy${leaving ? ' is-leaving' : ''}`} data-art={slide.art} inert={leaving} aria-hidden={leaving}>
      <span className="hub-dash" />
      <p className="hub-eyebrow">{slide.eyebrow}</p>
      <h1 className="hub-title">
        {slide.display.split('\n').map((line) => (
          <span className="line" key={line}><span>{line}</span></span>
        ))}
      </h1>
      <p className="hub-text">{slide.text}</p>
      {(slide.primary || slide.secondary || slide.status) && (
        <div className="hub-actions">
          {slide.primary && (
            <>
              <a href={slide.primary.href} className="round-btn" aria-hidden="true" tabIndex={-1} {...ext(slide.primary.href)}>
                <span aria-hidden="true">→</span>
              </a>
              <a href={slide.primary.href} className="pill pill-ghost" {...ext(slide.primary.href)}>
                {slide.primary.label}
              </a>
            </>
          )}
          {slide.secondary && (
            <a href={slide.secondary.href} className="hub-secondary" {...ext(slide.secondary.href)}>
              {slide.secondary.label} <span aria-hidden="true">↗</span>
            </a>
          )}
          {slide.status && <span className="hub-status"><span className="dot" />{slide.status}</span>}
        </div>
      )}
    </section>
  );
}
