import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FlaskConical, Plus, Search, Edit2, Trash2, Loader2, Info } from 'lucide-react';
import { cn } from '../../lib/utils';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, onSnapshot, addDoc, query, orderBy, deleteDoc, doc } from 'firebase/firestore';

export default function ManageFertilizers() {
  const [fertilizers, setFertilizers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newFert, setNewFert] = useState({ name: '', type: 'Nitrogenous', usage: 'General Purpose', stock: '0 Tons' });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const path = 'fertilizers';
    const q = query(collection(db, path), orderBy('name', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fertList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setFertilizers(fertList);
      setLoading(false);
    }, (error) => {
      console.error("Fertilizers fetch error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddFertilizer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFert.name) return;

    try {
      await addDoc(collection(db, 'fertilizers'), newFert);
      setSuccess(true);
      setTimeout(() => {
        setIsAdding(false);
        setSuccess(false);
      }, 1500);
      setNewFert({ name: '', type: 'Nitrogenous', usage: 'General Purpose', stock: '0 Tons' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'fertilizers');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this fertilizer entry?')) return;
    try {
      await deleteDoc(doc(db, 'fertilizers', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'fertilizers/' + id);
    }
  };

  const filteredFertilizers = fertilizers.filter(f => 
    f.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-white">Fertilizer Master Data</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-emerald-500 text-slate-950 px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-emerald-400 transition-all flex items-center gap-2 cursor-pointer"
        >
          {isAdding ? 'Cancel' : <><Plus size={20} /> Add New Fertilizer</>}
        </button>
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[32px] shadow-xl border border-amber-100"
        >
          <form onSubmit={handleAddFertilizer} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Fertilizer Name</label>
              <input 
                autoFocus
                required
                type="text" 
                value={newFert.name}
                onChange={e => setNewFert({...newFert, name: e.target.value})}
                placeholder="e.g. Urea"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-900 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Type</label>
              <select 
                value={newFert.type}
                onChange={e => setNewFert({...newFert, type: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-900 outline-none"
              >
                <option>Nitrogenous</option>
                <option>Phosphatic</option>
                <option>Potassic</option>
                <option>Balanced</option>
                <option>Organic</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Regional Stock</label>
              <input 
                type="text" 
                value={newFert.stock}
                onChange={e => setNewFert({...newFert, stock: e.target.value})}
                placeholder="e.g. 50 Tons"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-900 outline-none"
              />
            </div>
            <button 
              type="submit"
              disabled={loading || success}
              className={cn(
                "w-full font-bold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2",
                success ? "bg-emerald-500 text-slate-950" : "bg-amber-600 text-white hover:bg-amber-700"
              )}
            >
              {success ? 'Registry Updated!' : loading ? 'Syncing...' : 'Add to Registry'}
            </button>
          </form>
        </motion.div>
      )}

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search fertilizers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-agri-primary border-none text-slate-900"
            />
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-4">
              <Loader2 className="animate-spin" size={48} />
              <p className="font-bold">Syncing Master Database...</p>
            </div>
          ) : filteredFertilizers.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-4 text-center">
              <FlaskConical size={48} className="opacity-20" />
              <div>
                <p className="font-bold italic text-slate-300">Stock registry is empty.</p>
                <p className="text-sm mt-2">Initialize master data to begin tracking regional stock levels.</p>
              </div>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest">Fertilizer Name</th>
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest">Type</th>
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest">Main Usage</th>
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest">Regional Stock</th>
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredFertilizers.map((fert, i) => (
                  <motion.tr 
                    key={fert.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="hover:bg-gray-50/30 transition-colors"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600">
                          <FlaskConical size={20} />
                        </div>
                        <p className="font-bold text-slate-900">{fert.name}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-gray-600 font-medium">{fert.type}</td>
                    <td className="px-8 py-6 text-gray-600 font-medium">{fert.usage}</td>
                    <td className="px-8 py-6">
                      <span className="font-bold text-agri-primary">{fert.stock}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(fert.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
