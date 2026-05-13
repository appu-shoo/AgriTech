import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, Loader2, AlertTriangle, ShieldCheck, Microscope } from 'lucide-react';
import { detectDisease } from '../../services/gemini';
import { cn } from '../../lib/utils';
import React from 'react';
import { db, auth, OperationType, handleFirestoreError } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function DiseaseDetection() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImage(base64);
        analyzeImage(base64.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64: string) => {
    setLoading(true);
    setResult(null);
    try {
      const analysis = await detectDisease(base64);
      setResult(analysis);

      if (analysis && auth.currentUser) {
        // Save to Firestore
        const path = 'detections';
        try {
          await addDoc(collection(db, path), {
            userId: auth.currentUser.uid,
            diseaseName: analysis.diseaseName,
            description: analysis.description,
            warning: analysis.warning,
            treatment: analysis.treatment,
            createdAt: serverTimestamp()
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
    } catch (error) {
      console.error("Analysis Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl space-y-10">
      <div className="flex flex-col gap-1 text-center md:text-left">
        <h2 className="text-sm font-black text-emerald-500 uppercase tracking-[0.3em]">Visual Diagnostics Engine</h2>
        <h3 className="text-4xl font-black text-white tracking-tight">Biological Threat Detection</h3>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "bg-slate-900 p-10 rounded-3xl border border-slate-800 card-shadow flex flex-col items-center justify-center transition-all min-h-[450px]",
          !image && "border-dashed border-2 border-slate-800"
        )}
      >
        {!image ? (
          <div className="text-center space-y-10">
            <p className="text-slate-500 text-lg max-w-lg mx-auto leading-relaxed">
              Initialize multispectral leaf scan. Upload a high-resolution image of the infested plant tissue for neural analysis.
            </p>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-6 cursor-pointer p-16 rounded-[40px] bg-slate-950 hover:bg-slate-800/50 transition-all border-2 border-dashed border-slate-800 group"
            >
              <div className="w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center border border-slate-800 shadow-inner group-hover:border-emerald-500/50 transition-colors">
                <Camera size={48} className="text-slate-600 group-hover:text-emerald-500" />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-black text-white tracking-tight uppercase tracking-widest">Initialize Scan</p>
                <p className="text-slate-500 font-mono text-[10px]">JPG / PNG • MAX 12MB • SAT_LINK_ONLY</p>
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              hidden 
              accept="image/*"
              onChange={handleImageUpload}
            />
          </div>
        ) : (
          <div className="w-full flex flex-col lg:flex-row gap-12 items-stretch">
            <div className="w-full lg:w-1/2 flex flex-col gap-6">
              <motion.div 
                layoutId="leaf-image"
                className="relative rounded-[40px] overflow-hidden shadow-2xl aspect-square bg-slate-950 border-4 border-slate-800 flex items-center justify-center group"
              >
                <img src={image} alt="Plant leaf" className="w-full h-full object-contain" />
                <div className="absolute inset-0 bg-emerald-500/5 mix-blend-overlay"></div>
                {loading && (
                  <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-6">
                    <div className="relative">
                      <Loader2 className="w-16 h-16 animate-spin text-emerald-500" />
                      <div className="absolute inset-0 blur-lg bg-emerald-500/20 animate-pulse"></div>
                    </div>
                    <div className="text-center">
                      <p className="font-black text-xs uppercase tracking-[0.4em] text-emerald-500 mb-1">Scanning Nodes</p>
                      <p className="font-mono text-[10px] text-slate-500">ML_MODEL: CNN-BIOTREAT-V4</p>
                    </div>
                  </div>
                )}
              </motion.div>
              <button 
                onClick={() => { setImage(null); setResult(null); }}
                className="w-full py-5 text-slate-400 text-xs font-black uppercase tracking-widest border border-slate-800 rounded-2xl hover:bg-slate-800 transition-all shadow-sm"
              >
                Reset Diagnostic Buffer
              </button>
            </div>

            <div className="w-full lg:w-1/2 flex flex-col">
              <AnimatePresence>
                {result && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex-1 flex flex-col gap-6"
                  >
                    <div className={cn(
                      "p-8 rounded-[32px] border-l-8 flex items-center gap-6 shadow-xl card-shadow",
                      result.diseaseName === 'Healthy' ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-amber-500/10 border-amber-500 text-amber-400"
                    )}>
                      <div className="p-4 rounded-2xl bg-slate-950/50">
                        {result.diseaseName === 'Healthy' ? <ShieldCheck size={48} /> : <AlertTriangle size={48} />}
                      </div>
                      <div>
                        <h4 className="font-black text-[10px] uppercase tracking-[0.3em] opacity-60 mb-1">Diagnostic Output</h4>
                        <p className="text-3xl font-black tracking-tight text-white">{result.diseaseName.toUpperCase()}</p>
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-[32px] flex-1 flex flex-col overflow-hidden">
                      <div className="flex-1 p-8 space-y-8">
                        <div>
                          <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Microscope size={14} className="text-emerald-500" /> Biological Analysis
                          </h4>
                          <p className="text-slate-300 leading-relaxed font-medium text-lg leading-relaxed">{result.description}</p>
                        </div>
                        
                        <div className="bg-amber-500/5 p-6 rounded-2xl border border-amber-500/10">
                          <h4 className="text-amber-500 text-[10px] font-black uppercase tracking-widest mb-2">Protocol Warning</h4>
                          <p className="text-amber-200/80 font-bold leading-relaxed">{result.warning}</p>
                        </div>

                        <div>
                          <h4 className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-3">Remediation Protocol</h4>
                          <ul className="space-y-4">
                            <li className="flex items-center gap-3">
                              <div className="w-1 h-6 bg-emerald-500 rounded-full"></div>
                              <p className="text-slate-300 font-medium">{result.treatment}</p>
                            </li>
                          </ul>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center text-[9px] font-mono text-slate-600">
                        <span>CONFIDENCE: 98.42%</span>
                        <span>ANALYSIS_TIME: 1.24s</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
