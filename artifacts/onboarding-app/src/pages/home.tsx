import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, ShieldCheck, MessageSquareText } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-900/20 rounded-full blur-[120px] pointer-events-none" />

      <header className="container mx-auto px-6 h-20 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground">
            <CheckCircle className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">Onboard</span>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild className="hidden sm:inline-flex text-muted-foreground hover:text-foreground">
            <Link href="/sign-in">Sign In</Link>
          </Button>
          <Button asChild className="shadow-sm">
            <Link href="/sign-up">Get Started</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-6 pt-20 pb-32">
        <div className="max-w-3xl text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-balance">
            Your First Day, <br />
            <span className="text-primary">Mastered.</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            The intelligent onboarding companion that guides you through setup, answers your questions, and gets you integrated with the team faster.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base shadow-lg" asChild>
              <Link href="/sign-up">
                Start Your Journey <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-base bg-background/50 backdrop-blur-sm" asChild>
              <Link href="/sign-in">Sign In to Dashboard</Link>
            </Button>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <FeatureCard 
            icon={<CheckCircle className="h-6 w-6 text-primary" />}
            title="Guided Checklist"
            description="Clear, role-specific tasks that take the guesswork out of your first week setup."
          />
          <FeatureCard 
            icon={<MessageSquareText className="h-6 w-6 text-primary" />}
            title="AI Companion"
            description="Ask questions about company policies, IT setup, or HR benefits anytime."
          />
          <FeatureCard 
            icon={<ShieldCheck className="h-6 w-6 text-primary" />}
            title="HR & Admin Views"
            description="Managers can track progress across departments to ensure no new hire is left behind."
          />
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border/50 relative z-10">
        <p>© {new Date().getFullYear()} Onboard Companion. Internal IT Tooling.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-6 rounded-2xl bg-card/50 border border-border backdrop-blur-sm flex flex-col items-center text-center space-y-4 hover:border-primary/50 transition-colors">
      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
        {icon}
      </div>
      <h3 className="font-semibold text-lg">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  );
}
