import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Megaphone, Send, Info, Users, BellRing, Target, CheckCircle2, History, Trash2, Clock } from 'lucide-react';
import React from 'react';
import { db, OperationType, handleFirestoreError } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

export default function AdvisoryBroadcast() {
  const [message, setMessage] = useState('');
  const [type, setType] = useState('pest');
  const [region, setRegion] = useState('All Regions');
  const [priority, setPriority] = useState('high');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentAdvisories, setRecentAdvisories] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'advisories'), orderBy('createdAt', 'desc'), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRecentAdvisories(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error("Advisory watch error:", err);
    });
    return () => unsubscribe();
  }, []);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    setLoading(true);
    setError(null);
    const path = 'advisories';
    try {
      await addDoc(collection(db, path), {
        message,
        type,
        region,
        priority,
        createdAt: serverTimestamp()
      });
      setSuccess(true);
      setMessage('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch (uiErr: any) {
        setError(uiErr.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Withdraw this advisory?')) return;
    try {
      await deleteDoc(doc(db, 'advisories', id));
    } catch (error) {
       console.error(error);
    }
  };

  return (
    <div className="max-w-5xl space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Emergency Advisory Broadcast</h2>
        <AnimatePresence>
          {success && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: 20 }}
              className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-xl font-bold shadow-lg"
            >
              <CheckCircle2 size={18} /> Broadcast Sent!
            </motion.div>
          )}
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg max-w-xs truncate"
              title={error}
            >
              Error: {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white p-8 rounded-[32px] shadow-sm border border-gray-100"
        >
          <form onSubmit={handleBroadcast} className="space-y-6">
            <div className="space-y-4">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Alert Category</label>
              <div className="flex flex-wrap gap-3">
                {[
                  { id: 'pest', label: 'Pest Alert', icon: Megaphone, color: 'text-red-600 bg-red-50' },
                  { id: 'weather', label: 'Weather', icon: BellRing, color: 'text-blue-600 bg-blue-50' },
                  { id: 'market', label: 'Market', icon: Target, color: 'text-amber-600 bg-amber-50' },
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setType(cat.id)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all border-2 border-transparent ${
                      type === cat.id ? `ring-2 ring-emerald-500 bg-white shadow-md text-slate-900` : `opacity-60 bg-gray-50 text-gray-500 hover:bg-gray-100`
                    }`}
                  >
                    <cat.icon size={18} className={type === cat.id ? 'text-emerald-500' : cat.color} />
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Target Region</label>
                <select
                  value={region}
                  onChange={e => setRegion(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 outline-none"
                >
                  <option>All Regions</option>
                  <option>Indore North</option>
                  <option>Indore South</option>
                  <option>Bhopal Sector 1</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Priority LEVEL</label>
                <div className="flex items-center gap-4 bg-gray-50 p-1 rounded-xl h-[52px]">
                  <button 
                    type="button" 
                    onClick={() => setPriority('high')}
                    className={`flex-1 h-full rounded-lg font-bold text-sm transition-all ${priority === 'high' ? 'bg-red-500 text-white shadow-md' : 'text-gray-400 hover:text-red-500'}`}
                  >
                    High
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setPriority('normal')}
                    className={`flex-1 h-full rounded-lg font-bold text-sm transition-all ${priority === 'normal' ? 'bg-slate-900 text-white shadow-md' : 'text-gray-400 hover:text-slate-900'}`}
                  >
                    Normal
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Broadcast Message</label>
              <textarea
                required
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Type your emergency advisory message here... Keep it concise and actionable."
                rows={6}
                className="w-full px-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-800 leading-relaxed outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-emerald-500 hover:text-slate-900 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send size={20} /> {loading ? 'Transmitting...' : 'Send Broadcast'}
            </button>
          </form>
        </motion.div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-blue-50 p-8 rounded-[32px] border border-blue-100 flex flex-col gap-4"
          >
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
              <Users size={24} />
            </div>
            <h4 className="text-xl font-bold text-blue-900 leading-tight">Audience Reach</h4>
            <p className="text-blue-800/70 font-medium">Your message will reach <span className="font-bold text-blue-900">450+ Farmers</span> in the selected region via App Notification and SMS.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 space-y-4"
          >
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <Info size={18} className="text-emerald-500" />
              <h4 className="text-sm uppercase tracking-widest">Protocol</h4>
            </div>
            <ul className="space-y-3">
              {[
                'Keep messages concise and actionable.',
                'Specify the exact crop affected.',
                'Provide immediate prevention steps.',
              ].map((step, i) => (
                <li key={i} className="text-sm text-gray-500 font-medium flex gap-2">
                  <span className="text-emerald-500 font-bold">•</span> {step}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex items-center gap-2">
          <History size={20} className="text-gray-400" />
          <h3 className="text-xl font-bold text-slate-900">Recent Broadcast Logs</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {recentAdvisories.length === 0 ? (
            <div className="p-20 text-center text-slate-300 font-bold italic">No log history found.</div>
          ) : recentAdvisories.map((adv, i) => (
            <motion.div 
              key={adv.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 px-8 flex items-start justify-between group hover:bg-gray-50/50 transition-colors"
            >
              <div className="flex gap-4">
                <div className={`mt-1 w-2 h-2 rounded-full ${adv.priority === 'high' ? 'bg-red-500' : 'bg-slate-400'}`} />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                    <span>{adv.type} Alert</span>
                    <span>•</span>
                    <span className="text-slate-600">{adv.region}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Clock size={10} /> Just now</span>
                  </div>
                  <p className="text-slate-900 font-bold leading-relaxed">{adv.message}</p>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(adv.id)}
                className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-red-50"
              >
                <Trash2 size={18} />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
