"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, User, X } from "lucide-react";
import { footerNav, primaryNav, siteConfig } from "@/lib/site-config";
import { useCart } from "@/lib/cart-context";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { count } = useCart();
  const accountHref = isAuthenticated ? "/account" : "/login";
  const pathname = usePathname();

  useEffect(() => {
    // Re-checks on every navigation, not just mount: the header lives in
    // the root layout, so it doesn't remount after a login/logout redirect.
    let cancelled = false;
    fetch("/api/session")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setIsAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => {
        // Network hiccup — the header just stays in the logged-out state.
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const under = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const isActive = (item: { href: string; also?: readonly string[] }) =>
    under(item.href) || (item.also ?? []).some(under);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="flex shrink-0 items-center gap-3"
        >
          <Image src="/brand/crest-192.png" alt="" width={44} height={44} priority />
          <span
            aria-hidden="true"
            className="hidden font-display text-base tracking-[0.12em] text-white sm:inline lg:hidden xl:inline"
          >
            New Dragons Rising
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex lg:items-center lg:gap-6">
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "relative py-2 text-sm transition-colors hover:text-white",
                isActive(item) ? "text-white" : "text-text-body",
              )}
            >
              {item.label}
              {isActive(item) && (
                <span aria-hidden="true" className="gold-rule absolute inset-x-0 -bottom-0.5" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href={accountHref}
            aria-label={isAuthenticated ? "My Account" : "Log In"}
            className="hidden text-text-body hover:text-white lg:block"
          >
            <User size={20} />
          </Link>

          <Link
            href="/cart"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
            className="relative text-white lg:text-text-body lg:hover:text-white"
          >
            <ShoppingBag size={21} />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-fill px-1 text-[10px] text-white">
                {count}
              </span>
            )}
          </Link>

          <Link
            href="/trial"
            className="hidden rounded-sm bg-red-fill px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-press sm:block"
          >
            Start Free
          </Link>

          <button
            type="button"
            className="text-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {open && (
        // Positioned against the header, not the viewport: the header's
        // backdrop blur makes it the containing block for fixed children,
        // which would collapse a `fixed inset-0` menu to the header's height.
        <nav
          id="mobile-menu"
          aria-label="Menu"
          className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-white/10 bg-black px-6 pb-24 pt-8 lg:hidden"
        >
          <ul className="space-y-1">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block py-2 font-display text-2xl text-white"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="gold-rule my-8" />

          <div className="grid grid-cols-2 gap-8">
            {footerNav.map((group) => (
              <div key={group.title}>
                <p className="text-xs uppercase tracking-[0.2em] text-red-highlight">{group.title}</p>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="block py-1 text-sm text-text-body"
                        onClick={() => setOpen(false)}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-3">
            <Link
              href="/trial"
              className="rounded-sm bg-red-fill px-4 py-3 text-center font-medium text-white"
              onClick={() => setOpen(false)}
            >
              Start Free
            </Link>
            <Link
              href={accountHref}
              className="rounded-sm border border-white/25 px-4 py-3 text-center text-white"
              onClick={() => setOpen(false)}
            >
              {isAuthenticated ? "My Account" : "Log In"}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
