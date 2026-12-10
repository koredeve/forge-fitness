"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ForgeHimLogo from "./ForgeHimLogo";

function TabIcon({ name }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  };
  switch (name) {
    case "home":
      return (
        <svg {...props}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    case "skills":
      return (
        <svg {...props}>
          <circle cx="12" cy="5" r="2" />
          <path d="M5 10h14" />
          <path d="M12 7v8" />
          <path d="m8 21 4-6 4 6" />
        </svg>
      );
    case "programs":
      return (
        <svg {...props}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8 9h8M8 13h8M8 17h5" />
        </svg>
      );
    case "library":
      return (
        <svg {...props}>
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      );
    case "profile":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" />
        </svg>
      );
    default:
      return null;
  }
}

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, isPro, trialClaimed, openAuthModal, openProModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    if (mobileMenuOpen) setMobileMenuOpen(false);
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const desktopLinks = [
    { href: "/calis", label: "Skills" },
    { href: "/programs", label: "Programs" },
    { href: "/library", label: "Library" },
    { href: "/timer", label: "Timer" },
    { href: "/fuel", label: "Fuel" },
    { href: "/progress", label: "Progress" }
  ];

  const drawerLinks = [
    { href: "/", label: "Home" },
    { href: "/calis", label: "Calisthenics Skills" },
    { href: "/programs", label: "Programs & Routines" },
    { href: "/library", label: "Movement Library" },
    { href: "/timer", label: "Interval Timer" },
    { href: "/fuel", label: "Fuel & Macro Calculator" },
    { href: "/progress", label: "Progress & PRs" },
    { href: "/profile", label: "Athlete Profile" }
  ];

  const bottomTabs = [
    { href: "/", label: "Home", icon: "home" },
    { href: "/calis", label: "Skills", icon: "skills" },
    { href: "/programs", label: "Programs", icon: "programs" },
    { href: "/library", label: "Library", icon: "library" },
    { href: "/profile", label: "Profile", icon: "profile" }
  ];

  const shortUserName = user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "Account";

  return (
    <>
      <header>
        <div className="nav">
          {/* Zone 1: Brand Wordmark */}
          <Link
            href="/"
            className="logo-link"
            onClick={() => setMobileMenuOpen(false)}
            style={{ textDecoration: "none", flexShrink: 0 }}
            aria-label="FORGE HIM Home"
          >
            <ForgeHimLogo size="default" />
          </Link>

          {/* Zone 2: Clean Desktop Navigation Links */}
          <nav className="desktop-links" aria-label="Main navigation">
            {desktopLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`navbtn ${pathname === l.href ? "on" : ""}`}
                aria-current={pathname === l.href ? "page" : undefined}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Actions */}
          <div className="nav-actions">
            {!isPro ? (
              <button
                type="button"
                className="btn sm pro-badge-btn"
                onClick={() => openProModal("All Calisthenics Skill Trees & Programs")}
              >
                <span className="pro-badge-full">{!trialClaimed ? "7-Day Trial" : "Upgrade PRO"}</span>
                <span className="pro-badge-short">{!trialClaimed ? "Trial" : "PRO"}</span>
              </button>
            ) : (
              <Link
                href="/profile"
                className="pill pro-status-pill"
                style={{
                  borderColor: "rgba(255, 107, 44, 0.45)",
                  color: "var(--acc2)",
                  background: "rgba(255, 107, 44, 0.1)",
                  textDecoration: "none"
                }}
              >
                PRO<span className="pro-status-suffix"> Active</span>
              </Link>
            )}

            <div className="desktop-user">
              {user ? (
                <Link
                  href="/profile"
                  className="btn gh sm"
                  style={{
                    borderColor: pathname === "/profile" ? "var(--acc)" : "var(--ln)",
                    maxWidth: "130px"
                  }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {shortUserName}
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn gh sm"
                  onClick={() => openAuthModal("Sign in to sync your streaks, skill mastery, and custom routines.")}
                >
                  Sign In
                </button>
              )}
            </div>

            <button
              type="button"
              className="mobile-burger-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <ForgeHimLogo size="small" />
              <button
                type="button"
                className="xbtn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                ✕
              </button>
            </div>

            {/* Account Summary */}
            <div
              style={{
                background: "var(--p2)",
                border: "1px solid var(--ln)",
                borderRadius: "14px",
                padding: "14px",
                marginBottom: "18px"
              }}
            >
              {user ? (
                <div>
                  <div style={{ fontSize: "11.5px", color: "var(--mut)" }}>Signed in as</div>
                  <b style={{ fontSize: "14px", color: "var(--tx)", display: "block", marginBottom: "10px", wordBreak: "break-word" }}>
                    {user.displayName || user.email}
                  </b>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <Link
                      href="/profile"
                      className="btn sm"
                      style={{ flex: 1 }}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      className="btn gh sm"
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                  <div>
                    <b style={{ fontSize: "13.5px", display: "block" }}>Guest Mode</b>
                    <span className="mut" style={{ fontSize: "12px" }}>Sign in to cloud sync</span>
                  </div>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal("Sign in to sync your streaks, skill mastery, and custom routines.");
                    }}
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>

            {/* Full Route List */}
            <nav aria-label="Mobile menu links" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {drawerLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`drawer-link ${pathname === l.href ? "on" : ""}`}
                  aria-current={pathname === l.href ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>{l.label}</span>
                  {pathname === l.href && (
                    <span style={{ marginLeft: "auto", fontSize: "11px", fontWeight: 700 }}>Active</span>
                  )}
                </Link>
              ))}
            </nav>

            {/* Ecosystem Cross-Link to FORGE HER */}
            <a
              href="https://forgeher.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderRadius: "12px",
                background: "rgba(255, 112, 166, 0.08)",
                border: "1px solid rgba(255, 112, 166, 0.3)",
                textDecoration: "none",
                marginTop: "16px"
              }}
            >
              <div>
                <b style={{ color: "#ff85a1", fontSize: "13px", display: "block" }}>Switch to FORGE HER</b>
                <span style={{ color: "var(--mut)", fontSize: "11.5px", display: "block" }}>
                  Women&apos;s Calisthenics & Sculpt
                </span>
              </div>
              <span style={{ color: "#ff85a1", fontSize: "14px", fontWeight: 700 }} aria-hidden="true">↗</span>
            </a>

            {!isPro && (
              <div style={{ marginTop: "16px" }}>
                <button
                  type="button"
                  className="btn"
                  style={{ width: "100%" }}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openProModal("All Calisthenics Skill Trees & Programs");
                  }}
                >
                  {!trialClaimed ? "Start 7-Day Free PRO Trial" : "View FORGE PRO Plans"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* App-Style Bottom Navigation Bar on Mobile */}
      <nav className="mobile-bottom-bar" aria-label="Primary mobile navigation">
        {bottomTabs.map((tab) => {
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`bottom-tab ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="tab-icon">
                <TabIcon name={tab.icon} />
              </span>
              <span className="tab-label">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
