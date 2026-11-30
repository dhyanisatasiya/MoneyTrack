
import React from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  Heart,
} from "lucide-react";

const Footer = () => {
  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Dashboard", path: "/dashboard" },
    { name: "Income", path: "/income" },
    { name: "Expense", path: "/expense" },
  ];

  const usefulLinks = [
    { name: "Savings", path: "/savings" },
    { name: "Budget", path: "/budget" },
    { name: "Reports", path: "/reports" },
    { name: "Profile", path: "/profile" },
  ];

  const socialLinks = [
    { name: "f", link: "https://facebook.com" },
    { name: "◎", link: "https://instagram.com" },
    { name: "in", link: "https://linkedin.com" },
    { name: "𝕏", link: "https://twitter.com" },
    { name: "⌘", link: "https://github.com" },
  ];

  return (
    <footer className="relative block w-full min-w-full overflow-hidden border-t border-[#1c3554] bg-[#061326] text-white">

      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-blue-600/10 blur-[100px]"></div>

      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]"></div>

      {/* Footer Inner Container */}
      <div className="relative mx-auto w-full max-w-7xl px-5 pt-16 pb-8 sm:px-8">

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-12 border-b border-[#1c3554] pb-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand Section */}
          <div>
            <Link to="/" className="mb-5 inline-flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20">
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

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">

              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.name}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#29415f] bg-[#0c203b] text-sm font-bold text-slate-400 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500 hover:bg-blue-500 hover:text-white"
                >
                  {social.name}
                </a>
              ))}

            </div>
          </div>

          {/* Quick Links */}
          <div>

            <h3 className="mb-6 text-lg font-semibold text-white">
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

          {/* Useful Links */}
          <div>

            <h3 className="mb-6 text-lg font-semibold text-white">
              Useful Links
            </h3>

            <ul className="space-y-4">

              {usefulLinks.map((item) => (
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

          {/* Contact Section */}
          <div>

            <h3 className="mb-6 text-lg font-semibold text-white">
              Contact Us
            </h3>

            <div className="space-y-5">

              {/* Email */}
              <div className="flex items-start gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                  <Mail size={17} />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Email
                  </p>

                  <a
                    href="mailto:support@moneytrack.com"
                    className="mt-1 text-sm text-slate-300 transition hover:text-blue-400"
                  >
                    support@moneytrack.com
                  </a>
                </div>

              </div>

              {/* Phone */}
              <div className="flex items-start gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                  <Phone size={17} />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Phone
                  </p>

                  <a
                    href="tel:+910000000000"
                    className="mt-1 text-sm text-slate-300 transition hover:text-blue-400"
                  >
                    +91 00000 00000
                  </a>
                </div>

              </div>

              {/* Location */}
              <div className="flex items-start gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                  <MapPin size={17} />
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

        {/* CTA Section */}
        <div className="flex flex-col items-center justify-between gap-5 border-b border-[#1c3554] py-8 text-center md:flex-row md:text-left">

          <div>
            <h3 className="text-lg font-semibold text-white">
              Start Managing Your Money Today
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Make smarter financial decisions with MoneyTrack.
            </p>
          </div>

          <Link
            to="/register"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-blue-500/40"
          >
            Get Started

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-center sm:flex-row">

          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} MoneyTrack. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-slate-500">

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

          <p className="flex items-center gap-1 text-sm text-slate-500">
            Made with
            <Heart
              size={14}
              className="fill-red-500 text-red-500"
            />
            for better finance
          </p>

        </div>

      </div>
    </footer>
  );
};

export default Footer;
