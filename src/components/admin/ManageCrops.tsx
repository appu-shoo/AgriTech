import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sprout, Plus, Search, Edit2, Trash2, Filter, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, onSnapshot, addDoc, query, orderBy, deleteDoc, doc } from 'firebase/firestore';

export default function ManageCrops() {
  const [crops, setCrops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newCrop, setNewCrop] = useState({ name: '', season: 'Kharif', type: 'Cereal', duration: '100 days' });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const path = 'crops';
    const q = query(collection(db, path), orderBy('name', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const cropList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCrops(cropList);
      setLoading(false);
    }, (error) => {
      console.error("Crops fetch error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCrop.name) return;

    try {
      await addDoc(collection(db, 'crops'), newCrop);
      setSuccess(true);
      setTimeout(() => {
        setIsAdding(false);
        setSuccess(false);
      }, 1500);
      setNewCrop({ name: '', season: 'Kharif', type: 'Cereal', duration: '100 days' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'crops');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this crop?')) return;
    try {
      await deleteDoc(doc(db, 'crops', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'crops/' + id);
    }
  };

  const filteredCrops = crops.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.season?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-white">Master Crop Database</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-emerald-500 text-slate-950 px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-emerald-400 transition-all flex items-center gap-2 cursor-pointer"
        >
          {isAdding ? 'Cancel' : <><Plus size={20} /> Add New Crop</>}
        </button>
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[32px] shadow-xl border border-emerald-100"
        >
          <form onSubmit={handleAddCrop} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Crop Name</label>
              <input 
                autoFocus
                required
                type="text" 
                value={newCrop.name}
                onChange={e => setNewCrop({...newCrop, name: e.target.value})}
                placeholder="e.g. Wheat"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Season</label>
              <select 
                value={newCrop.season}
                onChange={e => setNewCrop({...newCrop, season: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900 outline-none"
              >
                <option>Kharif</option>
                <option>Rabi</option>
                <option>Zaid</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Growth Type</label>
              <select 
                value={newCrop.type}
                onChange={e => setNewCrop({...newCrop, type: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900 outline-none"
              >
                <option>Cereal</option>
                <option>Oilseed</option>
                <option>Fiber</option>
                <option>Pulse</option>
                <option>Vegetable</option>
              </select>
            </div>
            <button 
              type="submit"
              disabled={loading || success}
              className={cn(
                "w-full font-bold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2",
                success ? "bg-emerald-500 text-slate-950" : "bg-emerald-600 text-white hover:bg-emerald-700"
              )}
            >
              {success ? 'Saved Successfully!' : loading ? 'Syncing...' : 'Save to Database'}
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
              placeholder="Search crops, seasons, types..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-agri-primary border-none text-slate-900"
            />
          </div>
          <div className="flex gap-2 text-slate-900">
            <button className="flex items-center gap-2 px-4 py-2 border-2 border-gray-100 rounded-xl font-bold text-gray-500 hover:bg-gray-50">
              <Filter size={18} /> Filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-4">
              <Loader2 className="animate-spin" size={48} />
              <p className="font-bold">Syncing Master Database...</p>
            </div>
          ) : filteredCrops.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-4">
              <Sprout size={48} className="opacity-20" />
              <p className="font-bold italic text-slate-300">No entries found in regional registry.</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest">Crop Name</th>
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest">Season</th>
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest">Type</th>
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest">Growth Duration</th>
                  <th className="px-8 py-4 font-bold text-gray-500 text-xs uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredCrops.map((crop, i) => (
                  <motion.tr 
                    key={crop.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="hover:bg-gray-50/30 transition-colors"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
                          <Sprout size={20} />
                        </div>
                        <p className="font-bold text-slate-900">{crop.name}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold",
                        crop.season === 'Rabi' ? "bg-blue-50 text-blue-600" : "bg-amber-50 text-amber-600"
                      )}>
                        {crop.season}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-gray-600 font-medium">{crop.type}</td>
                    <td className="px-8 py-6 text-gray-600 font-medium">{crop.duration}</td>
                    <td className="px-8 py-6">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(crop.id)}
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
