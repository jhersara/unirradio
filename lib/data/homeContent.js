// =====================================================================
// DATOS MOCK DEL HOME
// =====================================================================
// Estos arreglos simulan lo que mas adelante vendra del panel
// administrativo (tablas en la base de datos). Cada objeto ya esta
// modelado 1:1 como una futura fila de tabla, para que el dia que se
// conecte la base de datos real, solo haya que reemplazar estas
// constantes por funciones "fetch" (ej: getHeroSlides() desde Supabase)
// sin tener que tocar los componentes que las consumen.
//
// Convenciones:
// - "order"  -> orden de aparicion (lo controla el admin arrastrando)
// - "active" -> permite ocultar un elemento sin borrarlo
// - "isExternal" -> si el enlace es a otra pagina (target=_blank) o a
//                    una seccion/ruta interna del propio sitio
// =====================================================================

export const heroSlides = [
  {
    id: "hs-1",
    image: "https://picsum.photos/id/1011/1200/700",
    title: "En paz me acostaré",
    subtitle: "Un mensaje para tu descanso de esta noche",
    description:
      "Encuentra calma para tu mente y tu espíritu con la palabra de esta semana.",
    buttonLabel: "Escuchar ahora",
    buttonHref: "#emisoras",
    isExternal: false,
    order: 1,
    active: true,
  },
  {
    id: "hs-2",
    image: "https://picsum.photos/id/1025/1200/700",
    title: "Lo que Dios hizo",
    subtitle: "Testimonios que renuevan la fe",
    description:
      "Historias reales de personas que encontraron sanidad y propósito.",
    buttonLabel: "Ver programación",
    buttonHref: "/programacion",
    isExternal: false,
    order: 2,
    active: true,
  },
  {
    id: "hs-3",
    image: "https://picsum.photos/id/1062/1200/700",
    title: "Conectados de regreso a casa",
    subtitle: "Tu compañía en el camino",
    description:
      "Acompáñanos cada tarde con música y palabra mientras vuelves a casa.",
    buttonLabel: "Escuchar en vivo",
    buttonHref: "/radios",
    isExternal: false,
    order: 3,
    active: true,
  },
];

export const emisorasAliadas = [
  {
    id: "em-1",
    name: "+Radio",
    logo: "/radios/radio+Radio.jpeg",
    href: "/",
    isExternal: false,
    order: 1,
    active: true,
  },
  {
    id: "em-2",
    name: "BR Radio y TV",
    logo: "/radios/radioBR.jpeg",
    href: "/",
    isExternal: false,
    order: 2,
    active: true,
  },
  {
    id: "em-3",
    name: "Radio Guía Estéreo",
    logo: "/radios/radioGuia.jpeg",
    href: "/",
    isExternal: false,
    order: 3,
    active: true,
  },
  {
    id: "em-4",
    name: "Radio Kennedy Central",
    logo: "/radios/radioKenedi.jpeg",
    href: "/",
    isExternal: false,
    order: 4,
    active: true,
  },
];

export const programas = [
  {
    id: "pr-1",
    title: "Desafío del Amor",
    cover: "https://picsum.photos/id/1005/500/500",
    href: "/programacion#desafio-del-amor",
    order: 1,
    active: true,
  },
  {
    id: "pr-2",
    title: "Voces de Fe",
    cover: "https://picsum.photos/id/1027/500/500",
    href: "/programacion#voces-de-fe",
    order: 2,
    active: true,
  },
  {
    id: "pr-3",
    title: "Café y Palabra",
    cover: "https://picsum.photos/id/1035/500/500",
    href: "/programacion#cafe-y-palabra",
    order: 3,
    active: true,
  },
  {
    id: "pr-4",
    title: "Generación Viva",
    cover: "https://picsum.photos/id/1041/500/500",
    href: "/programacion#generacion-viva",
    order: 4,
    active: true,
  },
  {
    id: "pr-5",
    title: "Noche de Adoración",
    cover: "https://picsum.photos/id/1050/500/500",
    href: "/programacion#noche-de-adoracion",
    order: 5,
    active: true,
  },
  {
    id: "pr-6",
    title: "Raíces",
    cover: "https://picsum.photos/id/1060/500/500",
    href: "/programacion#raices",
    order: 6,
    active: true,
  },
];

export const top5 = [
  {
    id: "t5-1",
    rank: 1,
    title: "Más allá de la muerte",
    artist: "Mokara",
    cover: "https://picsum.photos/id/1074/400/400",
    order: 1,
  },
  {
    id: "t5-2",
    rank: 2,
    title: "Vestido de blanco",
    artist: "Mokara",
    cover: "https://picsum.photos/id/1084/400/400",
    order: 2,
  },
  {
    id: "t5-3",
    rank: 3,
    title: "No puedo estar sin ti",
    artist: "Raúl Guzmán",
    cover: "https://picsum.photos/id/1080/400/400",
    order: 3,
  },
  {
    id: "t5-4",
    rank: 4,
    title: "El que tiene a Dios",
    artist: "Danilo Ordóñez",
    cover: "https://picsum.photos/id/1069/400/400",
    order: 4,
  },
  {
    id: "t5-5",
    rank: 5,
    title: "Mejor que antes",
    artist: "Raúl Guzmán",
    cover: "https://picsum.photos/id/1082/400/400",
    order: 5,
  },
];

export const footerContent = {
  columns: [
    {
      title: "Portales Aliados",
      links: [
        { label: "IPUC Distrito 28", href: "#", isExternal: true },
        { label: "Eventos", href: "/eventos", isExternal: false },
        { label: "Podcast", href: "/potcast", isExternal: false },
      ],
    },
    {
      title: "Institucional",
      links: [
        { label: "Programación", href: "/programacion", isExternal: false },
        { label: "Contáctanos", href: "/contacto", isExternal: false },
        { label: "Alianzas", href: "/alianzas", isExternal: false },
        { label: "Testimonios", href: "/testimonios", isExternal: false },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Términos y Condiciones", href: "/legal/terminos", isExternal: false },
        { label: "Política de Privacidad", href: "/legal/privacidad", isExternal: false },
        { label: "Política de Cookies", href: "/legal/cookies", isExternal: false },
        { label: "Manual de Ética", href: "/legal/etica", isExternal: false },
      ],
    },
  ],
  socials: [
    { icon: "facebook", href: "#" },
    { icon: "instagram", href: "#" },
    { icon: "youtube", href: "#" },
    { icon: "tiktok", href: "#" },
  ],
};
