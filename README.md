# Portafolio — Erika Alba

Sitio estático construido con **Astro 7 + GSAP + Lenis**, publicado en
**[erika-alba.vercel.app](https://erika-alba.vercel.app/)**.

- 13 fotografías + retrato, optimizadas en WebP con respaldo JPEG y variantes por tamaño.
- Scroll suave con Lenis y animaciones de entrada con GSAP (`ScrollTrigger`), respetando
  `prefers-reduced-motion`.
- Componentes de Astro, un solo documento final y cero dependencias de runtime externas.
- Visor de imágenes accesible (teclado, botones y gesto táctil).
- Metadatos, Open Graph, datos estructurados, `robots.txt` y `sitemap.xml`.

## Requisitos

- Node.js **22.23.4 o superior** (Astro 7 no arranca con versiones anteriores).
- npm.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run preview  # sirve dist/
```

> En Astro 7 `preview` corre en segundo plano. Se detiene con `npx astro preview stop`
> y su estado se consulta con `npx astro preview status`.

## Estructura

```
astro.config.mjs          Configuración de Astro (incluye la URL del sitio)
package.json              Astro, GSAP y Lenis
public/
  assets/img/             Imágenes optimizadas (las genera scripts/build-images.py)
  assets/fonts/           Instrument Serif (woff2 local)
  assets/og.jpg           Imagen para compartir (1200 × 630)
  assets/favicon-32.png, apple-touch-icon.png, icon-512.png
  robots.txt
  sitemap.xml
src/
  pages/index.astro       Página única
  layouts/BaseLayout.astro  <head>, metadatos, JSON-LD y carga del JS
  components/             Header, Hero, Statement, WorkGrid, WorkItem, About,
                          Contact, Footer y Lightbox
  data/works.ts           Títulos y orden del trabajo
  data/manifest.json      Medidas y variantes de cada imagen (generado)
  scripts/main.ts         Lenis + GSAP + visor
  styles/global.css       Estilos
scripts/build-images.py   Genera las versiones optimizadas desde img/
img/                      Originales (no se despliegan)
vercel.json               Cabeceras y caché
```

## Animación y scroll

- `src/scripts/main.ts` inicializa **Lenis** y lo sincroniza con el ticker de GSAP y con
  `ScrollTrigger`.
- El hero entra con una línea de tiempo corta; las secciones y las fotos aparecen al
  hacer scroll (`opacity` + `translateY`).
- El visor detiene Lenis mientras está abierto y lo reanuda al cerrar.
- Con `prefers-reduced-motion: reduce` no se carga Lenis ni se ocultan elementos: todo
  queda visible y el desplazamiento es nativo.
- Sin JavaScript también se ve todo el contenido (el estado oculto solo se aplica cuando
  el script de animación arranca).

## Editar contenido

- **Títulos y orden del trabajo:** `src/data/works.ts` (el orden del objeto `TITLES` es el
  orden de la galería). El slug debe coincidir con la clave del manifiesto.
- **Textos:** `src/components/Hero.astro`, `Statement.astro`, `About.astro` y `Contact.astro`.
- **Correo y redes:** `src/components/Contact.astro` y el JSON-LD en `src/layouts/BaseLayout.astro`.
- **Imágenes nuevas:**
  1. Guardar el original en `img/`.
  2. Añadirlo al diccionario `FILES` de `scripts/build-images.py`.
  3. Ejecutar `python3 scripts/build-images.py` (requiere `pip install Pillow`). Actualiza
     `public/assets/img/` y `src/data/manifest.json`.
  4. Añadir el título en `src/data/works.ts`.

  El visor usa la variante más grande (`full`) y la rejilla sirve el `srcset` completo.

## Desplegar en Vercel

El proyecto ya está desplegado y vinculado al proyecto `erika-alba` de Vercel.

**Opción A — repositorio de GitHub (recomendada para deploys automáticos)**

1. Subir el proyecto. Vercel detecta Astro automáticamente:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Node: 22.x
2. En Vercel: *Add New → Project → Import Git Repository*.

**Opción B — CLI**

```bash
npx vercel login
npx vercel deploy --prod --yes --verify
```

El archivo `.vercelignore` excluye `/img/`, `/scripts/`, `/dist/`, `node_modules/` y los PDF,
así que los originales de 28 MB y el documento personal no se suben. Los patrones están
anclados a la raíz para no excluir por error `src/scripts/` ni `public/assets/img/`.

## Dominio y metadatos

La URL de producción es `https://erika-alba.vercel.app`. Si se cambia de dominio, actualizar:

- `astro.config.mjs` → `site` (de ahí salen canonical, Open Graph y JSON-LD).
- `public/robots.txt` → línea `Sitemap:`.
- `public/sitemap.xml` → `<loc>`.

## Rendimiento verificado

- Lighthouse en producción: **100** en rendimiento, accesibilidad, buenas prácticas y SEO.
- FCP 0,9 s · LCP 1,6 s · TBT 0 ms · CLS 0 (emulación móvil de Lighthouse).
- Peso inicial ~1,1 MB en escritorio 1x; ~1,8 MB en móvil DPR 3. Cada visita descarga solo
  la variante que corresponde a su pantalla.
- axe-core: 0 violaciones (incluido el visor abierto).

## Notas

- `img/MMSE_Einmalige Vollmacht zur Warenabholung.pdf` no tiene relación con el portafolio:
  está excluido del deploy y del repositorio (`.gitignore`).
- El retrato de «Sobre mí» se sirve desde `public/assets/img/retrato-*`.
- Los originales se conservan en `img/` como fuente, pero nunca se publican.
