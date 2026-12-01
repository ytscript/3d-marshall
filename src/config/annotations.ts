/**
 * Text blocks that appear next to the parts while the headphones explode.
 * Edit freely: `at` is scroll progress (0–1) through the animation.
 */
export type Annotation = {
  id: string;
  /** Scroll progress (0–1) at which the block is fully visible. */
  at: number;
  title: string;
  body: string;
  /** Which gutter the text sits in on wide screens. */
  side: "left" | "right";
  /** Point on the part the leader line ends at (0–1 image coordinates). */
  anchor: { x: number; y: number };
  /** Height of the leader line (0–1 image coords). < 0.5 → text below the line, ≥ 0.5 → text above. */
  labelY: number;
};

export const ANNOTATIONS: Annotation[] = [
  {
    id: "cushions",
    at: 0.2,
    title: "Ear cushions — memory foam",
    body: "Yüz hatlarına göre şekil alan yastıklar. Saatler sonra bile baskı yok.",
    side: "left",
    anchor: { x: 0.445, y: 0.585 },
    labelY: 0.34,
  },
  {
    id: "driver",
    at: 0.45,
    title: "40mm custom driver",
    body: "Özel tasarım dinamik sürücü. Derin, kontrollü bas ve berrak tizler.",
    side: "right",
    anchor: { x: 0.656, y: 0.63 },
    labelY: 0.34,
  },
  {
    id: "anc",
    at: 0.7,
    title: "Hybrid ANC chip",
    body: "İç ve dış mikrofonları birlikte işleyen hibrit aktif gürültü engelleme.",
    side: "left",
    anchor: { x: 0.245, y: 0.7 },
    labelY: 0.86,
  },
  {
    id: "battery",
    at: 0.9,
    title: "40 saat batarya",
    body: "Tek şarjla bir haftalık dinleme. 15 dakikalık şarjla 10 saat.",
    side: "right",
    anchor: { x: 0.822, y: 0.675 },
    labelY: 0.86,
  },
];
