export const WA_NUMBER = "5521977449354";
export const WA_DISPLAY = "(21) 97744-9354";
export const ADDRESS = "Av. Frei Vicente Bocard, 23, Reta Velha, Esperança, Itaboraí - RJ";
export const INSTAGRAM = "https://www.instagram.com/barbeariadofg";

export const MSG = {
  geral: "Olá, Fábio! Vim pelo site e quero agendar um horário.",
  clube: "Olá, Fábio! Vim pelo site e quero ser avisado quando o Clube FG lançar.",
  preco: "Olá, Fábio! Vim pelo site e queria saber o valor de um serviço.",
};

export const serviceMsg = (name: string) =>
  `Olá, Fábio! Vim pelo site e quero agendar: *${name}*. Qual horário você tem?`;

export const waLink = (msg: string = MSG.geral) =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

/** Full address used for map lookups (no "Reta Velha" here: it made Google pick the wrong spot). */
const MAP_QUERY = "Avenida Frei Vicente Bocard, 23 - Esperança, Itaboraí - RJ, Brasil";
/** Opens Google Maps with the route already traced from the visitor's location. */
export const directionsLink = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}&travelmode=driving`;
export const wazeLink = `https://waze.com/ul?q=${encodeURIComponent(MAP_QUERY)}&navigate=yes`;
export const mapsEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=17&hl=pt-BR&output=embed`;

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Day (0=Sunday) and minutes since midnight in America/Sao_Paulo. */
export function spClock(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = Math.max(0, DAYS.indexOf(get("weekday")));
  const mins = Number(get("hour")) * 60 + Number(get("minute"));
  return { day, mins };
}

export type ShopStatus = { open: boolean; tone: "open" | "closing" | "closed"; label: string; short: string };

const OPEN = 8 * 60;
const CLOSE = 20 * 60;

export function getStatus(now: Date): ShopStatus {
  const { day, mins } = spClock(now);
  const workday = day >= 1 && day <= 6;
  if (workday && mins >= OPEN && mins < CLOSE) {
    const left = CLOSE - mins;
    if (left <= 60) return { open: true, tone: "closing", label: `Fecha em ${left} min`, short: `Fecha em ${left} min` };
    return { open: true, tone: "open", label: "Aberto agora · fecha às 20h", short: "Aberto · até 20h" };
  }
  if (workday && mins < OPEN) return { open: false, tone: "closed", label: "Fechado · abre hoje às 8h", short: "Fechado · abre 8h" };
  if (day >= 1 && day <= 5) return { open: false, tone: "closed", label: "Fechado · abre amanhã às 8h", short: "Fechado · amanhã 8h" };
  return { open: false, tone: "closed", label: "Fechado · abre segunda às 8h", short: "Fechado · seg 8h" };
}

export const HOURS = [
  { day: 1, name: "Segunda", hours: "8h – 20h" },
  { day: 2, name: "Terça", hours: "8h – 20h" },
  { day: 3, name: "Quarta", hours: "8h – 20h" },
  { day: 4, name: "Quinta", hours: "8h – 20h" },
  { day: 5, name: "Sexta", hours: "8h – 20h" },
  { day: 6, name: "Sábado", hours: "8h – 20h" },
  { day: 0, name: "Domingo", hours: "Fechado" },
];

export type Service = { name: string; desc: string; span?: string; badge?: string; feature?: boolean };
export type ServiceGroup = { id: string; label: string; chip: string; cols: string; items: Service[] };

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: "cabelo", label: "Cabelo", chip: "Cabelo", cols: "lg:grid-cols-4",
    items: [
      { name: "Disfarçado", desc: "Transição sem marca, do zero ao topo. O carro-chefe da casa.", span: "lg:col-span-2 lg:row-span-3", badge: "CARRO-CHEFE", feature: true },
      { name: "Degradê / Fade", desc: "Fade limpo, na altura que você escolher." },
      { name: "Corte social", desc: "Clássico, alinhado, pronto pro trampo." },
      { name: "Corte na tesoura", desc: "Volume no lugar, acabamento na mão." },
      { name: "Pezinho", desc: "Contorno revisado pra manter o corte em dia." },
      { name: "Risco / Desenho", desc: "Risco reto ou desenho, feito na navalha.", span: "lg:col-span-2" },
    ],
  },
  {
    id: "barba", label: "Barba", chip: "Barba", cols: "lg:grid-cols-5",
    items: [
      { name: "Barba", desc: "Desenho alinhado e contorno feito na navalha.", span: "lg:col-span-2" },
      { name: "Combo corte + barba", desc: "O pacote completo numa sentada só.", span: "lg:col-span-2", badge: "MAIS PEDIDO JUNTO" },
      { name: "Sobrancelha", desc: "Limpeza discreta, sem exagero." },
    ],
  },
  {
    id: "quimica", label: "Química", chip: "Química", cols: "lg:grid-cols-5",
    items: [
      { name: "Pigmentação", desc: "Realça falhas e deixa o corte e a barba mais definidos.", span: "lg:col-span-2" },
      { name: "Platinado", desc: "Descoloração cuidadosa pro loiro gelo." },
      { name: "Luzes", desc: "Mechas pra dar contraste no visual." },
      { name: "Selagem", desc: "Fio alinhado e com menos volume." },
    ],
  },
  {
    id: "kids", label: "Kids", chip: "Kids", cols: "lg:grid-cols-1",
    items: [{ name: "Corte infantil", desc: "Criança é bem-vinda. Ambiente familiar, paciência e capricho.", feature: false }],
  },
];
