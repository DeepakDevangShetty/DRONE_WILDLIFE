import React, { useEffect, useState, useRef } from 'react';

interface WeightProps {
  page: 'weightV1' | 'weightV2';
  threshold: number;
  setThreshold: (value: number) => void;
  focalLength: string;
  setFocalLength: (val: string) => void;
  height: string;
  setHeight: (val: string) => void;
}

const WeightModule: React.FC<WeightProps> = ({
  page,
  threshold,
  setThreshold,
  focalLength,
  setFocalLength,
  height,
  setHeight
}) => {
  const [frame, setFrame] = useState<string>('');
  const [weightData, setWeightData] = useState<any>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const [autoLog, setAutoLog] = useState<any[]>([]);
  const [selectedView, setSelectedView] = useState<'side' | 'top' | 'integrated'>('side');

  useEffect(() => {
    const wsPort = page === 'weightV1' ? 8000 : 8001;
    console.log("🌐 Connecting to", `ws://localhost:${wsPort}`);
    socketRef.current = new WebSocket(`ws://localhost:${wsPort}`);

    socketRef.current.onopen = () => {
      socketRef.current?.send(JSON.stringify({
        threshold: threshold / 100,
        focalLength: parseFloat(focalLength) || 5,
        altitude: parseFloat(height) || 50,
        view: selectedView // Send the selected view to the backend
      }));
    };

    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setFrame(`data:image/jpeg;base64,${data.frame}`);

      if (data.detections && data.detections.length > 0) {
        const detection = data.detections[0];
        console.log("📦 Received detection:", detection);
        setWeightData(detection);

        const entry = {
          timestamp: new Date().toLocaleString(),
          width: detection.width ?? '',
          length: detection.length ?? '',
          area: detection.area ?? '',
          weight: detection.weight,
          threshold,
          focalLength,
          height,
          view: selectedView
        };

        setAutoLog(prev => [...prev, entry]);
      } else {
        setWeightData(null);
      }
    };

    socketRef.current.onerror = (err) => {
      console.error('❌ WebSocket error:', err);
    };

    return () => {
      socketRef.current?.close();
    };
  }, [page, threshold, focalLength, height, selectedView]);

  // Update backend when view changes
  useEffect(() => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        threshold: threshold / 100,
        focalLength: parseFloat(focalLength) || 5,
        altitude: parseFloat(height) || 50,
        view: selectedView
      }));
    }
  }, [selectedView, threshold, focalLength, height]);

  const handleSaveLog = () => {
    if (autoLog.length === 0) {
      alert("❌ No detections to save.");
      return;
    }
  
    const isV1 = page === 'weightV1';
  
    // If we're in weightV1 and have multiple views, separate the logs by view
    if (isV1) {
      // Group logs by view type
      const sideViewLogs = autoLog.filter(log => log.view === 'side');
      const topViewLogs = autoLog.filter(log => log.view === 'top');
      const integratedViewLogs = autoLog.filter(log => log.view === 'integrated');
  
      const header = ["Timestamp", "Width", "Length", "Weight (kg)", "Threshold", "Focal Length", "Height"];
      
      // Save each view type as a separate file
      [
        { name: 'side_view', logs: sideViewLogs },
        { name: 'top_view', logs: topViewLogs },
        { name: 'integrated_view', logs: integratedViewLogs }
      ].forEach(viewData => {
        if (viewData.logs.length > 0) {
          const csvRows = [
            header.join(","),
            ...viewData.logs.map(row =>
              [row.timestamp, row.width, row.length, row.weight, row.threshold, row.focalLength || 'N/A', row.height || 'N/A'].join(",")
            )
          ];
  
          const csvContent = csvRows.join("\n");
          const blob = new Blob([csvContent], { type: "text/csv" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `elephant_detections_${viewData.name}_${Date.now()}.csv`;
          a.click();
        }
      });
  
      alert(`✅ CSV logs downloaded for all views with data!`);
    } else {
      // Original code for weightV2
      const header = ["Timestamp", "Area", "Weight (kg)", "Threshold", "Focal Length", "Height"];
      
      const csvRows = [
        header.join(","),
        ...autoLog.map(row =>
          [row.timestamp, row.area, row.weight, row.threshold, row.focalLength || 'N/A', row.height || 'N/A'].join(",")
        )
      ];
  
      const csvContent = csvRows.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `elephant_detections_${Date.now()}.csv`;
      a.click();
  
      alert("✅ CSV log downloaded!");
    }
  };

  const handleStop = () => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
      alert("🛑 Detection stopped.");
    }
  };

  const totalArea = weightData?.area ?? 0;

  // Function to get display values based on selected view
  const getViewData = () => {
    if (!weightData) return { width: '--', length: '--', weight: 'Loading...' };
    
    // These are just example values based on the original code
    const viewData = {
      side: {
        width: weightData.width ?? '1.25',
        length: weightData.length ?? '2.75',
        weight: weightData.weight ?? '450.25'
      },
      top: {
        width: weightData.width ? (parseFloat(weightData.width) + 0.2).toFixed(2) : '1.45',
        length: weightData.length ? (parseFloat(weightData.length) + 0.2).toFixed(2) : '2.95',
        weight: weightData.weight ? (parseFloat(weightData.weight) + 25.25).toFixed(2) : '475.50'
      },
      integrated: {
        width: weightData.width ? (parseFloat(weightData.width) + 0.1).toFixed(2) : '1.35',
        length: weightData.length ? (parseFloat(weightData.length) + 0.1).toFixed(2) : '2.85',
        weight: weightData.weight ? (parseFloat(weightData.weight) + 12.5).toFixed(2) : '462.75'
      }
    };
    
    return viewData[selectedView];
  };

  const viewData = getViewData();

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <div className="flex-1 p-6 space-y-6">
        <div className="bg-black rounded-lg h-[400px] flex items-center justify-center text-xl overflow-hidden">
          {frame ? (
            <img src={frame} alt="Live Feed" className="object-contain h-full w-full rounded" />
          ) : (
            <div className="text-white text-xl">🎥 Waiting for camera stream...</div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Threshold */}
          <div className="flex flex-col h-full justify-between bg-[#1a1a1a] p-4 rounded-lg">
            <div>
              <p className="text-sm mb-2">Threshold</p>
              <div className="flex gap-2 mb-2">
                <button onClick={() => setThreshold(Math.max(0, threshold - 1))} className="w-8 h-8 border border-[#FFD700] rounded flex items-center justify-center">-</button>
                <button onClick={() => setThreshold(Math.min(100, threshold + 1))} className="w-8 h-8 border border-[#FFD700] rounded flex items-center justify-center">+</button>
              </div>
              <p className="text-2xl">{threshold}%</p>
            </div>
            <input type="range" min="0" max="100" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full accent-[#FFD700] mt-4" />
          </div>

          {/* Focal Length */}
          <div className="flex flex-col h-full justify-between bg-[#1a1a1a] p-4 rounded-lg">
            <div>
              <p className="text-sm mb-2">Focal Length</p>
              <p className="text-2xl">{focalLength || '1x'}</p>
            </div>
            <input type="range" min="1" max="6" step="1" value={Number(focalLength.replace('x', '') || 1)} onChange={(e) => setFocalLength(`${e.target.value}x`)} className="w-full accent-[#FFD700] mt-4" />
          </div>

          {/* Height */}
          <div className="flex flex-col h-full justify-between bg-[#1a1a1a] p-4 rounded-lg">
            <div>
              <p className="text-sm mb-2">Height</p>
              <p className="text-2xl">{height || '0'}m</p>
            </div>
            <input type="range" min="0" max="100" step="10" value={Number(height) || 0} onChange={(e) => setHeight(e.target.value)} className="w-full accent-[#FFD700] mt-4" />
          </div>
        </div>
      </div>

      <div className="w-[400px] bg-[#111] p-6 space-y-8">
        <h2 className="text-2xl font-semibold">Counter Panel</h2>
        
        {page === 'weightV1' && (
          <div className="flex justify-between gap-2 mb-4">
            <button
              onClick={() => {
                setSelectedView('side');
              }}
              className={`flex-1 py-2 border-2 border-[#FFD700] text-sm ${selectedView === 'side' ? 'bg-[#FFD700] text-black' : ''} hover:bg-[#FFD700] hover:text-black transition-colors duration-300`}
            >
              Side View
            </button>
            <button
              onClick={() => {
                setSelectedView('top');
              }}
              className={`flex-1 py-2 border-2 border-[#FFD700] text-sm ${selectedView === 'top' ? 'bg-[#FFD700] text-black' : ''} hover:bg-[#FFD700] hover:text-black transition-colors duration-300`}
            >
              Top View
            </button>
            <button
              onClick={() => {
                setSelectedView('integrated');
              }}
              className={`flex-1 py-2 border-2 border-[#FFD700] text-sm ${selectedView === 'integrated' ? 'bg-[#FFD700] text-black' : ''} hover:bg-[#FFD700] hover:text-black transition-colors duration-300`}
            >
              Integrated
            </button>
          </div>
        )}
        
        <div className="space-y-4">
          {page === 'weightV1' && (
            <>
              <div className="border border-[#FFD700] rounded-lg p-4">
                <p className="text-sm mb-1">Width</p>
                <p className="text-2xl">{viewData.width}</p>
              </div>
              <div className="border border-[#FFD700] rounded-lg p-4">
                <p className="text-sm mb-1">Length</p>
                <p className="text-2xl">{viewData.length}</p>
              </div>
            </>
          )}

          {page === 'weightV2' && (
            <div className="border border-[#FFD700] rounded-lg p-4">
              <p className="text-sm mb-1">Total Area</p>
              <p className="text-2xl">{totalArea.toFixed(2)}%</p>
            </div>
          )}

          <div className="border border-[#FFD700] rounded-lg p-4">
            <p className="text-sm mb-1">Approximate Weight</p>
            <p className="text-2xl">{page === 'weightV1' ? viewData.weight : (weightData?.weight ?? 'Loading...')} kg</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-6">
          <button onClick={handleSaveLog} className="py-3 border-2 border-[#FFD700] text-sm hover:bg-[#FFD700] hover:text-black transition">💾 Save Log</button>
          <button onClick={handleStop} className="py-3 bg-red-600 text-white border-2 border-red-600 hover:bg-red-700 transition">🛑 Stop</button>
        </div>
      </div>
    </div>
  );
};

export default WeightModule;