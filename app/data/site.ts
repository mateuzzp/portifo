/* Conteúdo do site (mateuzzp.com/portfolio). Para mudar um projeto, mude só
   este arquivo. Imagens ficam em /public e passam por asset() no componente. */

export type CoverArt = 'agent' | 'study' | 'exam' | 'track' | 'shop';

export interface Project {
  slug: string;
  name: string;
  /** Título em até duas linhas no slider (\n quebra a linha). */
  display: string;
  kind: string;
  year: string;
  role: string;
  desc: string;
  tags: string[];
  /** Domínio do projeto no ar, sem https://. */
  url?: string;
  /** Rótulo de status quando não há link (ex.: "Em desenvolvimento"). */
  status?: string;
  /** Print/foto em /public. Sem imagem, o projeto usa uma capa ilustrada (art). */
  image?: string;
  /** object-position da imagem quando recortada em card vertical. */
  focus?: string;
  art?: CoverArt;
  /** Cor de fundo da capa ilustrada / tom do projeto. */
  tone: string;
}

export const PROJECTS: Project[] = [
  {
    slug: 'stjd',
    name: 'STJD',
    display: 'STJD',
    kind: 'Institucional · Ready To Go',
    year: '2024',
    role: 'Lead Full Stack',
    desc:
      'Site oficial do tribunal da justiça desportiva do futebol brasileiro: notícias, jurisprudência, calendário de julgamentos e transmissão ao vivo das sessões. Liderei a equipe técnica.',
    tags: ['Next.js', 'Node', 'Tailwind', 'MySQL'],
    url: 'stjd.org.br',
    image: '/projects/stjd.jpg',
    focus: '75% 50%',
    tone: '#0d4f7a',
  },
  {
    slug: 'anresf',
    name: 'ANRESF',
    display: 'ANRESF',
    kind: 'Institucional · CBF',
    year: '2024',
    role: 'Full Stack (solo)',
    desc:
      'Toda a engenharia do site da agência reguladora do Fair Play Financeiro do futebol, com apoio da CBF. Next.js + Payload CMS e portal autenticado para os clubes.',
    tags: ['Next.js', 'Payload CMS', 'PostgreSQL'],
    url: 'anresf.org.br',
    image: '/projects/anresf.jpg',
    focus: '62% 50%',
    tone: '#1d2b4f',
  },
  {
    slug: 'plataforma-assaad',
    name: 'Plataforma Assaad',
    display: 'Plataforma\nAssaad',
    kind: 'Educação · Assaad Educação',
    year: '2026',
    role: 'Desenvolvedor',
    desc:
      'A plataforma de estudos da Assaad Educação: cursos, simulados, banco de questões, gamificação e ranking. Front em Next.js com API em Nest.',
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'Nest.js'],
    url: 'plataformaassaad.com.br',
    image: '/projects/plataforma-assaad.jpg',
    focus: '66% 50%',
    tone: '#0b3a4a',
  },
  {
    slug: 'sdr-ricos-na-america',
    name: 'Agente SDR · Ricos na América',
    display: 'Agente\nSDR',
    kind: 'IA · Ricos na América',
    year: '2026',
    role: 'Criador · com o time Ricos na América',
    desc:
      'Agente de IA que atende os leads do Ricos na América no WhatsApp e no Instagram: qualifica, oferece horários, agenda a reunião, manda os lembretes e passa para o time humano na hora certa. Com painel de métricas para o time.',
    tags: ['Python', 'FastAPI', 'LangGraph', 'Postgres'],
    status: 'Em produção',
    image: '/projects/sdr-ricos-na-america.jpg',
    focus: '74% 50%',
    tone: '#0f3d36',
  },
  {
    slug: 'tinli',
    name: 'Tinli',
    display: 'Tinli',
    kind: 'Produto próprio · IA',
    year: '2026',
    role: 'Criador',
    desc:
      'Uma secretária virtual para o WhatsApp do seu negócio: responde clientes, marca horários e lembra quem sumiu. O dono monta conversando, sem escrever nada técnico.',
    tags: ['IA', 'WhatsApp', 'Agentes'],
    url: 'secretaria.mateuzzp.com',
    image: '/projects/tinli.jpg',
    focus: '68% 50%',
    tone: '#1e7a57',
  },
  {
    slug: 'movitre',
    name: 'Movitre',
    display: 'Movitre',
    kind: 'Produto próprio · IA',
    year: '2026',
    role: 'Criador',
    desc:
      'A agência de carros e motos ganha uma loja online em minutos: a IA escreve as descrições, prepara os anúncios no Instagram e no Facebook e atende o WhatsApp à noite.',
    tags: ['Next.js', 'Supabase', 'OpenAI', 'AI SDK'],
    url: 'movitre.com.br',
    image: '/projects/movitre.jpg',
    focus: '52% 60%',
    tone: '#1b2a0c',
  },
  {
    slug: 'enem-wiki',
    name: 'ENEM Wiki',
    display: 'ENEM\nWiki',
    kind: 'Educação · Assaad Educação',
    year: '2026',
    role: 'Desenvolvedor',
    desc:
      'Base pública das provas do ENEM ligada aos microdados oficiais do Inep: cada questão com os parâmetros da TRI, quanto cada alternativa foi marcada e um Raio-X do desempenho do aluno.',
    tags: ['Next.js', 'Supabase', 'Postgres', 'Tailwind'],
    status: 'Em desenvolvimento',
    image: '/projects/enem-wiki.jpg',
    focus: '62% 50%',
    tone: '#16324f',
  },
  {
    slug: 'rachamais',
    name: 'RachaMais',
    display: 'Racha\nMais',
    kind: 'Produto próprio · iOS',
    year: '2026',
    role: 'Full Stack / Mobile',
    desc:
      'App na App Store para dividir despesas em grupo: divisão igual, por valor ou %, simplificação de dívidas e acerto via PIX. React Native/Expo e API em Python (FastAPI) na Cloudflare.',
    tags: ['React Native', 'Expo', 'Python', 'Cloudflare'],
    url: 'rachamais.com.br',
    image: '/projects/rachamais.jpg',
    focus: '75% 50%',
    tone: '#14532d',
  },
  {
    slug: 'tracknme',
    name: "Track'nMe",
    display: "Track'nMe",
    kind: 'Sistema',
    year: '2021',
    role: 'Front-end',
    desc:
      'Front-end do painel de rastreamento veicular: mapas em tempo real, histórico de rotas, alertas e gestão de frota.',
    tags: ['React', 'Redux', 'TypeScript'],
    image: '/projects/tracknme.jpg',
    focus: '78% 50%',
    tone: '#102436',
  },
];

export const ME = {
  name: 'Mateus Pires',
  role: 'Desenvolvedor Full Stack',
  city: 'Brasília · DF',
  photo: '/me.jpg',
  resume: '/curriculo.pdf',
  short:
    'Mais de 7 anos construindo produtos web do front ao back. Fui dev principal do STJD e da ANRESF, e hoje construo produtos com IA, como a Tinli e a Movitre.',
};

export const CONTACT = [
  { label: 'Email', value: 'mateus.dev.ti@gmail.com', href: 'mailto:mateus.dev.ti@gmail.com' },
  { label: 'LinkedIn', value: '/in/mateussilveirapires', href: 'https://www.linkedin.com/in/mateussilveirapires/' },
  { label: 'GitHub', value: '@mateusdeve', href: 'https://github.com/mateusdeve' },
  { label: 'Instagram', value: '@mateuzzp', href: 'https://instagram.com/mateuzzp' },
];

/** Página de links da bio, na raiz do domínio. */
export const BIO_URL = 'https://mateuzzp.com';
