"use client";

import Link from "next/link";
import { useState, useEffect, useRef, type ReactNode } from "react";
import type { ProductCondition, ProductStatus } from "@/types";
import {
  buildFallbackCover,
  campusLabel,
  conditionLabel,
  formatCurrency,
  normalizeProductCover,
  productCategory,
  productSeller,
  statusLabel,
  type ProductRecord,
  type UserRecord,
} from "@/lib/marketplace";

type IconName =
  | "search"
  | "bell"
  | "user"
  | "menu"
  | "filter"
  | "location"
  | "arrow-left"
  | "arrow-right"
  | "heart"
  | "star"
  | "shield"
  | "handshake"
  | "school"
  | "upload"
  | "camera"
  | "trash"
  | "ban"
  | "check"
  | "plus"
  | "close"
  | "chevron-right"
  | "logout"
  | "alert";

const iconPaths: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.65 16.65 21 21" />
    </>
  ),
  bell: (
    <>
      <path d="M7 17h10l-1-2V11a4 4 0 1 0-8 0v4l-1 2Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c1.5-4 4-6 7-6s5.5 2 7 6" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  filter: <path d="M4 6h16l-6 7v5l-4 2v-7L4 6Z" />,
  location: (
    <>
      <path d="M12 21s5-4.5 5-9a5 5 0 1 0-10 0c0 4.5 5 9 5 9Z" />
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  "arrow-left": <path d="M14 6 8 12l6 6" />,
  "arrow-right": <path d="M10 6 16 12l-6 6" />,
  heart: <path d="M12 20s-7-4.3-9.2-8.7C1 8 3 5 6 5c1.8 0 3.3 1 4 2.2C10.7 6 12.2 5 14 5c3 0 5 3 3.2 6.3C19 15.7 12 20 12 20Z" />,
  star: <path d="m12 4 2.6 5.2 5.8.8-4.2 4.1 1 5.8L12 17l-5.2 2.9 1-5.8-4.2-4.1 5.8-.8L12 4Z" />,
  shield: (
    <>
      <path d="M12 3 18 5v5c0 4.4-2.7 8.4-6 10-3.3-1.6-6-5.6-6-10V5l6-2Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  handshake: (
    <>
      <path d="M8 13 5 10c-.7-.7-.7-1.8 0-2.5l1.2-1.2c.8-.8 2-.8 2.8 0L12 9" />
      <path d="m16 13 3-3c.7-.7.7-1.8 0-2.5l-1.2-1.2c-.8-.8-2-.8-2.8 0L12 9" />
      <path d="M7 15c1.6 1.6 3.3 2.4 5 2.4 1.7 0 3.4-.8 5-2.4" />
    </>
  ),
  school: (
    <>
      <path d="M4 10 12 6l8 4-8 4-8-4Z" />
      <path d="M6 11v4c0 1.5 2.7 3 6 3s6-1.5 6-3v-4" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M5 20h14" />
    </>
  ),
  camera: (
    <>
      <path d="M7 7h2l1.5-2h3L15 7h2a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="M7 7l1 12h8l1-12" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="m8 8 8 8" />
    </>
  ),
  check: <path d="m5 13 4 4L19 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </>
  ),
  "chevron-right": <path d="m9 6 6 6-6 6" />,
  logout: (
    <>
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M14 8l4 4-4 4" />
      <path d="M18 12H10" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4 2 20h20L12 4Z" />
      <path d="M12 9v4" />
      <path d="M12 16h.01" />
    </>
  ),
};

export function Icon({ name, className, label }: { name: IconName; className?: string; label?: string }) {
  return (
    <span className={`icon ${className ?? ""}`} aria-hidden={label ? undefined : true} aria-label={label}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {iconPaths[name]}
      </svg>
    </span>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link className="brand" href="/">
      <span className="brand__mark">{compact ? "U" : "UFC"}</span>
      <span>Marketplace UFC</span>
    </Link>
  );
}

