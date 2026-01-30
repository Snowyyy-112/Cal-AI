
import React, { useState, useEffect } from 'react';
import { AppScreen, Meal, UserProfile } from './types';
import SplashScreen from './components/SplashScreen';
import Dashboard from './components/Dashboard';
import CameraView from './components/CameraView';
import AnalysisResult from './components/AnalysisResult';
import ProfileView from './components/ProfileView';
import HistoryView from './components/HistoryView';
import { analyzeFoodImage, AnalysisResponse } from './services/geminiService';

const INITIAL_USER: UserProfile = {
  name: "Alex Johnson",
  goalCalories: 2100,
  streakDays: 12,
  memberSince: "October 2023",
  avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&h=200",
  waterGoal: 3000,
  waterIntake: 1250
};

const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>(AppScreen.SPLASH);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [currentAnalysis, setCurrentAnalysis] = useState<{ image: string, data: AnalysisResponse } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Load data on mount
  useEffect(() => {
    const savedMeals = localStorage.getItem('calorie_ai_meals');
    const savedUser = localStorage.getItem('calorie_ai_user');
    
    if (savedMeals) setMeals(JSON.parse(savedMeals));
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  // Persist data on change
  useEffect(() => {
    if (meals.length > 0) localStorage.setItem('calorie_ai_meals', JSON.stringify(meals));
    localStorage.setItem('calorie_ai_user', JSON.stringify(user));
  }, [meals, user]);

  const handleCapture = async (base64: string) => {
    setIsAnalyzing(true);
    const result = await analyzeFoodImage(base64);
    setIsAnalyzing(false);
    if (result) {
      setCurrentAnalysis({ image: base64, data: result });
      setScreen(AppScreen.RESULT);
    } else {
      alert("Failed to analyze food. Please try again with a clearer picture.");
    }
  };

  const confirmMeal = () => {
    if (currentAnalysis) {
      const newMeal: Meal = {
        id: Math.random().toString(36).substr(2, 9),
        name: currentAnalysis.data.name,
        calories: currentAnalysis.data.calories,
        carbs: currentAnalysis.data.carbs,
        protein: currentAnalysis.data.protein,
        fat: currentAnalysis.data.fat,
        category: 'Lunch', 
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString('en-US'),
        imageUrl: currentAnalysis.image
      };
      setMeals(prev => [newMeal, ...prev]);
      setCurrentAnalysis(null);
      setScreen(AppScreen.DASHBOARD);
    }
  };

  const updateWater = (val: number) => {
    setUser(prev => ({
      ...prev,
      waterIntake: Math.max(0, prev.waterIntake + val)
    }));
  };

  if (screen === AppScreen.SPLASH) {
    return <SplashScreen onComplete={() => setScreen(AppScreen.DASHBOARD)} />;
  }

  return (
    <div className="relative flex flex-col min-h-screen w-full max-w-[430px] mx-auto bg-[#f6f8f6] overflow-x-hidden shadow-2xl selection:bg-primary/30">
      <main className="flex-1 flex flex-col pb-24">
        {screen === AppScreen.DASHBOARD && (
            <Dashboard 
                meals={meals} 
                user={user} 
                onUpdateWater={updateWater}
                onSeeAll={() => setScreen(AppScreen.HISTORY)}
            />
        )}
        {screen === AppScreen.PROFILE && <ProfileView user={user} history={meals} />}
        {screen === AppScreen.HISTORY && <HistoryView meals={meals} onBack={() => setScreen(AppScreen.DASHBOARD)} />}
        
        {screen === AppScreen.CAMERA && (
          <CameraView onCapture={handleCapture} onClose={() => setScreen(AppScreen.DASHBOARD)} />
        )}
        {screen === AppScreen.RESULT && currentAnalysis && (
          <AnalysisResult 
            image={currentAnalysis.image} 
            analysis={currentAnalysis.data} 
            onConfirm={confirmMeal} 
            onRetake={() => setScreen(AppScreen.CAMERA)}
          />
        )}
      </main>

      {/* Loading Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 bg-[#121811]/90 backdrop-blur-xl z-[100] flex flex-col items-center justify-center text-white p-8 text-center animate-in fade-in duration-300">
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
               <span className="material-symbols-outlined text-primary text-3xl animate-pulse">nutrition</span>
            </div>
          </div>
          <h2 className="font-black text-2xl tracking-tighter mb-2">Analyzing Meal...</h2>
          <p className="text-white/40 text-sm font-bold uppercase tracking-[0.2em] max-w-[240px]">
            AI is calculating macros and portion sizes
          </p>
        </div>
      )}

      {/* Navigation Tab Bar */}
      {screen !== AppScreen.CAMERA && screen !== AppScreen.RESULT && (
        <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto z-40">
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#f6f8f6] via-[#f6f8f6]/80 to-transparent pointer-events-none"></div>
          
          <div className="relative px-6 pb-6 pt-2">
            <div className="bg-[#121811] rounded-[32px] p-2 flex items-center justify-between shadow-2xl border border-white/5">
                <button 
                  onClick={() => setScreen(AppScreen.DASHBOARD)} 
                  className={`flex flex-col items-center justify-center size-14 rounded-2xl transition-all ${screen === AppScreen.DASHBOARD ? 'bg-primary text-[#121811]' : 'text-white/40'}`}
                >
                  <span className={`material-symbols-outlined ${screen === AppScreen.DASHBOARD ? 'fill-1' : ''}`}>home</span>
                </button>
                
                <button className="flex flex-col items-center justify-center size-14 rounded-2xl text-white/40">
                  <span className="material-symbols-outlined">analytics</span>
                </button>
                
                <button 
                  onClick={() => setScreen(AppScreen.CAMERA)}
                  className="bg-primary size-14 rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-transform -mt-2"
                >
                  <span className="material-symbols-outlined text-[32px] font-black text-[#121811]">photo_camera</span>
                </button>
                
                <button 
                  onClick={() => setScreen(AppScreen.HISTORY)}
                  className={`flex flex-col items-center justify-center size-14 rounded-2xl transition-all ${screen === AppScreen.HISTORY ? 'bg-primary text-[#121811]' : 'text-white/40'}`}
                >
                  <span className={`material-symbols-outlined ${screen === AppScreen.HISTORY ? 'fill-1' : ''}`}>history</span>
                </button>
                
                <button 
                  onClick={() => setScreen(AppScreen.PROFILE)} 
                  className={`flex flex-col items-center justify-center size-14 rounded-2xl transition-all ${screen === AppScreen.PROFILE ? 'bg-primary text-[#121811]' : 'text-white/40'}`}
                >
                  <span className={`material-symbols-outlined ${screen === AppScreen.PROFILE ? 'fill-1' : ''}`}>person</span>
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
