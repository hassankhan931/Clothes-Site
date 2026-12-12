"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import Link from "../../lib/next-link";
import Image from "../../lib/next-image";
import { cn, formatPrice } from "../../lib/utils";
import Container from "../common/Container";
import {
  BagIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "../common/Icons";
import MobileMenu from "./MobileMenu";

// Edit the main navigation here.
const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const suggestions = ["Embroidered", "Co-ord sets", "Chiffon", "Maxi dresses"];

function IconButton({ label, className, children, ...props }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      whileTap={{ scale: 0.9 }}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full transition-colors duration-300 hover:bg-blush/60 sm:h-11 sm:w-11",
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

function IconLink({ label, href, className, children }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full transition-colors duration-300 hover:bg-blush/60 sm:h-11 sm:w-11",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export default function Navbar({ activePath = "/" }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [activeSearchResult, setActiveSearchResult] = useState(-1);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const searchRootRef = useRef(null);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
    setSearchLoading(false);
    setSearchError("");
    setActiveSearchResult(-1);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return undefined;
    searchRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeSearch, searchOpen]);

  useEffect(() => {
    if (!searchOpen || !searchQuery.trim()) return undefined;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/products/search?q=${encodeURIComponent(searchQuery.trim())}`,
          { cache: "no-store", signal: controller.signal },
        );
        const data = await response.json().catch(() => ({}));
        if (controller.signal.aborted) return;
        if (!response.ok) {
          throw new Error(data.error || "Product search is unavailable.");
        }
        const results = data.products || [];
        setSearchResults(results);
        setActiveSearchResult(results.length ? 0 : -1);
      } catch (error) {
        if (!controller.signal.aborted) {
          setSearchResults([]);
          setActiveSearchResult(-1);
          setSearchError(error.message || "Product search is unavailable.");
        }
      } finally {
        if (!controller.signal.aborted) setSearchLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchOpen, searchQuery]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const onPointerDown = (event) => {
      if (!searchRootRef.current?.contains(event.target)) {
        closeSearch();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [closeSearch, searchOpen]);

  useEffect(() => {
    const handleOpenSearch = () => {
      setSearchOpen(true);
      setMenuOpen(false);
    };

    window.addEventListener("open-site-search", handleOpenSearch);

    return () => {
      window.removeEventListener("open-site-search", handleOpenSearch);
    };
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  function selectSearchResult(product) {
    if (!product?.slug) return;
    closeSearch();
    router.push(`/product/${encodeURIComponent(product.slug)}`);
  }

  function updateSearchQuery(value) {
    setSearchQuery(value);
    setSearchResults([]);
    setSearchError("");
    setActiveSearchResult(-1);
    setSearchLoading(Boolean(value.trim()));
  }

  function clearSearch() {
    updateSearchQuery("");
    searchRef.current?.focus();
  }

  function handleSearchKeyDown(event) {
    if (event.key === "ArrowDown" && searchResults.length) {
      event.preventDefault();
      setActiveSearchResult((current) =>
        current < searchResults.length - 1 ? current + 1 : 0,
      );
    } else if (event.key === "ArrowUp" && searchResults.length) {
      event.preventDefault();
      setActiveSearchResult((current) =>
        current > 0 ? current - 1 : searchResults.length - 1,
      );
    } else if (event.key === "Enter" && searchResults.length) {
      event.preventDefault();
      selectSearchResult(
        searchResults[activeSearchResult >= 0 ? activeSearchResult : 0],
      );
    }
  }

  return (
    <>
      <header
        ref={searchRootRef}
        className={cn(
          "sticky top-0 z-40 border-b bg-ivory/90 backdrop-blur-md transition-[border-color,box-shadow] duration-500",
          scrolled
            ? "border-espresso/10 shadow-[0_10px_30px_-22px_rgba(73,55,45,0.5)]"
            : "border-transparent",
        )}
      >
        <Container>
          <div
            className={cn(
              "grid grid-cols-[1fr_auto_1fr] items-center gap-2 transition-[padding] duration-500",
              scrolled ? "py-2 lg:py-2.5" : "py-2.5 lg:py-4",
            )}
          >
            {/* Left */}
            <div className="flex items-center justify-self-start">
              <IconButton
                label="Open menu"
                className="-ml-2 lg:hidden"
                onClick={() => {
                  closeSearch();
                  setMenuOpen(true);
                }}
                aria-expanded={menuOpen}
              >
                <MenuIcon className="h-[1.4rem] w-[1.4rem]" />
              </IconButton>
              <IconButton
                label={searchOpen ? "Close search" : "Search"}
                className="hidden lg:grid"
                onClick={() => {
                  setMenuOpen(false);
                  if (searchOpen) closeSearch();
                  else setSearchOpen(true);
                }}
                aria-expanded={searchOpen}
              >
                {searchOpen ? (
                  <CloseIcon className="h-5 w-5" />
                ) : (
                  <SearchIcon className="h-5 w-5" />
                )}
              </IconButton>
            </div>

            {/* Centre: logo + links */}
            <div className="flex flex-col items-center">
              <Link
                href="/"
                aria-label="K.Collection — home"
                className="font-serif text-[1.35rem] font-medium leading-none tracking-[0.2em] sm:text-[1.75rem] lg:text-[1.9rem]"
              >
                K.COLLECTION
              </Link>
              <nav aria-label="Primary" className="mt-2.5 hidden lg:block">
                <ul className="flex items-center gap-10">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={
                          activePath === link.href ? "page" : undefined
                        }
                        className="link-underline text-[0.72rem] font-medium uppercase tracking-[0.2em] text-espresso/90 transition-colors hover:text-espresso"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Right */}
            <div className="flex items-center justify-self-end">
              <IconButton
                label={searchOpen ? "Close search" : "Search"}
                className="lg:hidden"
                onClick={() => {
                  setMenuOpen(false);
                  if (searchOpen) closeSearch();
                  else setSearchOpen(true);
                }}
                aria-expanded={searchOpen}
              >
                {searchOpen ? (
                  <CloseIcon className="h-5 w-5" />
                ) : (
                  <SearchIcon className="h-5 w-5" />
                )}
              </IconButton>
              <IconLink
                label="Account"
                href="/account"
                className="hidden sm:grid"
              >
                <UserIcon className="h-5 w-5" />
              </IconLink>
              <IconLink
                label="Wishlist"
                href="/wishlist"
                className="hidden sm:grid"
              >
                <HeartIcon className="h-5 w-5" />
              </IconLink>
              <IconLink
                label="Shopping bag"
                href="/cart"
                className="-mr-2 sm:mr-0"
              >
                <BagIcon className="h-5 w-5" />
              </IconLink>
            </div>
          </div>
        </Container>

        {/* Search panel */}
        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              key="search"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-espresso/10 bg-cream"
            >
              <Container className="py-5">
                <form
                  role="search"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (searchResults.length) {
                      selectSearchResult(
                        searchResults[
                          activeSearchResult >= 0 ? activeSearchResult : 0
                        ],
                      );
                    }
                  }}
                  className="mx-auto flex max-w-2xl items-center gap-3 border-b border-espresso/30 pb-2"
                >
                  <SearchIcon className="h-5 w-5 shrink-0 text-espresso/70" />
                  <label htmlFor="site-search" className="sr-only">
                    Search K.Collection
                  </label>
                  <input
                    id="site-search"
                    ref={searchRef}
                    type="search"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={Boolean(searchQuery.trim())}
                    aria-controls={
                      searchResults.length ? "site-search-results" : undefined
                    }
                    aria-activedescendant={
                      activeSearchResult >= 0
                        ? `site-search-result-${activeSearchResult}`
                        : undefined
                    }
                    placeholder="Search dresses, co-ord sets, ensembles…"
                    value={searchQuery}
                    onChange={(event) => updateSearchQuery(event.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    className="h-10 w-full bg-transparent text-base text-espresso outline-none placeholder:text-espresso/50"
                  />
                  {searchLoading && (
                    <LoaderCircle
                      size={18}
                      aria-label="Searching products"
                      className="shrink-0 animate-spin text-espresso/60"
                    />
                  )}
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="shrink-0 text-xs font-medium text-espresso/65 underline underline-offset-4"
                    >
                      Clear
                    </button>
                  )}
                </form>
                <div className="mx-auto max-h-[60vh] max-w-2xl overflow-y-auto sm:max-h-[28rem]">
                  {searchError && (
                    <p role="alert" className="py-4 text-sm text-red-800">
                      {searchError}
                    </p>
                  )}
                  {!searchLoading &&
                    !searchError &&
                    searchQuery.trim() &&
                    searchResults.length === 0 && (
                      <p role="status" className="py-4 text-sm text-espresso/65">
                        No matching products found. Try another search.
                      </p>
                    )}
                  {searchResults.length > 0 && (
                    <ul
                      id="site-search-results"
                      role="listbox"
                      aria-label="Matching products"
                      className="divide-y divide-espresso/10"
                    >
                      {searchResults.map((product, index) => (
                        <li
                          key={product.id || product.slug}
                          id={`site-search-result-${index}`}
                          role="option"
                          aria-selected={activeSearchResult === index}
                        >
                          <button
                            type="button"
                            onMouseEnter={() => setActiveSearchResult(index)}
                            onClick={() => selectSearchResult(product)}
                            className={cn(
                              "flex w-full items-center gap-3 px-2 py-3 text-left transition-colors",
                              activeSearchResult === index
                                ? "bg-blush/60"
                                : "hover:bg-blush/30",
                            )}
                          >
                            {product.image ? (
                              <Image
                                src={product.image}
                                alt=""
                                width={48}
                                height={64}
                                unoptimized
                                className="h-16 w-12 shrink-0 object-cover"
                              />
                            ) : (
                              <span
                                aria-hidden="true"
                                className="grid h-16 w-12 shrink-0 place-items-center bg-blush text-[9px] text-espresso/55"
                              >
                                No image
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-serif text-base text-espresso">
                                {product.name}
                              </span>
                              <span className="mt-1 block truncate text-xs text-espresso/60">
                                {product.category?.replaceAll("-", " ")}
                                {product.fabric ? ` · ${product.fabric}` : ""}
                              </span>
                            </span>
                            <span className="shrink-0 text-sm font-medium text-espresso">
                              {formatPrice(product.price)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {!searchQuery.trim() && (
                    <ul className="flex flex-wrap items-center gap-2 py-4 text-xs">
                      <li className="mr-1 text-espresso/60">Popular:</li>
                      {suggestions.map((suggestion) => (
                        <li key={suggestion}>
                          <button
                            type="button"
                            onClick={() => {
                              updateSearchQuery(suggestion);
                              searchRef.current?.focus();
                            }}
                            className="rounded-full border border-espresso/20 px-3.5 py-1.5 transition-colors hover:border-espresso hover:bg-espresso hover:text-cream"
                          >
                            {suggestion}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Container>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        links={navLinks}
        activePath={activePath}
      />
    </>
  );
}
