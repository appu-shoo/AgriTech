import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sprout, Loader2, Info, CheckCircle2 } from 'lucide-react';
import { getCropRecommendation } from '../../services/gemini';
import React from 'react';

export default function CropRecommendation() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [formData, setFormData] = useState({
    n: '',
    p: '',
    k: '',
    ph: '',
    rainfall: '',
    location: 'Indore'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    
    const params = {
      n: Number(formData.n),
      p: Number(formData.p),
      k: Number(formData.k),
      ph: Number(formData.ph),
      rainfall: Number(formData.rainfall),
      location: formData.location
    };

    const recommendation = await getCropRecommendation(params);
    setResult(recommendation);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl space-y-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-black text-emerald-500 uppercase tracking-[0.3em]">ML Analysis Engine</h2>
        <h3 className="text-4xl font-black text-white tracking-tight">Crop Suitability Predictor</h3>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 p-10 rounded-3xl border border-slate-800 card-shadow"
      >
        <p className="text-slate-400 mb-10 leading-relaxed font-medium">
          Input environmental and soil telemetry to generate high-accuracy crop recommendations.
        </p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Nitrogen (N)</label>
            <input
              type="number"
              required
              placeholder="0-200 mg/kg"
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
              value={formData.n}
              onChange={e => setFormData({...formData, n: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Phosphorus (P)</label>
            <input
              type="number"
              required
              placeholder="0-200 mg/kg"
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
              value={formData.p}
              onChange={e => setFormData({...formData, p: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Potassium (K)</label>
            <input
              type="number"
              required
              placeholder="0-200 mg/kg"
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
              value={formData.k}
              onChange={e => setFormData({...formData, k: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Soil pH Level</label>
            <input
              type="number"
              step="0.1"
              required
              placeholder="0.0 - 14.0"
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
              value={formData.ph}
              onChange={e => setFormData({...formData, ph: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Annual Rainfall (mm)</label>
            <input
              type="number"
              required
              placeholder="e.g. 1000"
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
              value={formData.rainfall}
              onChange={e => setFormData({...formData, rainfall: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Geographic Sector</label>
            <select
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-white custom-select"
              value={formData.location}
              onChange={e => setFormData({...formData, location: e.target.value})}
            >
              <option value="Indore">Sector: Indore</option>
              <option value="Bhopal">Sector: Bhopal</option>
              <option value="Delhi">Sector: Delhi</option>
              <option value="Mumbai">Sector: Mumbai</option>
            </select>
          </div>

          <div className="md:col-span-2 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 text-slate-950 py-5 rounded-2xl font-black text-lg shadow-lg shadow-emerald-500/10 hover:bg-emerald-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 uppercase tracking-widest"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Running Neural Network...
                </>
              ) : (
                'Generate Prediction'
              )}
            </button>
          </div>
        </form>
      </motion.div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-emerald-500/10 border border-emerald-500/30 p-10 rounded-3xl space-y-8 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sprout size={120} />
            </div>
            
            <div className="flex items-center gap-4 text-emerald-400">
              <CheckCircle2 size={40} />
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">Primary Recommended Crop</h4>
                <h3 className="text-4xl font-black text-white tracking-tight">{result.recommendedCrop}</h3>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Info className="text-emerald-500" size={18} />
                  <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Prediction Logic</h4>
                </div>
                <p className="text-emerald-100/70 leading-relaxed font-medium italic">"{result.reasoning}"</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Sprout className="text-emerald-500" size={18} />
                  <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Deployment Strategy</h4>
                </div>
                <p className="text-emerald-100/70 leading-relaxed font-medium italic">"{result.cultivationTips}"</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
