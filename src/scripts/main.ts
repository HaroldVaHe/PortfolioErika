import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

const html = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- scroll suave (Lenis) ---------- */

const lenis = reduceMotion
  ? null
  : new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- cabecera ---------- */

const header = document.querySelector<HTMLElement>("[data-header]");
const headerOffset = () => (header?.offsetHeight ?? 0) + 14;

const syncHeader = () =>
  header?.classList.toggle("is-scrolled", window.scrollY > 8);

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

/* ---------- enlaces internos ---------- */

const focusTarget = (target: HTMLElement) => {
  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }
  target.focus({ preventScroll: true });
};

document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    const target = document.querySelector<HTMLElement>(hash);
    if (!target) return;

    event.preventDefault();

    // El foco se mueve de inmediato: el desplazamiento puede ser lento.
    history.pushState(null, "", hash);
    focusTarget(target);

    if (lenis) {
      // Lenis ya respeta el scroll-margin-top de la sección.
      lenis.scrollTo(target, { duration: 1.2 });
    } else {
      const top =
        target.getBoundingClientRect().top + window.scrollY - headerOffset();
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    }
  });
});

/* ---------- animaciones ---------- */

const reveals = gsap.utils.toArray<HTMLElement>(".reveal");
const heroItems = gsap.utils.toArray<HTMLElement>("[data-hero-copy] > *");
const heroImage = document.querySelector<HTMLImageElement>("[data-hero-image]");

if (reduceMotion) {
  html.classList.add("reveal-ready");
} else {
  // Estado inicial antes de ceder el control a GSAP.
  gsap.set(reveals, { opacity: 0, y: 24 });
  gsap.set(heroItems, { opacity: 0, y: 18 });
  if (heroImage) gsap.set(heroImage, { scale: 1.045 });
  html.classList.add("reveal-ready");

  if (heroItems.length) {
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro.to(
      heroItems,
      { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 },
      0
    );
    if (heroImage) {
      intro.to(heroImage, { scale: 1, duration: 1.6, ease: "power2.out" }, 0.1);
    }
  }

  reveals.forEach((element) => {
    gsap.to(element, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: {
        trigger: element,
        start: "top 88%",
        once: true,
      },
    });
  });
}

// Las fuentes y las imágenes pueden cambiar la altura de la página.
window.addEventListener("load", () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());

/* ---------- visor de imágenes ---------- */

const dialog = document.getElementById("lightbox") as HTMLDialogElement | null;
const triggers = Array.from(document.querySelectorAll<HTMLButtonElement>(".work-open"));

if (dialog && triggers.length) {
  const image = dialog.querySelector<HTMLImageElement>(".lightbox-img")!;
  const caption = dialog.querySelector<HTMLElement>("#lightbox-caption")!;
  const counter = dialog.querySelector<HTMLElement>("[data-count]")!;
  const prevButton = dialog.querySelector<HTMLButtonElement>("[data-prev]")!;
  const nextButton = dialog.querySelector<HTMLButtonElement>("[data-next]")!;
  const closeButton = dialog.querySelector<HTMLButtonElement>("[data-close]")!;

  let index = 0;
  let returnFocus: HTMLElement | null = null;

  const pad = (value: number) => String(value).padStart(2, "0");

  const preload = (position: number) => {
    const trigger = triggers[position];
    if (!trigger?.dataset.full) return;
    const preloader = new Image();
    preloader.src = trigger.dataset.full;
  };

  const render = (position: number, animate = false) => {
    index = (position + triggers.length) % triggers.length;
    const trigger = triggers[index];
    const title = trigger.dataset.title ?? "";

    image.src = trigger.dataset.full ?? "";
    image.alt = `${title} — fotografía de Erika Alba`;
    caption.textContent = title;
    counter.textContent = `${pad(index + 1)} / ${pad(triggers.length)}`;

    if (animate && !reduceMotion) {
      gsap.fromTo(
        image,
        { opacity: 0.25 },
        { opacity: 1, duration: 0.3, ease: "power1.out", overwrite: true }
      );
    }

    preload(index + 1);
    preload(index - 1);
  };

  const open = (position: number) => {
    returnFocus = document.activeElement as HTMLElement | null;
    render(position);
    document.body.classList.add("no-scroll");
    lenis?.stop();
    dialog.showModal();
    closeButton.focus();

    if (!reduceMotion) {
      gsap.fromTo(
        dialog,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: "power2.out", overwrite: true }
      );
      gsap.fromTo(
        image,
        { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.5, ease: "power3.out", overwrite: true }
      );
    }
  };

  const close = () => dialog.close();

  triggers.forEach((trigger, position) => {
    trigger.addEventListener("click", () => open(position));
  });

  prevButton.addEventListener("click", () => render(index - 1, true));
  nextButton.addEventListener("click", () => render(index + 1, true));
  closeButton.addEventListener("click", close);

  // Clic en el fondo del visor.
  dialog.addEventListener("click", (event) => {
    if (
      event.target === dialog ||
      (event.target as HTMLElement).classList.contains("lightbox-stage")
    ) {
      close();
    }
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      render(index + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      render(index - 1, true);
    }
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("no-scroll");
    lenis?.start();
    image.src =
      "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
    if (!reduceMotion) {
      gsap.set(dialog, { clearProps: "opacity" });
      gsap.set(image, { clearProps: "opacity,transform" });
    }
    if (returnFocus && typeof returnFocus.focus === "function") {
      returnFocus.focus({ preventScroll: true });
    }
  });

  // Deslizar con el dedo.
  let startX = 0;
  let startY = 0;

  dialog.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.changedTouches[0];
      startX = touch.clientX;
      startY = touch.clientY;
    },
    { passive: true }
  );

  dialog.addEventListener(
    "touchend",
    (event) => {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        render(index + (dx < 0 ? 1 : -1), true);
      }
    },
    { passive: true }
  );
}
