import { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Sprout, User as UserIcon, Shield } from 'lucide-react';
import { User } from '../types';
import { cn } from '../lib/utils';
import React from 'react';
import { auth } from '../lib/firebase';
import { signInAnonymously } from 'firebase/auth';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [role, setRole] = useState<'farmer' | 'admin'>('farmer');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Controlled simulation of login process
    const isFarmer = email === 'farmer@test.com' && password === 'farmer';
    const isAdmin = email === 'admin@test.com' && password === 'admin';

    if ((role === 'farmer' && isFarmer) || (role === 'admin' && isAdmin)) {
      try {
        const cred = await signInAnonymously(auth);
        const userData: User = {
          id: cred.user.uid,
          name: role === 'farmer' ? 'Primary Farmer' : 'System Admin',
          email: email,
          role: role,
          location: 'Madhya Pradesh',
          phone: '+91 9876543210'
        };

        // Create/Update user profile in Firestore to satisfy security rules
        const { doc, setDoc } = await import('firebase/firestore');
        const { db } = await import('../lib/firebase');
        await setDoc(doc(db, 'users', cred.user.uid), userData);
        
        onLogin(userData);
        navigate(role === 'farmer' ? '/farmer/dashboard' : '/admin/dashboard');
      } catch (err: any) {
        console.error("Firebase Auth Error:", err);
        setError('Uplink failed: ' + (err.message || 'Unknown error'));
        setLoading(false);
      }
    } else {
      setError('Credentials mismatch for designated role.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-agri-bg flex items-center justify-center p-4 geometric-grid">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900 w-full max-w-md p-10 rounded-3xl border border-slate-800 card-shadow"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 border border-slate-700 shadow-inner">
            <Sprout className="w-12 h-12 text-emerald-500" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight text-center">AGRI-SYNC</h2>
          <p className="text-slate-500 text-sm mt-2 uppercase tracking-widest font-bold">Terminal Authentication</p>
        </div>

        <div className="flex bg-slate-950 p-1.5 rounded-2xl mb-10 border border-slate-800">
          <button
            onClick={() => setRole('farmer')}
            className={cn(
              "flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
              role === 'farmer' ? "bg-emerald-500 text-slate-950 shadow-lg" : "text-slate-500 hover:text-slate-300"
            )}
          >
            <UserIcon size={16} />
            Farmer
          </button>
          <button
            onClick={() => setRole('admin')}
            className={cn(
              "flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
              role === 'admin' ? "bg-emerald-500 text-slate-950 shadow-lg" : "text-slate-500 hover:text-slate-300"
            )}
          >
            <Shield size={16} />
            Admin
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Ident Code (Email)</label>
            <input
              type="email"
              required
              placeholder={role === 'farmer' ? 'farmer@test.com' : 'admin@test.com'}
              className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-all font-medium"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Secure Key (Password)</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 text-white placeholder:text-slate-700 transition-all font-medium"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <motion.p 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-red-500 text-xs font-bold uppercase tracking-wider text-center"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 text-slate-950 py-5 rounded-2xl font-black text-lg shadow-lg shadow-emerald-500/10 hover:bg-emerald-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 uppercase tracking-widest"
          >
            {loading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full"
                />
                Decrypting...
              </>
            ) : (
              'Initialize Uplink'
            )}
          </button>
          
          <div className="relative pt-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800"></div>
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span className="px-4 bg-slate-900 text-slate-600 font-black uppercase tracking-[0.3em]">Suraksha Secure</span>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
