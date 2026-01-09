import { Link } from "wouter";
import { Header } from "@/components/Header";
import { ArrowRight, ShieldCheck, Zap, HeartPulse, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";

// Features data
const features = [
  {
    icon: <Zap className="w-6 h-6 text-amber-500" />,
    title: "Instant Analysis",
    description: "Get immediate explanations for complex medical jargon and lab results."
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-primary" />,
    title: "Secure & Private",
    description: "Your health data is processed securely and never shared with third parties."
  },
  {
    icon: <HeartPulse className="w-6 h-6 text-rose-500" />,
    title: "Patient Focused",
    description: "Designed to help you understand your health better and ask the right questions."
  }
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 lg:pt-32 bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/15 text-primary font-medium text-sm mb-6 border border-primary/30">
                AI-Powered Medical Interpretation
              </span>
              <h1 className="text-5xl lg:text-7xl font-display font-bold text-slate-50 tracking-tight leading-[1.1]">
                Understand your medical reports <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-400">clearly</span>.
              </h1>
            </motion.div>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed"
            >
              Upload lab results, discharge summaries, or doctor's notes. Get simple, plain-English explanations instantly.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <Link href="/analyze">
                <button className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-lg bg-primary text-white shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2">
                  Analyze My Report
                  <ArrowRight className="w-5 h-5" />
                </button>
              </Link>
              <Link href="/history">
                <button className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-lg bg-slate-900/70 text-slate-100 border border-slate-600 shadow-sm hover:bg-slate-800 hover:border-slate-400 transition-all duration-300">
                  View History
                </button>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Decorative background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl -z-0 pointer-events-none opacity-60">
          <div className="absolute top-20 left-10 w-96 h-96 bg-cyan-500/25 rounded-full blur-3xl mix-blend-screen animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute top-40 right-10 w-96 h-96 bg-sky-500/25 rounded-full blur-3xl mix-blend-screen animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-950 border-t border-slate-800">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-8 rounded-2xl bg-slate-900/70 border border-slate-800 hover:shadow-xl hover:border-primary/40 transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-slate-900 rounded-xl shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-50 mb-3">{feature.title}</h3>
                <p className="text-slate-300 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-8">
            <Stethoscope className="w-6 h-6 text-primary" />
            <span className="font-display font-bold text-xl text-white">MediClear</span>
          </div>
          <p className="max-w-md mx-auto text-sm mb-8 text-slate-400">
            MediClear uses advanced AI to simplify medical documents. It is an educational tool and does not provide medical diagnosis or treatment advice.
          </p>
          <div className="text-xs text-slate-500">
            © 2024 MediClear Analysis. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
