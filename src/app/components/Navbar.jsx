"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  InformationCircleIcon,
  CubeIcon,
  BuildingOfficeIcon,
  CheckBadgeIcon,
  PhoneIcon,
  Bars3Icon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const navigation = [
  { name: "HOME", href: "/", icon: HomeIcon, isRoute: true },
  { name: "Products", href: "#products", icon: CubeIcon },
  { name: "Industries", href: "#industries", icon: BuildingOfficeIcon },
  { name: "Quality", href: "#quality", icon: CheckBadgeIcon },
  { name: "ABOUT US", href: "/about", icon: InformationCircleIcon, isRoute: true },
  { name: "CONTACT US", href: "/contact", icon: PhoneIcon, isRoute: true },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const { isSignedIn } = useUser();
  const [role, setRole] = useState(null);
  const pathname = usePathname();
  const isDash = pathname?.startsWith("/dashboard") || pathname?.startsWith("/admin");

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  useEffect(() => {
    const sections = navigation.map((item) => item.href.slice(1));

    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      setActiveSection(hash);
    };

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    handleHashChange();

    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Load user role and ensure DB sync after sign-in
  useEffect(() => {
    let ignore = false;
    async function loadRole() {
      if (!isSignedIn) {
        setRole(null);
        return;
      }
      try {
        const res = await fetch('/api/me', { cache: 'no-store' });
        if (!ignore && res.ok) {
          const data = await res.json();
          setRole(data?.role || 'user');
        }
      } catch {}
    }
    loadRole();
    return () => { ignore = true; };
  }, [isSignedIn]);

  const handleLinkClick = (href) => {
    setMobileMenuOpen(false);
    const targetId = href.slice(1);
    setActiveSection(targetId);
  };

  return (
    <nav
      className={`${
        isDash
          ? "sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-sky-200 dark:border-slate-700"
          : "sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-sky-50/70 dark:supports-[backdrop-filter]:bg-slate-900/60 border-b border-sky-200 dark:border-slate-700"
      }`}
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <img
                  src="/logo.png"
                  alt="Company Logo"
                  className="h-10 w-auto lg:h-12 object-contain mix-blend-multiply dark:mix-blend-screen transition-all duration-300 hover:scale-105"
                />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:space-x-8">
            {navigation.map((item) => {
              const isActive = activeSection === item.href.slice(1);
              const Icon = item.icon;
              const LinkComponent = item.isRoute ? Link : 'a';
              return (
                <LinkComponent
                  key={item.name}
                  href={item.href}
                  onClick={() => handleLinkClick(item.href)}
                  className={`relative flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-md ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-sky-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 transform transition-all duration-200"></span>
                  )}
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 transform scale-x-0 transition-transform duration-200 hover:scale-x-100"></span>
                </LinkComponent>
              );
            })}

            {/* Auth actions */}
            <div className="ml-4 pl-4 border-l border-sky-200 dark:border-slate-700 flex items-center gap-3">
              <SignedOut>
                <SignInButton mode="modal">
                  <button className="px-3 py-2 text-sm font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700">Sign In</button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="px-3 py-2 text-sm font-medium rounded-md border-2 border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800">Sign Up</button>
                </SignUpButton>
              </SignedOut>
              <SignedIn>
                <Link href="/dashboard" className="text-sm font-medium text-sky-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400">Dashboard</Link>
                {role === 'admin' && (
                  <Link href="/admin/dashboard" className="text-sm font-medium text-sky-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400">Admin Panel</Link>
                )}
                <UserButton afterSignOutUrl="/" appearance={{ elements: { userButtonPopoverCard: "dark:bg-slate-800" } }} />
              </SignedIn>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              type="button"
              className="p-2 text-sky-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-md"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-sky-50/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-sky-200 dark:border-slate-700">
              {navigation.map((item) => {
                const isActive = activeSection === item.href.slice(1);
                const Icon = item.icon;
                const LinkComponent = item.isRoute ? Link : 'a';
                return (
                  <LinkComponent
                    key={item.name}
                    href={item.href}
                    onClick={() => handleLinkClick(item.href)}
                    className={`flex items-center px-3 py-3 text-base font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                      isActive
                        ? "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20"
                        : "text-sky-700 hover:text-blue-600 hover:bg-sky-50 dark:text-slate-300 dark:hover:text-blue-400 dark:hover:bg-slate-800"
                    }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon className="h-5 w-5 mr-3" aria-hidden="true" />
                    {item.name}
                  </LinkComponent>
                );
              })}

              {/* Auth actions mobile */}
              <div className="mt-2 pt-2 border-t border-sky-200 dark:border-slate-700">
                <SignedOut>
                  <div className="flex items-center gap-3 px-3">
                    <SignInButton mode="modal">
                      <button className="flex-1 px-3 py-2 text-sm font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700">Sign In</button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <button className="flex-1 px-3 py-2 text-sm font-medium rounded-md border-2 border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800">Sign Up</button>
                    </SignUpButton>
                  </div>
                </SignedOut>
                <SignedIn>
                  <Link href="/dashboard" className="flex items-center px-3 py-3 text-base font-medium text-sky-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400">Dashboard</Link>
                  {role === 'admin' && (
                    <Link href="/admin/dashboard" className="flex items-center px-3 py-3 text-base font-medium text-sky-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400">Admin Panel</Link>
                  )}
                  <div className="px-3 py-3"><UserButton afterSignOutUrl="/" appearance={{ elements: { userButtonPopoverCard: "dark:bg-slate-800" } }} /></div>
                </SignedIn>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
