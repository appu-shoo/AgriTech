/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import FarmerLayout from './components/farmer/FarmerLayout';
import FarmerDashboard from './components/farmer/FarmerDashboard';
import CropRecommendation from './components/farmer/CropRecommendation';
import YieldPrediction from './components/farmer/YieldPrediction';
import DiseaseDetection from './components/farmer/DiseaseDetection';
import WeatherForecast from './components/farmer/WeatherForecast';
import MarketPrices from './components/farmer/MarketPrices';
import FertilizerGuide from './components/farmer/FertilizerGuide';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import ManageCrops from './components/admin/ManageCrops';
import ManageFertilizers from './components/admin/ManageFertilizers';
import AdvisoryBroadcast from './components/admin/AdvisoryBroadcast';
import Reports from './components/admin/Reports';
import { User } from './types';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Initial State Recovery from Storage
    const checkLoggedUser = () => {
      const savedUser = localStorage.getItem('agri_sync_user');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          setUser(parsed);
        } catch (e) {
          localStorage.removeItem('agri_sync_user');
        }
      }
    };

    checkLoggedUser();

    // 2. Firebase Sync (Background)
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data() as User;
            setUser(prev => {
              if (prev && prev.id === userData.id && prev.role === userData.role) return prev;
              return userData;
            });
            localStorage.setItem('agri_sync_user', JSON.stringify(userData));
          }
        } catch (error) {
          // Failure to sync with cloud keeps local user if exists
          console.log("Cloud sync skipped for current identity session.");
        }
      }
      setLoading(false);
    });

    const bootTimeout = setTimeout(() => setLoading(false), 2000);

    return () => {
      unsubscribe();
      clearTimeout(bootTimeout);
    };
  }, []); // Run once on mount

  const handleLogin = useCallback((userData: User) => {
    localStorage.setItem('agri_sync_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Logout error:", e);
    }
    setUser(null);
    localStorage.removeItem('agri_sync_user');
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-agri-bg">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-agri-primary"></div>
    </div>;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route 
          path="/login" 
          element={
            user ? (
              <Navigate to={user.role === 'farmer' ? '/farmer/dashboard' : '/admin/dashboard'} replace />
            ) : (
              <LoginPage onLogin={handleLogin} />
            )
          } 
        />
        
        {/* Farmer Routes */}
        <Route 
          path="/farmer" 
          element={
            user?.role === 'farmer' ? (
              <FarmerLayout user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<FarmerDashboard user={user!} />} />
          <Route path="crop-recommend" element={<CropRecommendation />} />
          <Route path="yield-predict" element={<YieldPrediction />} />
          <Route path="disease-detect" element={<DiseaseDetection />} />
          <Route path="weather" element={<WeatherForecast />} />
          <Route path="market-prices" element={<MarketPrices />} />
          <Route path="fertilizer-info" element={<FertilizerGuide />} />
        </Route>

        {/* Admin Routes */}
        <Route 
          path="/admin" 
          element={
            user?.role === 'admin' ? (
              <AdminLayout user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="manage-crops" element={<ManageCrops />} />
          <Route path="manage-fertilizers" element={<ManageFertilizers />} />
          <Route path="advisory" element={<AdvisoryBroadcast />} />
          <Route path="reports" element={<Reports />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
