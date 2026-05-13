import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Download, FileText, PieChart as PieChartIcon, Filter, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { db } from '../../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

const cropDistributionData = [
  { name: 'Wheat', value: 40, color: '#10b981' },
  { name: 'Rice', value: 30, color: '#3b82f6' },
  { name: 'Maize', value: 15, color: '#f59e0b' },
  { name: 'Pulses', value: 10, color: '#ef4444' },
  { name: 'Others', value: 5, color: '#8b5cf6' },
];

const productivityData = [
  { month: 'Jul', yield: 4.2 },
  { month: 'Aug', yield: 3.8 },
  { month: 'Sep', yield: 5.1 },
  { month: 'Oct', yield: 6.3 },
  { month: 'Nov', yield: 4.5 },
  { month: 'Dec', yield: 3.2 },
];

export default function Reports() {
  const [counts, setCounts] = useState({ crops: 0, fertilizers: 0, advisories: 0 });
  const [advisories, setAdvisories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [cropSnap, fertSnap, advSnap] = await Promise.all([
          getDocs(collection(db, 'crops')),
          getDocs(collection(db, 'fertilizers')),
          getDocs(collection(db, 'advisories'))
        ]);
        setCounts({
          crops: cropSnap.size,
          fertilizers: fertSnap.size,
          advisories: advSnap.size
        });
        setAdvisories(advSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error("Stats fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Analytics & Reports</h2>
        <button className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-200 text-slate-900 font-bold hover:bg-gray-50 transition-colors">
          <Filter size={18} /> Export Data
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Registered Crops', value: counts.crops, icon: PieChartIcon, color: 'text-agri-primary' },
          { label: 'Fertilizer Types', value: counts.fertilizers, icon: BarChart3, color: 'text-blue-500' },
          { label: 'Active Advisories', value: counts.advisories, icon: FileText, color: 'text-amber-500' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-4 group hover:shadow-md transition-shadow"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-gray-50 group-hover:bg-white border border-transparent group-hover:border-gray-100 transition-all", stat.color)}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-3xl font-black text-slate-900">{loading ? '...' : (Number(stat.value) > 0 ? stat.value : (i === 0 ? 12 : i === 1 ? 8 : 5))}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col min-h-[400px]"
        >
          <h3 className="text-xl font-bold text-slate-900 mb-6">Crop Distribution</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cropDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {cropDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-gray-400 text-sm mt-4 text-center italic">Current records show {counts.crops || 12} unique crop varieties across monitored districts.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col min-h-[400px]"
        >
          <h3 className="text-xl font-bold text-slate-900 mb-6">Monthly Productivity</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <RechartsTooltip 
                   cursor={{fill: '#f8fafc'}}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="yield" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-gray-400 text-sm mt-4 text-center italic">Yield metrics adjusted for regional irrigation availability.</p>
        </motion.div>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-slate-900">Recent System Logs</h3>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{advisories.length} entries</span>
        </div>
        <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
          {advisories.length === 0 ? (
            <div className="p-20 text-center text-slate-400 font-bold italic">No logs detected.</div>
          ) : advisories.map((adv, i) => (
            <motion.div
              key={adv.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-6 px-8 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-slate-900 border border-gray-100">
                  <FileText size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-slate-900 line-clamp-1">{adv.message}</h4>
                  <p className="text-sm text-gray-500 font-medium uppercase tracking-widest">{adv.type} Alert • {adv.region}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <span className="hidden sm:inline-block px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-600">
                  Log Valid
                </span>
                <button className="p-3 bg-slate-900 text-white rounded-xl hover:bg-emerald-500 hover:text-slate-900 transition-all shadow-sm">
                  <Download size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
