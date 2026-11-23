import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { DISCLAIMER } from "@/lib/labels";
import { useAuth } from "@/lib/auth";

export function PublicHeader() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          <Link to="/features" className="hover:text-foreground">सुविधाएँ</Link>
          <Link to="/pricing" className="hover:text-foreground">प्लान</Link>
          <Link to="/about" className="hover:text-foreground">हमारे बारे में</Link>
          <Link to="/contact" className="hover:text-foreground">संपर्क</Link>
        </nav>
        {user ? (
          <Button asChild size="sm"><Link to="/dashboard">डैशबोर्ड</Link></Button>
        ) : (
          <div className="flex gap-2">
            <Button asChild size="sm" variant="ghost"><Link to="/login">लॉगिन</Link></Button>
            <Button asChild size="sm" variant="saffron"><Link to="/register">रजिस्टर</Link></Button>
          </div>
        )}
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-16 bg-navy text-navy-foreground">
      <div className="h-1 tricolor-bar" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 text-sm opacity-80">पढ़ो स्मार्ट. प्रैक्टिस डेली. बोर्ड में स्कोर करो.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm opacity-90">
          <Link to="/about">About</Link><Link to="/features">Features</Link>
          <Link to="/pricing">Pricing</Link><Link to="/contact">Contact</Link>
          <Link to="/privacy-policy">Privacy Policy</Link><Link to="/terms">Terms</Link>
          <Link to="/disclaimer">Disclaimer</Link>
          <Link to="/delete-account">Delete Account</Link>
        </div>
        <p className="text-xs leading-relaxed opacity-70">{DISCLAIMER}</p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
    </div>
  );
}

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PublicLayout>
      <article className="prose-note mx-auto max-w-3xl px-4 py-12">
        <h1 className="mb-6 text-3xl font-bold text-navy">{title}</h1>
        {children}
      </article>
    </PublicLayout>
  );
}
