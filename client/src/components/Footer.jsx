
import React from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  Heart,
  ShieldCheck,
  Sparkles
} from "lucide-react";

const Footer = () => {

  // ================================
  // QUICK LINKS
  // ================================

  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Dashboard", path: "/dashboard" },
    { name: "Income", path: "/income" },
    { name: "Expense", path: "/expense" }
  ];

  // ================================
  // USEFUL LINKS
  // ================================

  const usefulLinks = [
    { name: "Savings", path: "/savings" },
    { name: "Budget", path: "/budget" },
    { name: "Reports", path: "/reports" },
    { name: "Profile", path: "/profile" }
  ];

  // ================================
  // SOCIAL LINKS
  // ================================

  const socialLinks = [
    { name: "f", link: "https://facebook.com", label: "Facebook" },
    { name: "◎", link: "https://instagram.com", label: "Instagram" },
    { name: "in", link: "https://linkedin.com", label: "LinkedIn" },
    { name: "𝕏", link: "https://twitter.com", label: "Twitter" },
    { name: "⌘", link: "https://github.com", label: "GitHub" }
  ];

  // ================================
  // FOOTER COMPONENT
  // ================================

  return (
    <footer className="relative block w-full min-w-full overflow-hidden border-t border-[#1c3554] bg-[#061326] text-white">

      {/* BACKGROUND GLOW */}

      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-blue-600/10 blur-[100px]"></div>

      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]"></div>

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/5 blur-[100px]"></div>

      {/* FOOTER CONTAINER */}

      <div className="relative mx-auto w-full max-w-7xl px-5 pt-16 pb-8 sm:px-8">

        {/* TOP BRAND BANNER */}

        <div className="mb-14 flex flex-col items-center justify-between gap-5 rounded-2xl border border-blue-400/15 bg-gradient-to-r from-[#10243d] via-[#0c203b] to-[#10243d] p-6 sm:flex-row sm:p-8">

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20">
              <ShieldCheck size={25} className="text-white" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">
                Your Money, Your Control
              </h3>

              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                A smarter way to manage your financial life.
              </p>
            </div>

          </div>

          <div className="flex items-center gap-2 rounded-full border border-green-400/20 bg-green-500/10 px-4 py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400"></span>

            <span className="text-xs font-medium text-green-400">
              Smart Financial Management
            </span>
          </div>

        </div>

        {/* MAIN FOOTER */}

        <div className="grid grid-cols-1 gap-12 border-b border-[#1c3554] pb-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* BRAND SECTION */}

          <div>

            <Link to="/" className="mb-5 inline-flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20 transition duration-300 hover:rotate-6 hover:scale-110">
                <Wallet size={24} className="text-white" />
              </div>

              <span className="text-2xl font-bold tracking-wide">
                Money<span className="text-blue-400">Track</span>
              </span>

            </Link>

            <p className="max-w-xs text-sm leading-7 text-slate-400">
              Take control of your money and build a better financial future.
              Manage your income, expenses, savings and budgets in one place.
            </p>

            {/* SOCIAL LINKS */}

            <div className="mt-6">

              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Follow Us
              </p>

              <div className="flex items-center gap-3">

                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#29415f] bg-[#0c203b] text-sm font-bold text-slate-400 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500 hover:bg-blue-500 hover:text-white hover:shadow-lg hover:shadow-blue-500/20"
                  >
                    {social.name}
                  </a>
                ))}

              </div>

            </div>

          </div>

          {/* QUICK LINKS */}

          <div>

            <h3 className="mb-6 flex items-center gap-2 text-lg font-semibold text-white">
              <span className="h-5 w-1 rounded-full bg-blue-500"></span>
              Quick Links
            </h3>

            <ul className="space-y-4">

              {quickLinks.map((item) => (
                <li key={item.path}>

                  <Link
                    to={item.path}
                    className="group flex items-center gap-2 text-sm text-slate-400 transition-all duration-300 hover:translate-x-1 hover:text-blue-400"
                  >
                    <ArrowRight
                      size={14}
                      className="text-blue-500 transition-transform group-hover:translate-x-1"
                    />

                    {item.name}
                  </Link>

                </li>
              ))}

            </ul>

          </div>

          {/* USEFUL LINKS */}

          <div>

            <h3 className="mb-6 flex items-center gap-2 text-lg font-semibold text-white">
              <span className="h-5 w-1 rounded-full bg-cyan-400"></span>
              Useful Links
            </h3>

            <ul className="space-y-4">

              {usefulLinks.map((item) => (
                <li key={item.path}>

                  <Link
                    to={item.path}
                    className="group flex items-center gap-2 text-sm text-slate-400 transition-all duration-300 hover:translate-x-1 hover:text-cyan-400"
                  >
                    <ArrowRight
                      size={14}
                      className="text-cyan-400 transition-transform group-hover:translate-x-1"
                    />

                    {item.name}
                  </Link>

                </li>
              ))}

            </ul>

          </div>

          {/* CONTACT SECTION */}

          <div>

            <h3 className="mb-6 flex items-center gap-2 text-lg font-semibold text-white">
              <span className="h-5 w-1 rounded-full bg-indigo-400"></span>
              Contact Us
            </h3>

            <div className="space-y-5">

              {/* EMAIL */}

              <div className="group flex items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 transition duration-300 group-hover:bg-blue-500 group-hover:text-white">
                  <Mail size={18} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    Email Address
                  </p>

                  <a
                    href="mailto:support@moneytrack.com"
                    className="mt-1 block break-all text-sm text-slate-300 transition hover:text-blue-400"
                  >
                    support@moneytrack.com
                  </a>
                </div>

              </div>

              {/* PHONE */}

              <div className="group flex items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 transition duration-300 group-hover:bg-blue-500 group-hover:text-white">
                  <Phone size={18} />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Phone Number
                  </p>

                  <a
                    href="tel:+910000000000"
                    className="mt-1 block text-sm text-slate-300 transition hover:text-blue-400"
                  >
                    +91 00000 00000
                  </a>
                </div>

              </div>

              {/* LOCATION */}

              <div className="group flex items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 transition duration-300 group-hover:bg-blue-500 group-hover:text-white">
                  <MapPin size={18} />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Location
                  </p>

                  <p className="mt-1 text-sm text-slate-300">
                    Gujarat, India
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

        {/* CTA SECTION */}

        <div className="flex flex-col items-center justify-between gap-6 border-b border-[#1c3554] py-9 text-center md:flex-row md:text-left">

          <div>

            <div className="mb-2 flex items-center justify-center gap-2 md:justify-start">

              <Sparkles size={17} className="text-cyan-400" />

              <h3 className="text-lg font-semibold text-white">
                Start Managing Your Money Today
              </h3>

            </div>

            <p className="text-sm text-slate-400">
              Make smarter financial decisions with MoneyTrack.
            </p>

          </div>

          <Link
            to="/register"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-blue-500/40 active:scale-95"
          >
            Get Started

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

        </div>

        {/* BOTTOM FOOTER */}

        <div className="flex flex-col items-center justify-between gap-5 pt-7 text-center sm:flex-row">

          <p className="text-xs text-slate-500 sm:text-sm">
            © {new Date().getFullYear()} MoneyTrack. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-500 sm:text-sm">

            <Link
              to="/"
              className="transition hover:text-blue-400"
            >
              Privacy Policy
            </Link>

            <Link
              to="/"
              className="transition hover:text-blue-400"
            >
              Terms & Conditions
            </Link>

          </div>

          <p className="flex items-center gap-1 text-xs text-slate-500 sm:text-sm">
            Made with

            <Heart
              size={14}
              className="fill-red-500 text-red-500 animate-pulse"
            />

            for better finance
          </p>

        </div>

      </div>

    </footer>
  );
};

export default Footer;
