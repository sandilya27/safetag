"use client";

import { Suspense, useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { contact, megaGroups, serviceHref, services } from "@/lib/content";
import { useChat } from "./chat-context";
import { Logo } from "./logo";

const NAV = [
  ["Industries", "/industries"],
  ["Laboratories", "/laboratories"],
  ["Certifications", "/certifications"],
  ["Projects", "/projects"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

const MOBILE_COMPANY = [...NAV, ["Careers", "/careers"], ["News & Insights", "/news"], ["FAQ", "/faq"]] as const;

const navItem = "flex h-9 items-center rounded px-2.5 text-[14.5px] font-semibold whitespace-nowrap no-underline transition-colors duration-150 min-[1360px]:px-3.5";
const navLink = `${navItem} text-green-800 hover:bg-green-200 hover:text-ink`;
const activeLink = `${navItem} bg-green-800 text-white hover:text-white`;

/** Phone icon that shows SAFETAG's number, as a call link, when pressed. */
function PhoneReveal({ className = "", numberClass }: { className?: string; numberClass?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`items-center gap-3 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Hide phone number" : "Show phone number"}
        aria-expanded={open}
        aria-controls={id}
        className="flex size-11 flex-none cursor-pointer items-center justify-center rounded border border-green-200 bg-green-50 text-green-800 hover:bg-green-200"
      >
        <Phone className="size-[18px]" />
      </button>
      <span id={id} hidden={!open} className={numberClass}>
        <a href={contact.phoneHref} className="font-mono text-sm font-medium whitespace-nowrap text-ink no-underline hover:text-green-700">
          {contact.phone}
        </a>
      </span>
    </div>
  );
}

function NavLinks({ onEnter }: { onEnter: () => void }) {
  const path = usePathname();
  return NAV.map(([label, href]) => {
    const on = path === href || path.startsWith(`${href}/`);
    return (
      <Link key={label} href={href} aria-current={on ? "page" : undefined} className={on ? activeLink : navLink} onMouseEnter={onEnter}>
        {label}
      </Link>
    );
  });
}

/**
 * Fixed header. Full navigation with the services mega-menu from 1180px; below that,
 * a menu button opens a full-height drawer.
 */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [nav, setNav] = useState(false);
  const { setOpen: setChat } = useChat();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll behind the open drawer.
  useEffect(() => {
    if (!nav) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [nav]);

  const solid = scrolled || mega || nav;
  const closeAll = () => {
    setNav(false);
    setMega(false);
  };
  const fallbackLinks = NAV.map(([label, href]) => (
    <Link key={label} href={href} className={navLink}>
      {label}
    </Link>
  ));

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b transition-[background,border-color] duration-200"
      style={{ background: solid ? "#FFFFFF" : "rgba(250,251,250,0)", borderColor: solid ? "#DADFDD" : "transparent" }}
      onMouseLeave={() => mega && setMega(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") closeAll();
      }}
    >
      <div className="mx-auto flex h-18 max-w-[1360px] items-center gap-3 pl-[max(clamp(20px,3vw,40px),env(safe-area-inset-left))] pr-[max(clamp(20px,3vw,40px),env(safe-area-inset-right))] sm:gap-8">
        <Link href="/" aria-label="SAFETAG home" className="flex flex-none" onClick={closeAll}>
          <Logo className="h-[38px] w-auto" />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-0.5 rounded-md border border-green-200 bg-green-50 p-1 min-[1180px]:flex">
          <button
            type="button"
            onMouseEnter={() => setMega(true)}
            onClick={() => setMega(!mega)}
            aria-expanded={mega}
            aria-controls="mega"
            className={`${navLink} cursor-pointer gap-1.5 border-0 ${mega ? "bg-green-200" : "bg-transparent"}`}
          >
            Services
            <ChevronDown className="size-3.5 transition-transform duration-200" style={{ transform: `rotate(${mega ? 180 : 0}deg)` }} />
          </button>
          <Suspense fallback={fallbackLinks}>
            <NavLinks onEnter={() => mega && setMega(false)} />
          </Suspense>
        </nav>
        <div className="ms-auto flex items-center gap-2">
          {/* Reversed so the button stays put: the number opens beside it, or under it where the menu leaves no room. */}
          <PhoneReveal
            className="relative hidden flex-row-reverse min-[1180px]:flex"
            numberClass="max-[1359px]:absolute max-[1359px]:end-0 max-[1359px]:top-full max-[1359px]:mt-2 max-[1359px]:rounded max-[1359px]:border max-[1359px]:border-grey-200 max-[1359px]:bg-white max-[1359px]:px-4 max-[1359px]:py-3"
          />
          <Link
            href="/request-a-quote"
            onClick={closeAll}
            className="flex h-11 items-center gap-2 rounded bg-green-500 px-3.5 text-[15px] font-semibold whitespace-nowrap text-ink no-underline transition-colors duration-150 hover:bg-green-600 hover:text-ink active:bg-green-650 sm:px-[18px]"
          >
            <span><span className="max-[359px]:hidden">Request a </span>Quote</span>
          </Link>
          <button
            type="button"
            onClick={() => setNav(!nav)}
            aria-label={nav ? "Close menu" : "Open menu"}
            aria-expanded={nav}
            aria-controls="drawer"
            className="flex size-11 cursor-pointer items-center justify-center rounded border border-grey-200 bg-white min-[1180px]:hidden"
          >
            {nav ? <X className="size-5 text-ink" /> : <Menu className="size-5 text-ink" />}
          </button>
        </div>
      </div>

      {mega && (
        <div id="mega" className="hidden border-t border-grey-200 bg-white shadow-[0_8px_24px_rgb(11_15_14/.12)] min-[1180px]:block">
          <div className="mx-auto grid max-w-[1360px] grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.1fr)] gap-8 pl-[max(clamp(20px,3vw,40px),env(safe-area-inset-left))] pr-[max(clamp(20px,3vw,40px),env(safe-area-inset-right))] pt-8 pb-9">
            {megaGroups.map((g) => (
              <div key={g.title} className="flex flex-col gap-1.5">
                <div className="label-mono px-2.5 pb-2 uppercase">{g.title}</div>
                {g.items.map((s) => (
                  <Link
                    key={s.title}
                    href={serviceHref(s)}
                    onClick={closeAll}
                    className="flex items-center gap-3 rounded px-2.5 py-[9px] text-[15px] font-medium text-ink no-underline hover:bg-green-50 hover:text-green-800"
                  >
                    <s.icon className="size-5 flex-none text-green-700" />
                    {s.title}
                  </Link>
                ))}
              </div>
            ))}
            <div data-surface="inverse" className="flex flex-col gap-3 rounded-md bg-ink p-6 text-white">
              <div className="font-mono text-[11.5px] font-semibold tracking-[.08em] text-green-500">NOT SURE WHERE TO START?</div>
              <div className="display-92 text-[22px] leading-[1.2] font-bold">Describe your equipment and we will recommend the right service.</div>
              <div className="mt-auto flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setChat(true);
                    setMega(false);
                  }}
                  className="h-11 cursor-pointer rounded border-[1.5px] border-white bg-transparent px-4 text-sm font-semibold text-white hover:bg-grey-800"
                >
                  Ask Kunna
                </button>
                <Link href="/services" onClick={closeAll} className="flex h-11 items-center rounded bg-green-500 px-4 text-sm font-semibold text-ink no-underline hover:bg-green-400 hover:text-ink">
                  All services
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {nav && (
        <div id="drawer" className="fixed inset-x-0 top-18 bottom-0 flex flex-col overflow-auto overscroll-contain bg-white pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pl-[max(20px,env(safe-area-inset-left))] pr-[max(20px,env(safe-area-inset-right))] min-[1180px]:hidden">
          <div className="label-mono py-3 text-green-700">SERVICES</div>
          {services.map((s) => (
            <Link key={s.title} href={serviceHref(s)} onClick={closeAll} className="flex min-h-12 items-center gap-3 border-b border-grey-100 text-base font-medium text-ink no-underline">
              <s.icon className="size-5 flex-none text-green-700" />
              {s.title}
            </Link>
          ))}
          <div className="label-mono pt-6 pb-3 text-green-700">COMPANY</div>
          {MOBILE_COMPANY.map(([label, href]) => (
            <Link key={label} href={href} onClick={closeAll} className="flex min-h-12 items-center border-b border-grey-100 text-lg font-semibold text-ink no-underline">
              {label}
            </Link>
          ))}
          <PhoneReveal className="mt-5 flex" />
        </div>
      )}
    </header>
  );
}
