import { Header } from "@/components/Header";
import { ReportForm } from "@/components/ReportForm";
import { motion } from "framer-motion";

export default function Analyze() {
  return (
    <div className="min-h-screen bg-slate-950 text-foreground">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <ReportForm />
        </motion.div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-cyan-400 to-primary opacity-20" />
    </div>
  );
}
