import { motion } from 'motion/react';
import { CloudSun, Sprout, Bell, TrendingUp, Megaphone } from 'lucide-react';
import { User } from '../../types';
import { useEffect, useState } from 'react';
import { db, OperationType, handleFirestoreError } from '../../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

interface FarmerDashboardProps {
  user: User;
}

export default function FarmerDashboard({ user }: FarmerDashboardProps) {
  const [advisories, setAdvisories] = useState<any[]>([]);

  useEffect(() => {
    const path = 'advisories';
    const q = query(collection(db, path), limit(5));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ads = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAdvisories(ads);
    }, (error) => {
      console.error("Advisories fetch error:", error);
      // Don't throw here to avoid render loops, just show console warning
    });

    return () => unsubscribe();
  }, []);

  const stats = [
    { label: 'Weather Today', value: '28°C, Sunny', icon: CloudSun, color: 'text-amber-500' },
    { label: 'Active Crops', value: 'Wheat, Corn', icon: Sprout, color: 'text-green-500' },
    { label: 'Alerts', value: '2 New', icon: Bell, color: 'text-red-500' },
    { label: 'Market Trend', value: '+5% Up', icon: TrendingUp, color: 'text-blue-500' },
  ];

  const advisoriesUI = advisories.length > 0 ? advisories : [
    { id: '1', type: 'general', message: 'No new advisories at the moment. Stay tuned for seasonal updates.', color: 'bg-green-50 border-green-200 text-green-800' }
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-black text-emerald-500 uppercase tracking-[0.3em]">Operational Dashboard</h2>
        <h3 className="text-4xl font-black text-white tracking-tight">Real-Time Field Metrics</h3>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-800 card-shadow relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
              <stat.icon size={48} />
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{stat.label}</p>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded bg-slate-800 border border-slate-700`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className="text-2xl font-black text-white tracking-tight">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Advisory Section */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-slate-900 rounded-3xl shadow-lg border border-slate-800 card-shadow overflow-hidden"
      >
        <div className="p-8 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Megaphone className="text-emerald-500 w-6 h-6" />
            <h3 className="text-xl font-black text-white uppercase tracking-wider">System Advisories</h3>
          </div>
          <div className="px-3 py-1 bg-slate-800 rounded text-[10px] font-bold text-slate-400 border border-slate-700">
            LATEST BROADCASTS
          </div>
        </div>

        <div className="p-8 space-y-4">
          {advisoriesUI.map((ad, i) => (
            <motion.div
              key={ad.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + (i * 0.1) }}
              className={`p-6 rounded-2xl border flex items-start gap-5 transition-all hover:translate-x-1 ${
                ad.type === 'pest' ? 'bg-red-500/10 border-red-500/20 text-red-200' :
                ad.type === 'weather' ? 'bg-blue-500/10 border-blue-500/20 text-blue-200' :
                'bg-emerald-500/10 border-emerald-500/20 text-emerald-200'
              }`}
            >
              <div className={`mt-1 p-2 rounded ${
                ad.type === 'pest' ? 'bg-red-500 text-slate-950' :
                ad.type === 'weather' ? 'bg-blue-500 text-slate-950' :
                'bg-emerald-500 text-slate-950'
              }`}>
                <Bell size={16} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-70">
                  {ad.type} ALERT • {
                    ad.createdAt?.seconds 
                      ? new Date(ad.createdAt.seconds * 1000).toLocaleDateString()
                      : ad.createdAt instanceof Date
                        ? ad.createdAt.toLocaleDateString()
                        : 'LIVE'
                  }
                </p>
                <p className="font-bold text-lg leading-relaxed">
                  {ad.message}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
