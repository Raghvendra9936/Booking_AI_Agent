import { useState, useEffect, useRef } from "react";
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/clerk-react';

const GradientOrb = ({ className }) => (
  <div className={`absolute rounded-full blur-3xl opacity-30 pointer-events-none ${className}`} />
);

const ChatBubble = ({ message, isAI, delay = 0, visible }) => (
  <div
    className={`flex gap-3 items-end transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"} ${isAI ? "flex-row" : "flex-row-reverse"}`}
    style={{ transitionDelay: `${delay}ms` }}
  >
    {isAI && (
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0 mb-1">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" fill="white" />
        </svg>
      </div>
    )}
    <div className={`px-4 py-3 rounded-2xl text-sm max-w-[240px] leading-relaxed ${isAI ? "bg-white text-gray-700 shadow-sm border border-gray-100 rounded-bl-sm" : "bg-gradient-to-r from-violet-500 to-indigo-500 text-white rounded-br-sm"}`}>
      {message}
    </div>
  </div>
);

const FeatureCard = ({ icon, title, description, gradient, delay, active, eta }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`relative p-6 rounded-2xl border transition-all duration-500 cursor-default
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}
        ${active
          ? "bg-white/80 backdrop-blur-sm border-gray-100 hover:shadow-xl hover:shadow-gray-100 hover:-translate-y-1"
          : "bg-gray-50/50 border-dashed border-gray-200"
        }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {/* Status badge */}
      <div className="absolute top-4 right-4">
        {active ? (
          <span className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
            Active
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-400 bg-white border border-gray-200 px-2.5 py-1 rounded-full shadow-sm">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
            </svg>
            Coming Soon
          </span>
        )}
      </div>

      {/* Icon */}
      <div className={`w-12 h-12 rounded-xl mb-4 flex items-center justify-center transition-all duration-300 ${active ? `bg-gradient-to-br ${gradient}` : "bg-gray-100"}`}>
        <div className={active ? "" : "opacity-25"}>{icon}</div>
      </div>

      <h3 className={`font-semibold text-[15px] mb-2 ${active ? "text-gray-800" : "text-gray-400"}`}>{title}</h3>
      <p className={`text-sm leading-relaxed ${active ? "text-gray-500" : "text-gray-400"}`}>{description}</p>

      {!active && eta && (
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1.5">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm.01 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" fill="#9ca3af"/>
          </svg>
          <span className="text-[11px] text-gray-400">Expected {eta}</span>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ number, label, suffix = "" }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) setStarted(true); }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!started) return;
    let start = 0;
    const end = number;
    const step = end / (1500 / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [started, number]);
  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl font-bold bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent tabular-nums">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-gray-500 text-sm mt-1">{label}</div>
    </div>
  );
};

const NavBar = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100" : "bg-transparent"}`}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" fill="white" />
            </svg>
          </div>
          <span className="font-bold text-gray-800 text-[15px] tracking-tight">StayAI</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-gray-500 font-medium">
          <a href="#features" className="hover:text-gray-800 transition-colors">Features</a>
          <a href="#how" className="hover:text-gray-800 transition-colors">How it works</a>
          <a href="#pricing" className="hover:text-gray-800 transition-colors">Pricing</a>
        </div>
        <div className="flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="modal" forceRedirectUrl="/loading">
              <button className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors">Sign in</button>
            </SignInButton>
            <SignUpButton mode="modal" forceRedirectUrl="/loading">
              <button className="text-sm bg-gradient-to-r from-violet-500 to-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:shadow-md hover:shadow-violet-200 hover:-translate-y-0.5 transition-all duration-200">
                Get started
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <button className="text-sm bg-gradient-to-r from-violet-500 to-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:shadow-md hover:shadow-violet-200 hover:-translate-y-0.5 transition-all duration-200" onClick={()=>{window.location.href="/chat"}}>
              Go to Chat
            </button>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>
      </div>
    </nav>
  );
};

const convos = [
  { msg: "Book a deluxe room for 2 nights from Dec 24th", isAI: false },
  { msg: "Done! I've reserved Room 412 — a Deluxe Suite with ocean view for Dec 24–26. Confirmation #H8821.", isAI: true },
  { msg: "Can I get early check-in at 11am?", isAI: false },
  { msg: "Absolutely! Early check-in at 11 AM confirmed. Is there anything else you'd like to arrange?", isAI: true },
];

