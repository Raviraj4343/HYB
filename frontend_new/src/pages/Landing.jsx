import React from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Globe,
  HelpCircle,
  Mail,
  MessageSquare,
  ShieldCheck,
  Store,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppLogo } from '@/components/ui/AppLogo';

const platformFeatures = [
  {
    title: 'Help Requests',
    description: 'Post or pick up notes, medicine, food, and campus tasks fast.',
    icon: HelpCircle,
    iconStyle: 'bg-primary/15 text-primary border-primary/20',
  },
  {
    title: 'Marketplace',
    description: 'Buy, sell, borrow, and lend books, gadgets, cycles, and gear.',
    icon: Store,
    iconStyle: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
  {
    title: 'Real-time Chat',
    description: 'Private 1-to-1 messaging with image sharing and read receipts.',
    icon: MessageSquare,
    iconStyle: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  },
  {
    title: 'Global Chat',
    description: 'Shared campus room for quick questions and announcements.',
    icon: Globe,
    iconStyle: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  },
  {
    title: 'Live Alerts',
    description: 'Instant notifications for offers, deals, and status updates.',
    icon: Bell,
    iconStyle: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  },
  {
    title: 'Peer Directory',
    description: 'Discover students, browse profiles, and track help streaks.',
    icon: Users,
    iconStyle: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20',
  },
  {
    title: 'AI Moderation',
    description: 'Filters spam, unsafe listings, and validates user reports.',
    icon: ShieldCheck,
    iconStyle: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  },
  {
    title: 'Verified Campus',
    description: 'Email-verified accounts with role-based safety controls.',
    icon: UserCheck,
    iconStyle: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  },
];

const steps = [
  {
    step: '01',
    title: 'Verify & join',
    description: 'Create your account and verify your email in seconds to unlock the campus network.',
  },
  {
    step: '02',
    title: 'Post or browse',
    description: 'Request help, offer a hand, or list items to sell and borrow on the marketplace.',
  },
  {
    step: '03',
    title: 'Chat & resolve',
    description: 'Coordinate privately in real time and mark tasks complete once you are done.',
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

export default function Landing() {
  const [isAboutOpen, setIsAboutOpen] = React.useState(false);
  const [isContactOpen, setIsContactOpen] = React.useState(false);

  return (
    <div className="min-h-screen min-h-dvh bg-background text-foreground flex flex-col relative overflow-x-hidden">
      {/* Subtle Background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse 75% 55% at 50% 0%, #000 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 55% at 50% 0%, #000 35%, transparent 100%)',
          }}
        />
        <div className="absolute left-1/2 -top-40 h-[460px] w-[780px] -translate-x-1/2 rounded-full bg-primary/15 blur-[130px]" />
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-20 w-full border-b border-white/[0.06] bg-background/75 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <AppLogo to="/" size="sm" />

          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How it works
            </a>
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              About
            </button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Button
              asChild
              size="sm"
              className="rounded-lg h-9 px-4 text-sm font-medium shadow-sm shadow-primary/20"
            >
              <Link to="/register">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10 w-full">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-16 sm:pb-20 text-center">
          <motion.div
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-zinc-300 mb-7">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Built for campus communities
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-semibold text-white tracking-[-0.03em] leading-[1.08]">
              Peer help, marketplace &amp; chat{' '}
              <span className="bg-gradient-to-r from-primary via-violet-400 to-purple-300 bg-clip-text text-transparent">
                in one clean space
              </span>
            </h1>

            <p className="mt-5 sm:mt-6 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Help Your Buddy connects students to request support, trade essentials, and message securely—all moderated for a safe campus experience.
            </p>

            <div className="mt-8 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-11 px-6 rounded-xl text-sm font-medium shadow-lg shadow-primary/20 w-full sm:w-auto"
              >
                <Link to="/register">
                  Create free account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 px-6 rounded-xl text-sm font-medium border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-zinc-200 w-full sm:w-auto"
              >
                <Link to="/login">Sign in to workspace</Link>
              </Button>
            </div>

            <p className="mt-6 text-xs text-zinc-500 tracking-wide">
              Email-verified accounts &middot; Real-time Socket.IO &middot; AI safety filters
            </p>
          </motion.div>
        </section>

        {/* Features Grid */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-xl mb-8 sm:mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
              Platform
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white">
              Everything your campus needs
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Focused tools built for fast peer coordination without the noise.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
          >
            {platformFeatures.map(({ title, description, icon: Icon, iconStyle }) => (
              <div
                key={title}
                className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-200 hover:bg-white/[0.05] hover:border-white/[0.15]"
              >
                <div
                  className={`mb-4 flex h-9 w-9 items-center justify-center rounded-lg border ${iconStyle}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-white mb-1.5 tracking-tight">
                  {title}
                </h3>
                <p className="text-[13px] text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </motion.div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="rounded-3xl border border-white/[0.07] bg-white/[0.02] p-6 sm:p-10">
            <div className="max-w-lg mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
                Workflow
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white">
                How it works
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
              {steps.map(({ step, title, description }) => (
                <div key={step} className="relative flex flex-col gap-2">
                  <span className="text-xs font-mono font-medium text-primary/90 tracking-widest">
                    {step}
                  </span>
                  <h3 className="text-base font-semibold text-white tracking-tight">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent px-6 py-12 sm:px-12 sm:py-14 text-center">
            <div className="pointer-events-none absolute left-1/2 -bottom-24 h-56 w-[480px] -translate-x-1/2 rounded-full bg-primary/15 blur-[100px]" />
            <div className="relative z-10 max-w-xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white">
                Ready to join your campus network?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground">
                Start asking, helping, and trading with verified peers in under a minute.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button asChild className="h-10 px-6 rounded-xl text-sm font-medium w-full sm:w-auto">
                  <Link to="/register">
                    Get started free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsContactOpen(true)}
                  className="h-10 px-5 rounded-xl text-sm text-muted-foreground hover:text-white w-full sm:w-auto"
                >
                  Contact us
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-background/60 backdrop-blur-md py-7">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <AppLogo to="/" size="sm" />
            <span className="text-white/15">|</span>
            <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => setIsContactOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Contact
            </button>
            <Link to="/login" className="hover:text-white transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AnimatePresence>
        {isAboutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAboutOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0d0d12] border border-white/10 rounded-2xl p-7 max-w-md w-full relative shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setIsAboutOpen(false)}
                aria-label="Close modal"
                className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex flex-col items-center text-center space-y-4">
                <img
                  src="/Ravi%20Raj.jpeg"
                  alt="Ravi Raj"
                  className="w-24 h-24 rounded-full object-cover border-2 border-primary/30 shadow-lg"
                />
                <div>
                  <h3 className="text-xl font-semibold text-white font-display">About the Creator</h3>
                  <p className="text-xs text-primary font-medium mt-1">Ravi Raj</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  I built <strong className="text-white font-medium">Help Your Buddy</strong> to give students a trusted, distraction-free space to share knowledge, trade essentials, and support each other.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {isContactOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsContactOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0d0d12] border border-white/10 rounded-2xl p-7 max-w-md w-full relative shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setIsContactOpen(false)}
                aria-label="Close modal"
                className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/15 text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-semibold text-white font-display">Contact</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Have questions, feedback, or want to contribute? Reach out directly via email.
                </p>
                <a
                  href="mailto:raviraj06112005@gmail.com"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-primary hover:bg-white/[0.08] transition-colors"
                >
                  raviraj06112005@gmail.com
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
