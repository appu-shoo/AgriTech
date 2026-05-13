import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, Loader2, Info, TrendingUp, MapPin, Wind, Thermometer, Droplets } from 'lucide-react';
import { predictYield } from '../../services/gemini';
import React from 'react';

export default function YieldPrediction() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [formData, setFormData] = useState({
    cropType: 'Wheat',
    area: '',
    soilType: 'Black Soil',
    rainfall: '',
    temp: '',
    humidity: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    
    const params = {
      cropType: formData.cropType,
      area: Number(formData.area),
      soilType: formData.soilType,
      rainfall: Number(formData.rainfall),
      temp: Number(formData.temp),
      humidity: Number(formData.humidity)
    };

    const prediction = await predictYield(params);
    setResult(prediction);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl space-y-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-black text-emerald-500 uppercase tracking-[0.3em]">Harvest Analytics</h2>
        <h3 className="text-4xl font-black text-white tracking-tight">Yield Output Forecaster</h3>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 p-10 rounded-[40px] border border-slate-800 card-shadow"
      >
        <p className="text-slate-400 mb-10 leading-relaxed font-medium">
          Calculate projected harvest volume using historical climate data and soil composition modeling.
        </p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Crop</label>
            <select
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl focus:outline-none focus:border-emerald-500 text-white custom-select"
              value={formData.cropType}
              onChange={e => setFormData({...formData, cropType: e.target.value})}
            >
              <option value="Wheat">Wheat</option>
              <option value="Rice">Rice</option>
              <option value="Maize">Maize</option>
              <option value="Soybean">Soybean</option>
              <option value="Cotton">Cotton</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Land Area (Acres)</label>
            <input
              type="number"
              required
              placeholder="e.g. 5"
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
              value={formData.area}
              onChange={e => setFormData({...formData, area: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Soil Composition</label>
            <select
              className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl focus:outline-none focus:border-emerald-500 text-white custom-select"
              value={formData.soilType}
              onChange={e => setFormData({...formData, soilType: e.target.value})}
            >
              <option value="Black Soil">Black Soil</option>
              <option value="Alluvial Soil">Alluvial Soil</option>
              <option value="Red Soil">Red Soil</option>
              <option value="Laterite Soil">Laterite Soil</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Ambient Temp (°C)</label>
            <div className="relative">
              <Thermometer className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
              <input
                type="number"
                required
                placeholder="e.g. 28"
                className="w-full pl-12 pr-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
                value={formData.temp}
                onChange={e => setFormData({...formData, temp: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Atmospheric Humidity (%)</label>
            <div className="relative">
              <Droplets className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
              <input
                type="number"
                required
                placeholder="0-100"
                className="w-full pl-12 pr-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
                value={formData.humidity}
                onChange={e => setFormData({...formData, humidity: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Precipitation (mm)</label>
            <div className="relative">
              <Wind className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
              <input
                type="number"
                required
                placeholder="e.g. 800"
                className="w-full pl-12 pr-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-colors"
                value={formData.rainfall}
                onChange={e => setFormData({...formData, rainfall: e.target.value})}
              />
            </div>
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
                  Processing Synthetic Models...
                </>
              ) : (
                'Execute Prediction'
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
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-8 rounded-3xl relative overflow-hidden group">
              <TrendingUp className="absolute -right-4 -bottom-4 text-emerald-500/10 w-32 h-32" />
              <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-4">Estimated Yield</h4>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-white">{result.predictedYield}</span>
                <span className="text-emerald-500 font-black text-sm uppercase">Tons</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 text-center">Prediction Confidence</h4>
              <div className="relative h-24 flex items-center justify-center">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle
                    cx="40"
                    cy="40"
                    r="36"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-800"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="36"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={226}
                    strokeDashoffset={226 - (226 * parseInt(result.confidence)) / 100}
                    className="text-emerald-500 transition-all duration-1000"
                  />
                </svg>
                <span className="absolute text-xl font-black text-white">{result.confidence}</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl md:col-span-1">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Contributing Factors</h4>
              <ul className="space-y-3">
                {result.factors && Array.isArray(result.factors) ? result.factors.map((factor: string, i: number) => (
                   <li key={i} className="flex items-center gap-2 text-slate-300 text-sm font-medium">
                     <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                     {factor}
                   </li>
                )) : (
                  <p className="text-slate-400 text-xs italic">Factors analysis unavailable</p>
                )}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
