
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  ShieldCheck,
  ChartNoAxesCombined,
  PiggyBank,
  Target,
  Receipt,
  CreditCard,
  CircleDollarSign,
  CheckCircle2,
  ChevronDown,
  Clock,
  Smartphone,
  ArrowUpRight,
} from "lucide-react";

// COUNTER ANIMATION COMPONENT
const Counter = ({ end, suffix = "", duration = 2000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const intervalTime = 20;
    const totalSteps = duration / intervalTime;
    const increment = end / totalSteps;

    const timer = setInterval(() => {
      start += increment;

      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(start));
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [end, duration]);

  return <>{count}{suffix}</>;
};

const Landing = () => {
  const [showProgress, setShowProgress] = useState(false);
  const progressRef = useRef(null);
  const [openFaq, setOpenFaq] = useState(null);

  // PROGRESS ANIMATION
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowProgress(entry.isIntersecting);
      },
      { threshold: 0.3 }
    );

    const currentElement = progressRef.current;

    if (currentElement) {
      observer.observe(currentElement);
    }

    return () => {
      if (currentElement) observer.unobserve(currentElement);
      observer.disconnect();
    };
  }, []);

  // FEATURES
  const features = [
    {
      icon: Wallet,
      title: "Income Tracking",
      description:
        "Easily record and monitor all your income sources in one place.",
      color: "text-green-400",
      bg: "bg-green-500/10",
      path: "/income",
    },
    {
      icon: Receipt,
      title: "Expense Management",
      description:
        "Track daily expenses and understand where your money goes.",
      color: "text-red-400",
      bg: "bg-red-500/10",
      path: "/expense",
    },
    {
      icon: PiggyBank,
      title: "Smart Savings",
      description:
        "Create savings goals and track your progress towards them.",
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      path: "/savings",
    },
    {
      icon: Target,
      title: "Budget Planning",
      description:
        "Set monthly budgets and stay within your spending limits.",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      path: "/budget",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Financial Reports",
      description:
        "Understand your financial habits through visual reports.",
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      path: "/reports",
    },
    {
      icon: ShieldCheck,
      title: "Secure Management",
      description:
        "Keep your personal financial information protected.",
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      path: "/profile",
    },
  ];

  // HOW IT WORKS
  const steps = [
    {
      number: "01",
      title: "Create Your Account",
      description:
        "Register your free MoneyTrack account in just a few simple steps.",
      icon: Smartphone,
    },
    {
      number: "02",
      title: "Add Your Transactions",
      description:
        "Record your income, expenses and savings whenever you need.",
      icon: CreditCard,
    },
    {
      number: "03",
      title: "Track Your Progress",
      description:
        "View your reports, manage your budget and reach your goals.",
      icon: TrendingUp,
    },
  ];

  // BENEFITS
  const benefits = [
    "Manage income and expenses in one place",
    "Track your monthly spending",
    "Set and monitor financial goals",
    "Create smart monthly budgets",
    "View clear financial reports",
    "Manage your personal profile",
  ];

  // FAQ
  const faqs = [
    {
      question: "What is MoneyTrack?",
      answer:
        "MoneyTrack is a personal finance management platform that helps you track income, expenses, savings and budgets.",
    },
    {
      question: "Is MoneyTrack free to use?",
      answer:
        "You can create an account and use the available finance management features according to the plans offered by the platform.",
    },
    {
      question: "Can I track my monthly expenses?",
      answer:
        "Yes. You can add your expenses, organize them by category and review your spending.",
    },
    {
      question: "Can I set savings goals?",
      answer:
        "Yes. You can create savings goals and monitor how much you have saved towards each goal.",
    },
  ];

  // DASHBOARD CHART DATA
  const chartData = [
    { day: "Mon", height: 45 },
    { day: "Tue", height: 68 },
    { day: "Wed", height: 52 },
    { day: "Thu", height: 88 },
    { day: "Fri", height: 62 },
    { day: "Sat", height: 100 },
    { day: "Sun", height: 76 },
  ];

  return (
    <div className="min-h-screen bg-[#071426] text-white overflow-hidden">

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes chartMove {
          0%, 100% {
            transform: scaleY(1);
            filter: brightness(1);
          }
          50% {
            transform: scaleY(0.78);
            filter: brightness(1.25);
          }
        }

        @keyframes dashboardFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes pulseGlow {
          0%, 100% {
            box-shadow: 0 0 15px rgba(59,130,246,0.08);
          }
          50% {
            box-shadow: 0 0 28px rgba(59,130,246,0.2);
          }
        }

        .animate-float {
          animation: float 5s ease-in-out infinite;
        }

        .fade-up {
          animation: fadeUp 0.7s ease both;
        }

        .dashboard-preview {
          animation: dashboardFloat 5s ease-in-out infinite;
          animation-delay: 0.3s;
        }

        .dashboard-card-glow {
          animation: pulseGlow 4s ease-in-out infinite;
        }

        .chart-bar {
          transform-origin: bottom;
          animation: chartMove 2.5s ease-in-out infinite;
        }

        .chart-bar:nth-child(1) {
          animation-delay: 0s;
        }

        .chart-bar:nth-child(2) {
          animation-delay: 0.2s;
        }

        .chart-bar:nth-child(3) {
          animation-delay: 0.4s;
        }

        .chart-bar:nth-child(4) {
          animation-delay: 0.6s;
        }

        .chart-bar:nth-child(5) {
          animation-delay: 0.8s;
        }

        .chart-bar:nth-child(6) {
          animation-delay: 1s;
        }

        .chart-bar:nth-child(7) {
          animation-delay: 1.2s;
        }

        .feature-card {
          position: relative;
          background: #10243d;
          border: 1px solid #243b57;
          border-radius: 20px;
          transition: all 0.4s ease;
          box-shadow: 0 5px 15px rgba(0,0,0,0.12);
        }

        .feature-card:hover {
          transform: translateY(-10px);
          border-color: rgba(59,130,246,0.7);
          box-shadow:
            0 20px 35px rgba(0,0,0,0.35),
            0 0 25px rgba(37,99,235,0.16);
        }

        .feature-card .feature-icon {
          transition: all 0.4s ease;
        }

        .feature-card:hover .feature-icon {
          transform: scale(1.1) rotate(-5deg);
        }

        .feature-link {
          transition: all 0.3s ease;
        }

        .feature-card:hover .feature-link {
          gap: 12px;
          color: #60a5fa;
        }

        .faq-answer {
          animation: fadeUp 0.3s ease;
        }

        @media (max-width: 640px) {
          .dashboard-preview {
            animation: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-float,
          .dashboard-preview,
          .chart-bar {
            animation: none !important;
          }
        }
      `}</style>

      {/* ================= HERO SECTION ================= */}

      <section id="home" className="relative overflow-hidden">

        <div className="absolute top-10 left-0 w-80 h-80 bg-blue-600/10 blur-[120px] rounded-full" />

        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24 grid md:grid-cols-2 gap-10 lg:gap-14 items-center">

          {/* LEFT CONTENT */}

          <div className="fade-up w-full">

            <span className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-4 py-2 rounded-full text-sm mb-7">
              <TrendingUp size={16} />
              Smart Personal Finance Management
            </span>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Take Control Of Your Money,
              <span className="text-blue-500"> Shape Your Future.</span>
            </h1>

            <p className="text-gray-400 text-base md:text-lg mt-6 leading-8 max-w-xl">
              Make smarter financial decisions with MoneyTrack. Track your
              income, manage expenses, plan your budget and achieve your
              savings goals — all in one place.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">

              <Link
                to="/register"
                className="bg-blue-600 hover:bg-blue-700 px-7 py-3.5 rounded-xl flex items-center gap-2 font-semibold transition shadow-lg shadow-blue-600/20"
              >
                Get Started Free
                <ArrowRight size={19} />
              </Link>

              <a
                href="#features"
                className="border border-gray-600 hover:border-blue-500 hover:text-blue-400 px-7 py-3.5 rounded-xl font-semibold transition"
              >
                Explore Features
              </a>

            </div>

            <div className="flex flex-wrap gap-6 mt-10 text-gray-400 text-sm">

              <div className="flex items-center gap-2">
                <ShieldCheck className="text-green-400" size={19} />
                Secure Platform
              </div>

              <div className="flex items-center gap-2">
                <TrendingUp className="text-blue-400" size={19} />
                Smart Tracking
              </div>

              <div className="flex items-center gap-2">
                <Clock className="text-purple-400" size={19} />
                Easy Management
              </div>

            </div>

          </div>

          {/* RIGHT SIDE - STATIC DASHBOARD CARD */}

          <div className="relative flex items-center justify-center w-full min-w-0">

            {/* Background Glow */}

            <div className="absolute w-[300px] h-[300px] md:w-[430px] md:h-[430px] rounded-full bg-blue-500/10 blur-[100px]" />

            {/* Dashboard Card */}

            <div className="dashboard-preview relative z-10 w-full max-w-[500px]">

              <div className="dashboard-card-glow bg-[#0c203b]/95 backdrop-blur-xl border border-blue-400/25 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-blue-950/50">

                {/* Dashboard Header */}

                <div className="flex items-center justify-between mb-6">

                  <div className="flex items-center gap-3">

                    <div className="bg-blue-500/15 p-2.5 rounded-xl">
                      <Wallet className="text-blue-400" size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold text-lg">
                        MoneyTrack
                      </h3>

                      <p className="text-gray-500 text-xs">
                        Financial Overview
                      </p>
                    </div>

                  </div>

                  <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-full">

                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />

                    <span className="text-green-400 text-xs font-medium">
                      Active
                    </span>

                  </div>

                </div>

                {/* Total Balance */}

                <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-5 mb-4">

                  <div className="absolute -right-8 -top-10 w-36 h-36 rounded-full bg-white/10" />

                  <div className="absolute right-12 -bottom-16 w-36 h-36 rounded-full bg-white/10" />

                  <div className="relative z-10">

                    <div className="flex items-center justify-between">

                      <p className="text-blue-100 text-sm">
                        Total Balance
                      </p>

                      <Wallet size={21} className="text-blue-100" />

                    </div>

                    <h2 className="text-3xl sm:text-4xl font-bold mt-3 tracking-tight">
                      ₹85,500
                    </h2>

                    <div className="flex items-center gap-2 mt-3">

                      <span className="flex items-center gap-1 bg-white/15 px-2 py-1 rounded-lg text-xs text-white">
                        <TrendingUp size={13} />
                        12.8%
                      </span>

                      <span className="text-blue-100 text-xs">
                        Compared to last month
                      </span>

                    </div>

                  </div>

                </div>

                {/* Income and Expense */}

                <div className="grid grid-cols-2 gap-3 mb-5">

                  <div className="bg-[#142d49] border border-green-500/15 rounded-xl p-3.5">

                    <div className="flex items-center justify-between mb-3">

                      <div className="bg-green-500/15 p-2 rounded-lg">
                        <TrendingUp size={17} className="text-green-400" />
                      </div>

                      <ArrowUpRight size={16} className="text-green-400" />

                    </div>

                    <p className="text-gray-400 text-xs">
                      Total Income
                    </p>

                    <h3 className="text-lg sm:text-xl font-bold text-green-400 mt-1">
                      ₹1,20,000
                    </h3>

                  </div>

                  <div className="bg-[#142d49] border border-red-500/15 rounded-xl p-3.5">

                    <div className="flex items-center justify-between mb-3">

                      <div className="bg-red-500/15 p-2 rounded-lg">
                        <TrendingDown size={17} className="text-red-400" />
                      </div>

                      <ArrowUpRight size={16} className="text-red-400" />

                    </div>

                    <p className="text-gray-400 text-xs">
                      Total Expenses
                    </p>

                    <h3 className="text-lg sm:text-xl font-bold text-red-400 mt-1">
                      ₹34,500
                    </h3>

                  </div>

                </div>

                {/* Weekly Activity Chart */}

                <div className="bg-[#10243d] border border-[#29415f] rounded-xl p-4">

                  <div className="flex items-center justify-between mb-4">

                    <div>
                      <h4 className="font-semibold text-sm">
                        Weekly Activity
                      </h4>

                      <p className="text-gray-500 text-xs mt-1">
                        Your financial overview
                      </p>
                    </div>

                    <div className="bg-blue-500/10 text-blue-400 p-2 rounded-lg">
                      <ChartNoAxesCombined size={19} />
                    </div>

                  </div>

                  <div className="flex items-end justify-between gap-2 h-[105px] px-1">

                    {chartData.map((bar, index) => (

                      <div
                        key={bar.day}
                        className="flex-1 flex flex-col items-center justify-end h-full gap-2"
                      >

                        <div className="w-full flex items-end justify-center h-[82px]">

                          <div
                            className={`chart-bar w-full max-w-[25px] rounded-t-md ${
                              index === 5
                                ? "bg-gradient-to-t from-blue-600 to-cyan-300"
                                : "bg-gradient-to-t from-blue-800 to-blue-400"
                            }`}
                            style={{
                              height: `${bar.height}%`,
                            }}
                          />

                        </div>

                        <span className="text-[10px] text-gray-500">
                          {bar.day}
                        </span>

                      </div>

                    ))}

                  </div>

                </div>

                {/* Savings Progress */}

                <div className="mt-4 bg-[#10243d] border border-[#29415f] rounded-xl p-4">

                  <div className="flex justify-between items-center mb-3">

                    <div className="flex items-center gap-2">

                      <div className="bg-purple-500/15 p-2 rounded-lg">
                        <PiggyBank size={17} className="text-purple-400" />
                      </div>

                      <span className="text-sm font-medium">
                        Savings Goal
                      </span>

                    </div>

                    <span className="text-green-400 text-sm font-bold">
                      75%
                    </span>

                  </div>

                  <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">

                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full"
                      style={{ width: "75%" }}
                    />

                  </div>

                  <div className="flex justify-between mt-2 text-[11px] text-gray-500">
                    <span>₹15,000 saved</span>
                    <span>Goal: ₹20,000</span>
                  </div>

                </div>

                {/* Bottom Label */}

                <div className="flex items-center justify-center gap-2 mt-5 text-gray-500 text-xs">

                  <ShieldCheck size={14} className="text-green-400" />

                  Your finances, organized in one place

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ================= STATS SECTION ================= */}

      <section className="border-y border-gray-800 bg-[#0b1b30] py-10">

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">

          {[
            { number: 100, suffix: "%", title: "Financial Control" },
            { number: 24, suffix: "/7", title: "Access Anytime" },
            { number: 6, suffix: "+", title: "Smart Features" },
            { number: 1, suffix: " Place", title: "All Your Finances" },
          ].map((item, index) => (

            <div key={index}>

              <h2 className="text-3xl font-bold text-blue-400">
                <Counter end={item.number} suffix={item.suffix} />
              </h2>

              <p className="text-gray-400 text-sm mt-2">
                {item.title}
              </p>

            </div>

          ))}

        </div>

      </section>

      {/* ================= FEATURES SECTION ================= */}

      <section
        id="features"
        className="max-w-7xl mx-auto px-6 md:px-12 py-24"
      >

        <div className="text-center max-w-2xl mx-auto mb-14">

          <span className="text-blue-400 font-semibold text-sm uppercase tracking-widest">
            Our Features
          </span>

          <h2 className="text-3xl md:text-5xl font-bold mt-4">
            Everything You Need To
            <span className="text-blue-500"> Manage Money</span>
          </h2>

          <p className="text-gray-400 mt-5 leading-7">
            All your financial activities in one simple platform. Stay
            organized and make better financial decisions.
          </p>

        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

          {features.map((feature, index) => {

            const Icon = feature.icon;

            return (

              <div
                key={index}
                className="feature-card p-7 md:p-8 group"
                style={{ animationDelay: `${index * 100}ms` }}
              >

                <div
                  className={`${feature.bg} ${feature.color} feature-icon w-14 h-14 rounded-xl flex items-center justify-center`}
                >
                  <Icon size={27} />
                </div>

                <h3 className="text-xl font-bold mt-6">
                  {feature.title}
                </h3>

                <p className="text-gray-400 leading-7 mt-3 min-h-[56px]">
                  {feature.description}
                </p>

                <Link
                  to={feature.path}
                  className="feature-link inline-flex items-center gap-2 text-blue-400 mt-7 text-sm font-semibold"
                >
                  Get Started
                  <ArrowRight size={17} />
                </Link>

              </div>

            );

          })}

        </div>

      </section>

      {/* ================= HOW IT WORKS ================= */}

      <section className="bg-[#0b1b30] border-y border-gray-800 py-24">

        <div className="max-w-7xl mx-auto px-6 md:px-12">

          <div className="text-center max-w-2xl mx-auto mb-16">

            <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">
              Simple Process
            </span>

            <h2 className="text-3xl md:text-5xl font-bold mt-4">
              How MoneyTrack Works
            </h2>

            <p className="text-gray-400 mt-5">
              Start managing your finances with just three simple steps.
            </p>

          </div>

          <div className="grid md:grid-cols-3 gap-8">

            {steps.map((step, index) => {

              const Icon = step.icon;

              return (

                <div
                  key={index}
                  className="bg-[#10243d] border border-gray-800 hover:border-blue-500/50 rounded-2xl p-8 text-center transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-950/30"
                >

                  <span className="text-5xl font-bold text-blue-500/20">
                    {step.number}
                  </span>

                  <div className="bg-blue-500/10 text-blue-400 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mt-5">
                    <Icon size={30} />
                  </div>

                  <h3 className="text-xl font-bold mt-6">
                    {step.title}
                  </h3>

                  <p className="text-gray-400 leading-7 mt-3">
                    {step.description}
                  </p>

                </div>

              );

            })}

          </div>

        </div>

      </section>

      {/* ================= WHY CHOOSE US ================= */}

      <section
        id="about"
        className="max-w-7xl mx-auto px-6 md:px-12 py-24 grid md:grid-cols-2 gap-14 items-center"
      >

        {/* LEFT FINANCIAL SUMMARY */}

        <div
          ref={progressRef}
          className="bg-[#10243d] border border-gray-800 rounded-3xl p-7 md:p-10 shadow-xl shadow-blue-950/20"
        >

          <div className="flex items-center gap-3 mb-8">

            <div className="bg-blue-500/20 p-3 rounded-xl">
              <CircleDollarSign className="text-blue-400" size={28} />
            </div>

            <div>

              <h3 className="font-bold text-xl">
                Your Financial Summary
              </h3>

              <p className="text-gray-500 text-sm">
                Sample monthly overview
              </p>

            </div>

          </div>

          <div className="space-y-6">

            {/* Monthly Budget */}

            <div>

              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-300">Monthly Budget</span>
                <span className="text-blue-400">₹40,000</span>
              </div>

              <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">

                <div
                  className="bg-blue-500 h-3 rounded-full transition-all duration-[1800ms] ease-out"
                  style={{ width: showProgress ? "65%" : "0%" }}
                />

              </div>

            </div>

            {/* Savings Goal */}

            <div>

              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-300">
                  Monthly Savings Goal
                </span>
                <span className="text-green-400">₹15,000</span>
              </div>

              <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">

                <div
                  className="bg-green-500 h-3 rounded-full transition-all duration-[1800ms] ease-out"
                  style={{ width: showProgress ? "75%" : "0%" }}
                />

              </div>

            </div>

            {/* Expenses */}

            <div>

              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-300">Expenses</span>
                <span className="text-red-400">₹26,000</span>
              </div>

              <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">

                <div
                  className="bg-red-500 h-3 rounded-full transition-all duration-[1800ms] ease-out"
                  style={{ width: showProgress ? "55%" : "0%" }}
                />

              </div>

            </div>

          </div>

          {/* Summary Cards */}

          <div className="grid grid-cols-2 gap-4 mt-9">

            <div className="bg-[#172e4b] p-4 rounded-xl">

              <p className="text-gray-400 text-xs">
                Savings Progress
              </p>

              <h3 className="text-2xl font-bold text-green-400 mt-2">
                75%
              </h3>

            </div>

            <div className="bg-[#172e4b] p-4 rounded-xl">

              <p className="text-gray-400 text-xs">
                Budget Used
              </p>

              <h3 className="text-2xl font-bold text-blue-400 mt-2">
                65%
              </h3>

            </div>

          </div>

        </div>

        {/* RIGHT CONTENT */}

        <div>

          <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">
            Why MoneyTrack
          </span>

          <h2 className="text-3xl md:text-5xl font-bold leading-tight mt-4">
            Make Your Financial Life
            <span className="text-blue-500">
              {" "}Simple And Organized.
            </span>
          </h2>

          <p className="text-gray-400 leading-8 mt-6">
            Managing money should not be complicated. MoneyTrack brings your
            financial information together so you can understand your
            spending and plan ahead.
          </p>

          <div className="space-y-4 mt-8">

            {benefits.map((benefit, index) => (

              <div key={index} className="flex items-center gap-3">

                <CheckCircle2
                  className="text-green-400 shrink-0"
                  size={20}
                />

                <p className="text-gray-300">
                  {benefit}
                </p>

              </div>

            ))}

          </div>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-7 py-3 rounded-xl mt-9 font-semibold transition shadow-lg shadow-blue-600/20"
          >
            Start Managing Money
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

      {/* ================= FINANCIAL GOALS ================= */}

      <section className="bg-gradient-to-r from-slate-800 to-slate-900 py-20">

        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-10">

          <div className="max-w-2xl">

            <span className="text-blue-300 text-sm font-semibold uppercase tracking-widest">
              Plan Your Future
            </span>

            <h2 className="text-3xl md:text-5xl font-bold mt-4 leading-tight text-white">
              Every Small Saving Brings You Closer To Your Big Goals.
            </h2>

            <p className="text-slate-300 mt-5 leading-7">
              Create savings goals, monitor your progress and build better
              financial habits with MoneyTrack.
            </p>

          </div>

          <Link
            to="/register"
            className="shrink-0 bg-blue-500 text-white hover:bg-blue-600 px-8 py-4 rounded-xl font-semibold flex items-center gap-2 transition duration-300 shadow-lg shadow-blue-500/20"
          >
            Create Your Account
            <ArrowRight size={20} />
          </Link>

        </div>

      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="max-w-4xl mx-auto px-6 py-24">

        <div className="text-center mb-12">

          <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">
            FAQs
          </span>

          <h2 className="text-3xl md:text-4xl font-bold mt-4">
            Frequently Asked Questions
          </h2>

          <p className="text-gray-400 mt-4">
            Find answers to common questions about MoneyTrack.
          </p>

        </div>

        <div className="space-y-4">

          {faqs.map((faq, index) => {

            const isOpen = openFaq === index;

            return (

              <div
                key={index}
                className={`bg-[#10243d] border rounded-xl overflow-hidden transition duration-300 ${
                  isOpen
                    ? "border-blue-500/50 shadow-lg shadow-blue-950/30"
                    : "border-gray-800 hover:border-gray-600"
                }`}
              >

                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full flex justify-between items-center gap-4 p-5 text-left font-semibold"
                >

                  <span className={isOpen ? "text-blue-400" : "text-white"}>
                    {faq.question}
                  </span>

                  <ChevronDown
                    className={`text-blue-400 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    size={21}
                  />

                </button>

                {isOpen && (

                  <div className="px-5 pb-5 faq-answer">

                    <div className="border-t border-gray-700 pt-4">

                      <p className="text-gray-400 leading-7">
                        {faq.answer}
                      </p>

                    </div>

                  </div>

                )}

              </div>

            );

          })}

        </div>

      </section>

      {/* ================= CTA SECTION ================= */}

      <section className="px-6 pb-24">

        <div className="max-w-7xl mx-auto bg-[#10243d] border border-blue-500/30 rounded-3xl p-10 md:p-16 text-center shadow-xl shadow-blue-950/20">

          <div className="bg-blue-500/10 text-blue-400 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
            <Wallet size={32} />
          </div>

          <h2 className="text-3xl md:text-5xl font-bold mt-7">
            Ready To Take Control Of Your Money?
          </h2>

          <p className="text-gray-400 mt-5 max-w-2xl mx-auto leading-7">
            Start organizing your income, expenses, savings and budgets with
            MoneyTrack today.
          </p>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-xl font-semibold mt-8 transition shadow-lg shadow-blue-600/20"
          >
            Get Started Now
            <ArrowRight size={19} />
          </Link>

        </div>

      </section>

    </div>
  );
};

export default Landing;
