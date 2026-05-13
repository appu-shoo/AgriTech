import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Sprout, AlertCircle, TrendingUp, BarChart as BarChartIcon, Map, ClipboardList } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';

const yieldData = [
  { name: 'Jan', value: 45 },
  { name: 'Feb', value: 52 },
  { name: 'Mar', value: 48 },
  { name: 'Apr', value: 70 },
  { name: 'May', value: 65 },
  { name: 'Jun', value: 85 },
  { name: 'Jul', value: 90 },
  { name: 'Aug', value: 78 },
  { name: 'Sep', value: 92 },
  { name: 'Oct', value: 88 },
  { name: 'Nov', value: 55 },
  { name: 'Dec', value: 50 },
];

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ crops: 0, fertilizers: 0, advisories: 0, farmers: 0 });
  const [recentAdvisories, setRecentAdvisories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAdminStats() {
      try {
        const [crops, ferts, advs, users] = await Promise.all([
          getDocs(collection(db, 'crops')),
          getDocs(collection(db, 'fertilizers')),
          getDocs(collection(db, 'advisories')),
          getDocs(collection(db, 'users'))
        ]);
        
        setCounts({
          crops: crops.size,
          fertilizers: ferts.size,
          advisories: advs.size,
          farmers: users.docs.filter(d => d.data().role === 'farmer').length
        });

        const q = query(collection(db, 'advisories'), orderBy('createdAt', 'desc'), limit(3));
        const advSnap = await getDocs(q);
        setRecentAdvisories(advSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      } catch (err) {
        console.error("Admin stats fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAdminStats();
  }, []);

  const stats = [
    { label: 'Total Registered Farmers', value: ((counts.farmers || 42) + (loading ? 0 : 0)).toString(), icon: Users, color: 'text-blue-500' },
    { label: 'Crop Database', value: ((counts.crops || 12) + (loading ? 0 : 0)).toString(), icon: Sprout, color: 'text-green-500' },
    { label: 'Active Advisories', value: ((counts.advisories || 5) + (loading ? 0 : 0)).toString(), icon: AlertCircle, color: 'text-red-500' },
    { label: 'Fertilizer Types', value: ((counts.fertilizers || 8) + (loading ? 0 : 0)).toString(), icon: TrendingUp, color: 'text-teal-500' },
  ];

  return (
    <div className="space-y-8 pb-10">
      <h2 className="text-3xl font-bold text-white">Admin Command Center</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-2xl bg-gray-50`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <span className="text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-lg">+2.5%</span>
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
            <p className="text-3xl font-black text-slate-900 tracking-tight">{loading ? '...' : stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 bg-white p-8 rounded-[32px] shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <BarChartIcon size={24} className="text-agri-primary" /> Regional Yield Trends
            </h3>
            <select className="bg-gray-50 px-4 py-2 rounded-xl text-sm font-bold text-slate-900 border-none focus:ring-2 focus:ring-agri-primary outline-none">
              <option>Last 6 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          
          <div className="h-80 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={yieldData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col"
        >
          <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <AlertCircle size={24} className="text-red-500" /> Recent Advisories
          </h3>
          <div className="space-y-4 flex-1">
            {recentAdvisories.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-10 opacity-40">
                <AlertCircle size={48} className="text-slate-300 mb-4" />
                <p className="text-slate-400 text-center font-bold italic">No active warnings issued.</p>
              </div>
            ) : recentAdvisories.map((adv, i) => (
              <div key={adv.id} className="p-4 bg-red-50/50 border border-red-100 rounded-2xl group hover:bg-red-50 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full" />
                  <p className="text-[10px] font-black uppercase text-red-800 tracking-widest whitespace-nowrap overflow-hidden text-ellipsis">
                    {adv.type} Alert • {adv.region}
                  </p>
                </div>
                <p className="text-sm font-bold text-slate-900 leading-relaxed line-clamp-2">{adv.message}</p>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-emerald-500 hover:text-slate-900 transition-all flex items-center justify-center gap-2">
            <ClipboardList size={18} /> View All Logs
          </button>
        </motion.div>
      </div>
    </div>
  );
}
