"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/login/actions";

type HeaderProps = {
  isLoggedIn: boolean;
  isAdmin: boolean;
};

export default function SiteHeaderClient({
  isLoggedIn,
  isAdmin,
}: HeaderProps) {

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");

  const pathname = usePathname();

  useEffect(() => {

    setMenuOpen(false);

    function updateHash() {
      setActiveHash(window.location.hash);
    }

    updateHash();

    window.addEventListener("hashchange", updateHash);
    window.addEventListener("popstate", updateHash);

    return () => {
      window.removeEventListener("hashchange", updateHash);
      window.removeEventListener("popstate", updateHash);
    };

  }, [pathname]);

  const navigation = [
    { title: "Home", href: "/" },
    { title: "IPO Ratings", href: "/#ipos" },
    { title: "Methodology", href: "/#methodology" },
    { title: "Premium", href: "/membership" },
    { title: "Contact", href: "/#contact" },
  ];

  function closeMenu() {
    setMenuOpen(false);
  }

  function isActive(href: string) {

    if (href === "/") {
      return pathname === "/" &&
        (!activeHash || activeHash === "#home");
    }

    if (href === "/#ipos") {
      return (
        (pathname === "/" && activeHash === "#ipos") ||
        pathname.startsWith("/ipo/")
      );
    }

    if (href.startsWith("/#")) {
      return pathname === "/" &&
        activeHash === href.substring(1);
    }

    return pathname === href ||
      pathname.startsWith(href + "/");

  }

  function handleNavigation(href: string) {

    const hashIndex = href.indexOf("#");

    setActiveHash(
      hashIndex >= 0
        ? href.substring(hashIndex)
        : ""
    );

    closeMenu();

  }

  function renderAccountActions(mobile = false) {

    if (!isLoggedIn) {

      return (
        <>

          <Link
            href="/login"
            className={
              mobile
                ? "fv-mobile-login"
                : "fv-header-login"
            }
            onClick={closeMenu}
          >
            Login
          </Link>

          <Link
            href="/register"
            className={
              mobile
                ? "fv-mobile-register"
                : "fv-header-account"
            }
            onClick={closeMenu}
          >
            Get Started
          </Link>

        </>
      );

    }

    return (
      <>

        {isAdmin && (

          <Link
            href="/admin"
            className={
              mobile
                ? "fv-mobile-register"
                : "fv-header-account"
            }
            onClick={closeMenu}
          >
            Admin Panel
          </Link>

        )}

        <Link
          href="/dashboard"
          className={
            mobile
              ? "fv-mobile-account"
              : "fv-header-account"
          }
          onClick={closeMenu}
        >
          My Account
        </Link>

        <form action={signOut}>

          <button
            type="submit"
            className="fv-header-signout"
            onClick={closeMenu}
          >
            Sign Out
          </button>

        </form>

      </>
    );

  }

  return (

    <header className="fv-site-header">

      <div className="fv-header-container">

        <Link
          href="/"
          className="fv-header-brand"
          onClick={() => handleNavigation("/")}
        >

          <div className="fv-brand-logo">
            FV
          </div>

          <div className="fv-brand-text">

            <span className="fv-brand-name">
              FINTREX VENTURE
            </span>

            <span className="fv-brand-tagline">
              IPO RESEARCH & RATINGS
            </span>

          </div>

        </Link>

        {/* DESKTOP NAVIGATION */}

        <nav
          className="fv-header-navigation"
          aria-label="Main navigation"
        >

          {navigation.map((item) => (

            <Link
              key={item.href}
              href={item.href}
              className={
                isActive(item.href)
                  ? "fv-nav-active"
                  : undefined
              }
              aria-current={
                isActive(item.href)
                  ? item.href.includes("#")
                    ? "location"
                    : "page"
                  : undefined
              }
              onClick={() =>
                handleNavigation(item.href)
              }
            >
              {item.title}
            </Link>

          ))}

        </nav>

        {/* DESKTOP ACCOUNT ACTIONS */}

        <div className="fv-header-actions">

          {renderAccountActions()}

        </div>

        {/* MOBILE MENU BUTTON */}

        <button
          type="button"
          className="fv-mobile-toggle"
          aria-label={
            menuOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={menuOpen}
          aria-controls="fv-mobile-navigation"
          onClick={() =>
            setMenuOpen((open) => !open)
          }
        >

          {menuOpen ? "✕" : "☰"}

        </button>

      </div>

      {/* MOBILE NAVIGATION */}

      <nav
        id="fv-mobile-navigation"
        className="fv-mobile-menu"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            closeMenu();
          }
        }}
      >

        {navigation.map((item) => (

          <Link
            key={item.href}
            href={item.href}
            className={
              isActive(item.href)
                ? "fv-nav-active"
                : undefined
            }
            aria-current={
              isActive(item.href)
                ? item.href.includes("#")
                  ? "location"
                  : "page"
                : undefined
            }
            onClick={() =>
              handleNavigation(item.href)
            }
          >
            {item.title}
          </Link>

        ))}

        <div className="fv-mobile-actions">

          {renderAccountActions(true)}

        </div>

      </nav>

    </header>

  );

}