import manifest from "./manifest.json";

export interface Variant {
  width: number;
  height: number;
  webp: string;
  jpg?: string;
  jpg_kb?: number;
  webp_kb?: number;
  quality?: number;
}

export interface Work {
  slug: string;
  title: string;
  alt: string;
  /** Medidas del original. */
  width: number;
  height: number;
  variants: Variant[];
  /** La variante más grande disponible, para el visor. */
  full: Variant;
  /** Variante con respaldo JPEG para navegadores antiguos. */
  fallback: Variant;
}

/**
 * Los títulos son editoriales: el archivo original solo define el slug.
 * El orden de este objeto es el orden visible: la primera imagen (atardecer)
 * ocupa el hero y el resto continúa en la cuadrícula.
 * Para añadir una foto: genera las versiones con scripts/build-images.py,
 * súmala al manifiesto y agrega su título aquí.
 */
const TITLES: Record<string, string> = {
  atardecer: "Atardecer",
  iceland: "Islandia",
  barbosa: "Barbosa",
  arcoiris: "Arcoíris",
  "animal-amazonas": "Animal del Amazonas",
  puente: "Puente",
  luna: "Luna",
  flores: "Flores",
  nubes: "Nubes",
  "hojas-de-loto": "Hojas de loto",
  otono: "Otoño",
  monis: "Monos",
  pollos: "Pollos",
};

const entries = manifest as Record<
  string,
  { width: number; height: number; variants: Variant[] }
>;

export const works: Work[] = Object.entries(TITLES)
  .filter(([slug]) => entries[slug])
  .map(([slug, title]) => {
    const entry = entries[slug];
    const variants = entry.variants;
    const fallback = variants.find((variant) => variant.jpg) ?? variants[variants.length - 1];

    return {
      slug,
      title,
      alt: `${title} — fotografía de Erika Alba`,
      width: entry.width,
      height: entry.height,
      variants,
      full: variants[variants.length - 1],
      fallback,
    };
  });

/** El retrato se usa en «Sobre mí» y no forma parte de la galería. */
export const portrait = {
  webp: [
    { src: "/assets/img/retrato-640.webp", width: 640 },
    { src: "/assets/img/retrato-760.webp", width: 760 },
  ],
  fallback: { src: "/assets/img/retrato-760.jpg", width: 760, height: 760 },
};

export const heroWork = works.find((work) => work.slug === "atardecer")!;
export const gridWorks = works.filter((work) => work.slug !== "atardecer");
