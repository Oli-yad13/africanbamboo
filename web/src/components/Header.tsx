"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, type NavItem } from "@/content/site";

/**
 * Fixed header. Light type over any section marked `data-header-dark`
 * (photo heroes, navy chapters), dark type elsewhere; a surface appears
 * once the page has moved; it steps aside while reading down and returns
 * on the way back up.
 */
export function Header() {
  const pathname = usePathname();
  const [overDark, setOverDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const probe = (barRef.current?.offsetHeight ?? 76) / 2;
      const darks = document.querySelectorAll<HTMLElement>("[data-header-dark]");
      let dark = false;
      darks.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom >= probe) dark = true;
      });
      setOverDark(dark);
      setScrolled(y > 8);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 480);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // Close everything on navigation.
  useEffect(() => {
    setOpen(null);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMenu(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const light = overDark && !menu;
  /* Swiss grid: the links sit in ruled cells of one square-cornered strip,
     the Contact cell closing it on the right. Hairlines and a flat ground,
     no rounding, no shadow. */
  const rule = light ? "border-white/35 divide-white/35" : "border-night/20 divide-night/20";
  const ground = light ? "bg-night/25" : "bg-paper/90";
  const cell = "flex h-11 items-center px-4 text-[0.875rem] font-medium tracking-[-0.005em] transition-colors";
  const wrapped = (href: string) => href === "/cop-32";
  const active = (item: NavItem) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[var(--ease-out)] ${hidden && !open && !menu ? "-translate-y-full" : ""}`}
    >
      <div
        ref={barRef}
        className={`transition-colors duration-300 ${light ? "text-paper" : "text-night"}`}
      >
        <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" aria-label="African Bamboo, home" className="relative -m-2 block p-2">
            <Image
              src={light || menu ? "/brand/ab-logo-cropped-white.svg" : "/brand/ab-logo-cropped.svg"}
              alt=""
              width={418}
              height={132}
              preload
              className="h-9 w-auto lg:h-10"
            />
          </Link>

          <div className="flex items-center gap-2 lg:gap-0">
          <nav aria-label="Main" className={`relative hidden items-stretch divide-x border backdrop-blur-xl transition-colors duration-300 lg:flex ${rule} ${ground}`}>
            {nav.map((item) =>
              item.children ? (
                <div
                  key={item.label}
                  className="flex"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(item.label)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}
                >
                  <button
                    type="button"
                    aria-expanded={open === item.label}
                    aria-controls={`menu-${item.label}`}
                    onClick={() => setOpen(open === item.label ? null : item.label)}
                    className={`${cell} gap-2 ${open === item.label ? (light ? "bg-paper text-night" : "bg-night text-paper") : active(item) ? "" : "opacity-80 hover:opacity-100"}`}
                  >
                    {item.label}
                    <svg viewBox="0 0 12 12" aria-hidden="true" className={`size-3 transition-transform duration-300 ${open === item.label ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M6 2v8M2 6h8" />
                    </svg>
                  </button>
                  {/* Under the strip's right edge: a ruled grid, one cell per solution. */}
                  <div
                    id={`menu-${item.label}`}
                    data-open={open === item.label}
                    inert={open !== item.label}
                    className="nav-panel absolute top-full right-0 w-[min(46rem,calc(100vw-2*var(--gutter)))] pt-2"
                  >
                    <ul className="grid grid-cols-3 divide-x divide-night border border-night bg-paper text-night">
                      {item.children.map((c, i) => (
                        <li key={c.href} className="nav-card" style={{ "--i": i } as React.CSSProperties}>
                          <Link
                            href={c.href}
                            className="group flex h-full min-h-[12.5rem] flex-col justify-between gap-8 p-5 transition-colors duration-200 hover:bg-night hover:text-paper focus-visible:bg-night focus-visible:text-paper"
                          >
                            <span className="flex items-start justify-between">
                              <span className="display text-[2.75rem] leading-none tabular-nums">{c.kicker?.slice(-2)}</span>
                              <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1 size-5 transition-transform duration-300 group-hover:-rotate-45" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square">
                                <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" />
                              </svg>
                            </span>
                            <span className="min-h-[5.6rem]">
                              <span className="block text-[0.8125rem] text-mute transition-colors group-hover:text-night-mute group-focus-visible:text-night-mute">Solution</span>
                              <span className="mt-1 block text-[1rem] leading-snug font-medium">{c.label}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active(item) ? "page" : undefined}
                  className={
                    wrapped(item.href)
                      ? `nav-wrapped ${cell} font-semibold`
                      : `${cell} ${active(item) ? "shadow-[inset_0_-2px_0_currentColor]" : "opacity-80 hover:opacity-100"}`
                  }
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

            <Link
              href="/contact-us"
              className={`group hidden h-11 items-center gap-3 border px-4 text-[0.875rem] font-medium transition-colors sm:flex lg:border-l-0 ${light ? "border-paper bg-paper text-night hover:bg-transparent hover:text-paper" : "border-night bg-night text-paper hover:bg-transparent hover:text-night"}`}
            >
              Contact us
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:-rotate-45" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square">
                <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" />
              </svg>
            </Link>
            <button
              type="button"
              aria-expanded={menu}
              aria-controls="mobile-menu"
              onClick={() => setMenu(!menu)}
              className={`relative grid size-11 place-items-center rounded-full lg:hidden ${menu ? "text-paper" : ""}`}
            >
              <span className="sr-only">{menu ? "Close menu" : "Open menu"}</span>
              <span aria-hidden="true" className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ${menu ? "rotate-45" : "-translate-y-[4px]"}`} />
              <span aria-hidden="true" className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ${menu ? "-rotate-45" : "translate-y-[4px]"}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Phone and tablet menu. */}
      <div
        id="mobile-menu"
        hidden={!menu}
        className="on-night fixed inset-0 -z-10 overflow-y-auto pt-[var(--header-h)] lg:hidden"
      >
        <nav aria-label="Main" className="wrap flex min-h-full flex-col pt-6 pb-10">
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.label} className="border-b border-night-line py-4">
                <Link href={item.href} className="display block text-[2rem] leading-tight">
                  {wrapped(item.href) ? <span className="nav-wrapped inline-block px-3 py-0.5">{item.label}</span> : item.label}
                </Link>
                {item.children ? (
                  <ul className="mt-3 flex flex-col gap-1">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} className="flex min-h-11 items-center text-night-mute hover:text-paper">
                          {c.kicker ? `${c.kicker}: ${c.label}` : c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <Link href="/contact-us" className="btn btn-sky mt-10 self-start">
            Contact us
            <span className="btn-arrow">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8h9.5M8.5 3.8 12.7 8l-4.2 4.2" />
              </svg>
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
