import React from 'react';

interface DartingProps {
  selectedLeg: string | null;
  setSelectedLeg: (val: string) => void;
}

const DartingModule: React.FC<DartingProps> = ({ selectedLeg, setSelectedLeg }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 min-h-[calc(100vh-4rem)]">
      <div className="space-y-4">
        <h2 className="text-2xl">Pose Estimation</h2>
        <div className="aspect-4/3 bg-[#1a1a1a] rounded relative">
          <div className="absolute inset-0 flex items-center justify-center text-xl">
            Pose Feed
          </div>
        </div>
      </div>
      <div className="space-y-4">
        <h2 className="text-2xl">Key Points</h2>
        <div className="space-y-4">
          <button
            onClick={() => setSelectedLeg('front')}
            className={`w-full py-3 border-2 ${selectedLeg === 'front' ? 'bg-[#FFD700] text-black' : ''} rounded`}
          >
            Front Leg
          </button>
          <button
            onClick={() => setSelectedLeg('back')}
            className={`w-full py-3 border-2 ${selectedLeg === 'back' ? 'bg-[#FFD700] text-black' : ''} rounded`}
          >
            Back Leg
          </button>
        </div>
        {selectedLeg && (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="aspect-video bg-[#1a1a1a] rounded relative">
              <div className="absolute inset-0 flex items-center justify-center">
                Camera 1
              </div>
            </div>
            <div className="aspect-video bg-[#1a1a1a] rounded relative">
              <div className="absolute inset-0 flex items-center justify-center">
                Camera 2
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DartingModule;