const features = [
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="white"/></svg>,
    title: "Instant Booking",
    description: "Guests describe what they want in plain language. Our AI handles dates, room types, and availability in seconds.",
    gradient: "from-violet-400 to-indigo-500",
    delay: 0,
    active: true,
  },
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="white"/></svg>,
    title: "Update Reservations",
    description: "Modify dates, upgrade rooms, add services — all through natural conversation with zero friction.",
    gradient: "from-pink-400 to-rose-500",
    delay: 100,
    active: true,
  },
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" fill="white"/></svg>,
    title: "Booking Details",
    description: "Retrieve any reservation instantly — confirmation numbers, check-in times, amenities, and special requests.",
    gradient: "from-teal-400 to-cyan-500",
    delay: 200,
    active: true,
  },
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M11.5 2C6.26 2 2 6.26 2 11.5S6.26 21 11.5 21c1.83 0 3.53-.51 4.98-1.39L20 22l1-1-2.4-3.54C19.49 15.03 21 13.35 21 11.5 21 6.26 16.74 2 11.5 2zm0 17c-4.14 0-7.5-3.36-7.5-7.5S7.36 4 11.5 4s7.5 3.36 7.5 7.5-3.36 7.5-7.5 7.5z" fill="white"/></svg>,
    title: "24/7 Availability",
    description: "Round-the-clock support with instant responses. No wait times, no hold music, no frustrated guests.",
    gradient: "from-amber-400 to-orange-500",
    delay: 300,
    active: false,
    eta: "Q2 2025",
  },
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" fill="white"/></svg>,
    title: "Secure & Compliant",
    description: "Enterprise-grade encryption and PCI-DSS compliance. Guest data handled with utmost care and privacy.",
    gradient: "from-green-400 to-emerald-500",
    delay: 400,
    active: false,
    eta: "Q3 2025",
  },
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" fill="white"/></svg>,
    title: "Multi-language",
    description: "Communicate with guests in 40+ languages. Break language barriers and serve a global audience effortlessly.",
    gradient: "from-blue-400 to-violet-500",
    delay: 500,
    active: false,
    eta: "Q4 2025",
  },
];




