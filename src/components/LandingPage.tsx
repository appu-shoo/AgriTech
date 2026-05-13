import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Sprout } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-agri-bg flex flex-col items-center justify-center p-4 geometric-grid">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center max-w-2xl"
      >
        <div className="bg-slate-900 p-12 rounded-3xl border border-slate-800 card-shadow mb-12 relative overflow-hidden group">
          <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="w-48 h-48 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-8 mx-auto border border-emerald-500/20">
            <Sprout className="w-24 h-24 text-emerald-500" />
          </div>
          <h2 className="text-5xl font-black text-white mb-2 tracking-tighter">SURAKSHA <span className="text-emerald-500 font-light">v2.4</span></h2>
          <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">System Synchronized • Satellite Linked</p>
        </div>

        <motion.h1 
          className="text-7xl font-black text-white mb-6 tracking-tight"
          whileHover={{ scale: 1.02 }}
        >
          AGRI-<span className="text-emerald-500">SYNC</span>
        </motion.h1>
        
        <p className="text-slate-400 text-xl mb-12 font-medium max-w-md">
          Next-generation intelligent agriculture engine for precision farming and yield optimization.
        </p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/login')}
          className="bg-emerald-500 text-slate-950 px-12 py-5 rounded-xl text-xl font-black shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all cursor-pointer uppercase tracking-widest"
        >
          Initialize System
        </motion.button>
      </motion.div>
    </div>
  );
}