export function SiteHeader({ active = "home", admin = false }: { active?: string; admin?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close drawer on resize above mobile breakpoint
  useEffect(() => {
    function handleResize() {
      if (window.innerWidth > 980) setMobileOpen(false);
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Prevent body scroll when drawer open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const navLinks = admin ? (
    <>
      <Link className={`site-nav__link ${active === "dashboard" ? "is-active" : ""}`} href="/admin" onClick={() => setMobileOpen(false)}>
        Painel
      </Link>
      <Link className={`site-nav__link ${active === "reports" ? "is-active" : ""}`} href="/admin#reports" onClick={() => setMobileOpen(false)}>
        Relatórios
      </Link>
    </>
  ) : (
    <>
      <Link className={`site-nav__link ${active === "home" ? "is-active" : ""}`} href="/" onClick={() => setMobileOpen(false)}>
        Início
      </Link>
      <Link className={`site-nav__link ${active === "products" ? "is-active" : ""}`} href="/products" onClick={() => setMobileOpen(false)}>
        Anúncios
      </Link>
      <Link className={`site-nav__link ${active === "create" ? "is-active" : ""}`} href="/create-product" onClick={() => setMobileOpen(false)}>
        Anunciar
      </Link>
      <Link className={`site-nav__link ${active === "profile" ? "is-active" : ""}`} href="/profile" onClick={() => setMobileOpen(false)}>
        Perfil
      </Link>
    </>
  );

  const actionButtons = admin ? (
    <div className="site-actions">
      <Link className="button button--soft" href="/profile" aria-label="Meu perfil">
        <Icon name="user" />
      </Link>
    </div>
  ) : (
    <div className="site-actions">
      <Link className="button button--secondary" href="/login" style={{ borderColor: "rgba(255,255,255,0.2)", color: "#fff" }}>
        Entrar
      </Link>
      <Link className="button button--primary" href="/register">
        Cadastrar
      </Link>
      <Link className="button button--soft" href="/profile" aria-label="Meu perfil" style={{ background: "rgba(255,255,255,0.08)", color: "#fff", borderColor: "rgba(255,255,255,0.08)" }}>
        <Icon name="user" />
      </Link>
    </div>
  );

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Brand compact={admin} />

          {!admin && (
            <label className="searchbar" aria-label="Pesquisar produtos">
              <Icon name="search" />
              <input placeholder="Pesquisar livros, eletrônicos, materiais..." />
            </label>
          )}

          <nav className="site-nav" aria-label={admin ? "Navegação administrativa" : "Navegação principal"}>
            {navLinks}
          </nav>

          {actionButtons}

          <button
            className="menu-toggle"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
            type="button"
          >
            <Icon name="menu" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mobile-overlay is-open" onClick={() => setMobileOpen(false)} aria-hidden="true" />
      )}
      <div className={`mobile-drawer ${mobileOpen ? "is-open" : ""}`}>
        <button className="mobile-drawer__close" onClick={() => setMobileOpen(false)} aria-label="Fechar menu" type="button">
          <Icon name="close" />
        </button>
        <nav className="site-nav" aria-label="Menu mobile">
          {navLinks}
        </nav>
        {actionButtons}
      </div>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="page-footer">
      <div className="container page-footer__inner">
        <div>
          <div className="page-footer__brand">Marketplace UFC</div>
          <div className="muted">© 2026 Universidade Federal do Ceará — Marketplace Acadêmico</div>
        </div>
        <nav className="page-footer__links" aria-label="Rodapé">
          <Link href="/legal#terms">Termos de Uso</Link>
          <Link href="/legal#privacy">Privacidade</Link>
          <Link href="/profile">Contatos UFC</Link>
          <Link href="/legal">Sobre a Plataforma</Link>
        </nav>
      </div>
    </footer>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="content__header">
      <div>
        {eyebrow ? <p className="section-title">{eyebrow}</p> : null}
        <h2 style={{ margin: 0, color: "var(--primary)", fontSize: "1.7rem", fontWeight: 800 }}>{title}</h2>
        {description ? <p style={{ margin: "4px 0 0", color: "var(--on-surface-variant)" }}>{description}</p> : null}
      </div>
      {action ? <div className="toolbar">{action}</div> : null}
    </div>
  );
}

export function Badge({
  children,
  tone = "active",
}: {
  children: ReactNode;
  tone?: "active" | "sold" | "paused" | "new" | "glass" | "condition";
}) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className ?? ""}`}>{children}</section>;
}

export function ProductCard({ product }: { product: ProductRecord }) {
  const image = normalizeProductCover(product);
  const seller = productSeller(product);

  return (
    <Link className="product-card" href={`/products/${product.id}`}>
      <div className="product-card__media" style={{ backgroundImage: `url("${image}")` }}>
        <span style={{ position: "absolute", top: 10, right: 10 }}>
          <Badge tone="glass">{statusLabel(product.status)}</Badge>
        </span>
      </div>
      <div className="product-card__content">
        <h3 className="product-card__title">{product.title}</h3>
        <div className="product-card__price">{formatCurrency(product.price)}</div>
        <div className="product-card__footer">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <Icon name="location" />
            {campusLabel(product.campus)}
          </span>
          <Badge tone={product.condition === "NOVO" ? "new" : product.condition === "SEMI_NOVO" ? "active" : "condition"}>
            {conditionLabel(product.condition)}
          </Badge>
        </div>
        {seller ? <p className="muted" style={{ marginTop: 10, marginBottom: 0, fontSize: "0.85rem" }}>Vendedor: {seller.name}</p> : null}
        <p className="muted" style={{ marginTop: 4, marginBottom: 0, fontSize: "0.85rem" }}>Categoria: {productCategory(product)}</p>
      </div>
    </Link>
  );
}

export function ProductVisual({
  title,
  artwork,
  status,
  condition,
  price,
}: {
  title: string;
  artwork: string;
  status: ProductStatus;
  condition: ProductCondition;
  price: number;
}) {
  return (
    <div className="detail-gallery">
      <div className="detail-gallery__hero" style={{ backgroundImage: `url("${artwork}")` }} title={title}>
        <div style={{ position: "absolute", top: 16, left: 16 }}>
          <Badge tone="glass">{statusLabel(status)}</Badge>
        </div>
        <div style={{ position: "absolute", bottom: 16, left: 16, display: "grid", gap: 8 }}>
          <Badge tone="glass">{conditionLabel(condition)}</Badge>
          <span className="pill" style={{ background: "rgba(255,255,255,0.95)" }}>
            {formatCurrency(price)}
          </span>
        </div>
      </div>
      <div className="detail-gallery__thumbs">
        {[artwork, artwork, artwork, artwork].map((thumb, index) => (
          <div key={index} className="thumb" style={{ backgroundImage: `url("${thumb}")` }} />
        ))}
      </div>
    </div>
  );
}

export function UserAvatar({ user, size = 64 }: { user: UserRecord | null; size?: number }) {
  const initials = user?.name
    ?.split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2) || "U";

  return user?.avatar_url ? (
    <img
      className="avatar"
      style={{ width: size, height: size }}
      src={user.avatar_url}
      alt={user.name}
    />
  ) : (
    <div
      className="seller-card__avatar"
      style={{ width: size, height: size, borderRadius: Math.max(12, size / 5) }}
    >
      {initials}
    </div>
  );
}

export function FallbackCover({ title }: { title: string }) {
  const cover = buildFallbackCover(title);
  return <img src={cover} alt={title} />;
}