export default function App() {
  const [visibleBubbles, setVisibleBubbles] = useState(0);
  const activeCount = features.filter(f => f.active).length;
  const comingCount = features.filter(f => !f.active).length;

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleBubbles((v) => {
        if (v >= convos.length) { clearInterval(interval); return v; }
        return v + 1;
      });
    }, 900);
    return () => clearInterval(interval);
  }, []);

  const steps = [
    { num: "01", title: "Integrate in minutes", desc: "Drop our widget into your existing property management system or website with a single line of code.", color: "from-violet-50 to-indigo-50 border-violet-100" },
    { num: "02", title: "Train on your data", desc: "StayAI learns your room types, policies, pricing, and special packages automatically.", color: "from-pink-50 to-rose-50 border-pink-100" },
    { num: "03", title: "Go live instantly", desc: "Your AI concierge is ready to take bookings, answer questions, and delight guests immediately.", color: "from-teal-50 to-cyan-50 border-teal-100" },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans overflow-x-hidden">
      <NavBar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        <GradientOrb className="w-[600px] h-[600px] bg-violet-300 -top-32 -right-48" />
        <GradientOrb className="w-[400px] h-[400px] bg-indigo-200 top-1/2 -left-32" />
        <GradientOrb className="w-[300px] h-[300px] bg-pink-200 bottom-0 right-1/4" />

        <div className="max-w-6xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center w-full">
          <div>
            <div className="inline-flex items-center gap-2 bg-white border border-violet-100 rounded-full px-4 py-1.5 mb-6 shadow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-600 font-medium">AI-Powered Hospitality Platform</span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.1] tracking-tight mb-6">
              Book smarter.<br />
              <span className="bg-gradient-to-r from-violet-500 via-indigo-500 to-pink-400 bg-clip-text text-transparent">
                Stay better.
              </span>
            </h1>
            <p className="text-lg text-gray-500 leading-relaxed mb-8 max-w-lg">
              Give your guests a concierge that never sleeps. StayAI handles bookings, updates, and guest queries through natural language — instantly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <SignUpButton mode="modal" forceRedirectUrl="/chat">
                <button className="px-7 py-3.5 bg-gradient-to-r from-violet-500 to-indigo-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-violet-200 hover:-translate-y-0.5 transition-all duration-200">
                  Start free trial
                </button>
              </SignUpButton>
              <button className="px-7 py-3.5 bg-white text-gray-700 rounded-xl font-semibold text-sm border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200 flex items-center justify-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
                Watch demo
              </button>
            </div>
            <div className="mt-8 flex items-center gap-4">
              <div className="flex -space-x-2">
                {["bg-violet-400","bg-pink-400","bg-indigo-400","bg-teal-400"].map((c,i) => (
                  <div key={i} className={`w-8 h-8 rounded-full ${c} border-2 border-white`} />
                ))}
              </div>
              <p className="text-sm text-gray-500"><strong className="text-gray-700">2,400+</strong> hotels trust StayAI</p>
            </div>
          </div>

          {/* Chat Demo */}
          <div className="relative">
            <div className="relative bg-white/60 backdrop-blur-sm border border-gray-100 rounded-3xl shadow-xl shadow-violet-50 p-6 max-w-sm mx-auto">
              <div className="flex items-center gap-3 pb-4 mb-4 border-b border-gray-100">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" fill="white"/></svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">StayAI Concierge</p>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    <p className="text-xs text-gray-400">Always online</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3 min-h-[200px]">
                {convos.map((c, i) => (
                  <ChatBubble key={i} message={c.msg} isAI={c.isAI} delay={i * 100} visible={i < visibleBubbles} />
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2">
                <div className="flex-1 bg-gray-50 rounded-xl px-4 py-2.5 text-sm text-gray-400 border border-gray-100">
                  Ask anything about your stay...
                </div>
                <button className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="white"/></svg>
                </button>
              </div>
            </div>
            <div className="absolute -top-4 -left-6 bg-white rounded-xl border border-gray-100 shadow-sm px-3 py-2 text-xs font-medium text-gray-600 hidden lg:flex items-center gap-2 animate-bounce" style={{ animationDuration: "3s" }}>
              <span className="text-green-500">✓</span> Room confirmed
            </div>
            <div className="absolute -bottom-4 -right-4 bg-white rounded-xl border border-gray-100 shadow-sm px-3 py-2 text-xs font-medium text-gray-600 hidden lg:flex items-center gap-2">
              <span className="text-violet-500">⚡</span> &lt;2s response
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-gray-100 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard number={2400} suffix="+" label="Properties worldwide" />
            <StatCard number={98} suffix="%" label="Guest satisfaction" />
            <StatCard number={12} suffix="M+" label="Bookings processed" />
            <StatCard number={40} suffix="+" label="Languages supported" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-violet-500 uppercase tracking-widest mb-3">Platform services</p>
            <h2 className="text-4xl font-bold text-gray-900 tracking-tight mb-4">
              Hospitality intelligence,<br />built for the modern hotel
            </h2>
            <div className="flex items-center justify-center gap-3 mt-6">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3.5 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                {activeCount} services live
              </span>
              <span className="text-gray-300 text-sm">·</span>
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 bg-white border border-gray-200 px-3.5 py-1.5 rounded-full shadow-sm">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
                </svg>
                {comingCount} coming soon
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => <FeatureCard key={i} {...f} />)}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 px-6 bg-gradient-to-b from-white to-violet-50/40">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-violet-500 uppercase tracking-widest mb-3">Simple setup</p>
            <h2 className="text-4xl font-bold text-gray-900 tracking-tight">Live in under an hour</h2>
          </div>
          <div className="space-y-5">
            {steps.map((s, i) => (
              <div key={i} className={`flex gap-6 items-start p-6 rounded-2xl border bg-gradient-to-r ${s.color} hover:-translate-x-1 transition-transform duration-200`}>
                <div className="text-3xl font-black text-gray-200 leading-none w-10 flex-shrink-0 select-none">{s.num}</div>
                <div>
                  <h3 className="font-semibold text-gray-800 text-[15px] mb-1">{s.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 relative overflow-hidden">
        <GradientOrb className="w-[500px] h-[500px] bg-violet-200 -top-32 left-1/4 -translate-x-1/2" />
        <GradientOrb className="w-[300px] h-[300px] bg-indigo-200 bottom-0 right-1/4" />
        <div className="max-w-2xl mx-auto text-center relative z-10">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight mb-5">
            Ready to transform<br />
            <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">
              guest experience?
            </span>
          </h2>
          <p className="text-gray-500 text-lg mb-8 leading-relaxed">Join thousands of hotels using StayAI to deliver exceptional, personalized experiences at scale.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <SignUpButton mode="modal" forceRedirectUrl="/chat">
              <button className="px-8 py-4 bg-gradient-to-r from-violet-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-violet-200 hover:-translate-y-0.5 transition-all duration-200">
                Start your free 14-day trial
              </button>
            </SignUpButton>
            <button className="px-8 py-4 bg-white text-gray-700 rounded-xl font-semibold border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200">
              Talk to sales
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-4">No credit card required · Cancel anytime</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" fill="white"/></svg>
            </div>
            <span className="font-bold text-gray-700 text-sm">StayAI</span>
          </div>
          <p className="text-xs text-gray-400">© 2025 StayAI. All rights reserved.</p>
          <div className="flex gap-5 text-xs text-gray-400">
            <a href="#" className="hover:text-gray-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gray-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-gray-600 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}