import { motion } from 'motion/react';
import { RefreshCw, TrendingUp, TrendingDown, Clock } from 'lucide-react';

export default function MarketPrices() {
  const prices = [
    { crop: 'Wheat (Lokwan)', price: 2350, change: 50, trend: 'up', date: 'Today' },
    { crop: 'Soybean', price: 4800, change: -20, trend: 'down', date: 'Today' },
    { crop: 'Corn (Maize)', price: 2100, change: 10, trend: 'up', date: 'Yesterday' },
    { crop: 'Gram (Chana)', price: 5200, change: 100, trend: 'up', date: 'Today' },
    { crop: 'Onion', price: 1800, change: -150, trend: 'down', date: 'Today' },
  ];

  return (
    <div className="max-w-4xl space-y-8">
      <h2 className="text-3xl font-bold text-agri-sidebar">Real-Time Market Prices</h2>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden"
      >
        <div className="p-8 border-bottom border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h3 className="text-2xl font-bold text-agri-sidebar">Mandi Prices (Indore Region)</h3>
            <p className="text-gray-500 flex items-center gap-2 mt-1">
              <Clock size={14} /> Last updated: 2 hours ago
            </p>
          </div>
          <button className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border-2 border-agri-primary text-agri-primary font-bold hover:bg-agri-primary hover:text-white transition-all cursor-pointer">
            <RefreshCw size={18} /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/80 border-y border-gray-100">
                <th className="px-8 py-4 font-bold text-gray-700">Crop</th>
                <th className="px-8 py-4 font-bold text-gray-700">Price (per Quintal)</th>
                <th className="px-8 py-4 font-bold text-gray-700">Change</th>
                <th className="px-8 py-4 font-bold text-gray-700">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {prices.map((p, i) => (
                <motion.tr 
                  key={p.crop}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-8 py-6 font-bold text-gray-800">{p.crop}</td>
                  <td className="px-8 py-6 font-bold text-xl text-agri-sidebar">₹{p.price.toLocaleString()}</td>
                  <td className="px-8 py-6 font-medium">
                    <div className={`flex items-center gap-1 ${p.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                      {p.trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      ₹{Math.abs(p.change)}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-gray-500 font-medium">{p.date}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
