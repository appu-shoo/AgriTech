import { motion } from 'motion/react';
import { FlaskConical, Calculator, Leaf, Info } from 'lucide-react';
import { useState } from 'react';

export default function FertilizerGuide() {
  const [area, setArea] = useState('');
  const [crop, setCrop] = useState('Wheat');
  const [dosage, setDosage] = useState<any>(null);

  const calculate = () => {
    const a = Number(area);
    if (!a) return;
    
    // Simplified logic
    const baseDosage = {
      'Wheat': { urea: 50, dap: 25, mop: 15 },
      'Corn': { urea: 60, dap: 30, mop: 20 },
      'Soybean': { urea: 10, dap: 40, mop: 20 }
    }[crop] || { urea: 30, dap: 20, mop: 10 };

    setDosage({
      urea: baseDosage.urea * a,
      dap: baseDosage.dap * a,
      mop: baseDosage.mop * a
    });
  };

  return (
    <div className="max-w-4xl space-y-8">
      <h2 className="text-3xl font-bold text-agri-sidebar">Fertilizer Calculator & Guide</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 space-y-8"
        >
          <div className="flex items-center gap-3">
            <Calculator className="text-agri-primary w-6 h-6" />
            <h3 className="text-2xl font-bold text-agri-sidebar">Calculate Dosage</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-500 uppercase tracking-widest">Crop Type</label>
              <select 
                value={crop}
                onChange={e => setCrop(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-agri-primary"
              >
                <option>Wheat</option>
                <option>Corn</option>
                <option>Soybean</option>
                <option>Cotton</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-500 uppercase tracking-widest">Land Area (Acres)</label>
              <input
                type="number"
                placeholder="e.g. 5"
                value={area}
                onChange={e => setArea(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-agri-primary"
              />
            </div>
          </div>

          <button 
            onClick={calculate}
            className="w-full md:w-auto bg-agri-primary text-white px-8 py-3 rounded-xl font-bold shadow-md hover:bg-agri-sidebar transition-all cursor-pointer"
          >
            Calculate
          </button>

          {dosage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              {[
                { name: 'Urea', val: dosage.urea, unit: 'kg' },
                { name: 'DAP', val: dosage.dap, unit: 'kg' },
                { name: 'MOP', val: dosage.mop, unit: 'kg' }
              ].map(item => (
                <div key={item.name} className="bg-agri-bg border border-agri-primary/20 p-6 rounded-2xl text-center">
                  <p className="text-xs font-bold text-agri-primary uppercase tracking-widest mb-1">{item.name}</p>
                  <p className="text-3xl font-black text-agri-sidebar">{item.val} <span className="text-sm font-normal">{item.unit}</span></p>
                </div>
              ))}
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 space-y-6"
        >
          <div className="flex items-center gap-3">
            <Leaf className="text-green-600 w-6 h-6" />
            <h3 className="text-2xl font-bold text-agri-sidebar">Organic Alternatives</h3>
          </div>
          <ul className="space-y-4">
            <li className="flex gap-3">
              <CheckCircle size={20} className="text-agri-primary shrink-0" />
              <p className="text-gray-700 font-medium"><span className="font-bold">Compost:</span> Rich in nutrients, improves soil structure.</p>
            </li>
            <li className="flex gap-3">
              <CheckCircle size={20} className="text-agri-primary shrink-0" />
              <p className="text-gray-700 font-medium"><span className="font-bold">Green Manure:</span> Leguminous crops plowed into soil.</p>
            </li>
            <li className="flex gap-3">
              <CheckCircle size={20} className="text-agri-primary shrink-0" />
              <p className="text-gray-700 font-medium"><span className="font-bold">Vermicompost:</span> Earthworm castings for rapid nutrient release.</p>
            </li>
          </ul>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex gap-4 mt-6">
            <Info className="text-blue-600 shrink-0" />
            <p className="text-sm text-blue-800 font-medium">Use a balanced mix of organic and synthetic fertilizers for optimal yield.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function CheckCircle({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
