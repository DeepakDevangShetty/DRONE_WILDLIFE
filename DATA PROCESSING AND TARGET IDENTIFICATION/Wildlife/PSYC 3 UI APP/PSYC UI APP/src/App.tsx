import React, { useState, useEffect } from 'react';
import './index.css';
import WeightModule from './components/WeightModule';
import DartingModule from './components/DartingModule';
import CountingModule from './components/CountingModule';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [activePage, setActivePage] = useState('home');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [threshold, setThreshold] = useState(50);
  const [focalLength, setFocalLength] = useState('');
  const [height, setHeight] = useState('');
  const [selectedLeg, setSelectedLeg] = useState<string | null>(null);
  const [totalCalves, setTotalCalves] = useState(0);
  const [totalAdults, setTotalAdults] = useState(0);

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 3500);
  }, []);

  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 2;
        });
      }, 70);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const handleBack = () => {
    if (activePage === 'weightV1' || activePage === 'weightV2') {
      setActivePage('weight');
    } else {
      setActivePage('home');
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
        <h1 className="text-[3rem] font-bold text-[#FFD700] animate-pulse">PSYC</h1>
        <h2 className="text-xl text-[#FFD700] animate-pulse">AEROSPACE AND DEFENCE INDUSTRIES</h2>
        <div className="w-96 h-2 bg-[#333] mt-4 rounded-full overflow-hidden">
          <div className="h-full bg-[#FFD700]" style={{ width: `${loadingProgress}%` }} />
        </div>
        <p className="mt-4 text-[#FFD700] text-xl">{loadingProgress}%</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-[#FFD700] font-montserrat">
      <nav className="fixed top-0 left-0 right-0 h-16 flex items-center px-6 bg-black z-40">
        {activePage !== 'home' && (
          <button onClick={handleBack} className="text-2xl text-[#FFD700] mr-4">
            <i className="fas fa-arrow-left"></i>
          </button>
        )}
        <button onClick={() => setSettingsOpen(!settingsOpen)} className="text-2xl text-[#FFD700]">
          <i className="fas fa-cog"></i>
        </button>
      </nav>

      {/* Settings */}
      {settingsOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
          <div className="bg-[#1a1a1a] p-8 rounded-lg w-96">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl">Settings</h2>
              <button onClick={() => setSettingsOpen(false)} className="text-xl">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Dark Mode</span>
                <button className="w-12 h-6 bg-[#FFD700] rounded-full">
                  <div className="w-6 h-6 bg-black rounded-full"></div>
                </button>
              </div>
              <div className="flex justify-between items-center">
                <span>Notifications</span>
                <button className="w-12 h-6 bg-[#FFD700] rounded-full">
                  <div className="w-6 h-6 bg-black rounded-full"></div>
                </button>
              </div>
              <button
                onClick={() => window.close()}
                className="w-full mt-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <i className="fas fa-sign-out-alt mr-2"></i> Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Views */}
      <main className="pt-16 min-h-screen">
        {activePage === 'home' && (
          <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
            <div className="grid grid-cols-1 gap-8">
              {['WEIGHT', 'DARTING', 'COUNTING'].map((label) => (
                <button
                  key={label}
                  onClick={() => setActivePage(label.toLowerCase())}
                  className="px-12 py-6 border-2 border-[#FFD700] text-xl hover:bg-[#FFD700] hover:text-black transition"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activePage === 'weight' && (
          <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
            <div className="grid grid-cols-1 gap-8">
              <button onClick={() => setActivePage('weightV1')} className="px-12 py-6 border-2 border-[#FFD700]">
                V1
              </button>
              <button onClick={() => setActivePage('weightV2')} className="px-12 py-6 border-2 border-[#FFD700]">
                V2
              </button>
            </div>
          </div>
        )}

        {['weightV1', 'weightV2'].includes(activePage) && (
          <WeightModule
            page={activePage as 'weightV1' | 'weightV2'}
            threshold={threshold}
            setThreshold={setThreshold}
            focalLength={focalLength}
            setFocalLength={setFocalLength}
            height={height}
            setHeight={setHeight}
          />
        )}

        {activePage === 'darting' && (
          <DartingModule selectedLeg={selectedLeg} setSelectedLeg={setSelectedLeg} />
        )}

        {activePage === 'counting' && (
          <CountingModule totalCalves={totalCalves} totalAdults={totalAdults} />
        )}
      </main>
    </div>
  );
};

export default App;
