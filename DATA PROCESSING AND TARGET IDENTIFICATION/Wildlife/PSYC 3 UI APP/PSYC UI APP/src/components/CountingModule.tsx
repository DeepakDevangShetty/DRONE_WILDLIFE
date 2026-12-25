import React, { useEffect } from 'react';
import * as echarts from 'echarts';

interface CountingProps {
  totalCalves: number;
  totalAdults: number;
}

const CountingModule: React.FC<CountingProps> = ({ totalCalves, totalAdults }) => {
  useEffect(() => {
    const chartDom = document.getElementById('statsChart');
    if (chartDom) {
      const myChart = echarts.init(chartDom);
      const option = {
        animation: false,
        color: ['#FFD700'],
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['6:00', '8:00', '10:00', '12:00', '14:00', '16:00', '18:00'],
          axisLine: {
            lineStyle: {
              color: '#FFD700'
            }
          }
        },
        yAxis: {
          type: 'value',
          axisLine: {
            lineStyle: {
              color: '#FFD700'
            }
          },
          splitLine: {
            lineStyle: {
              color: '#333'
            }
          }
        },
        series: [
          {
            name: 'Detection Count',
            type: 'bar',
            data: [12, 18, 25, 30, 22, 28, 15]
          }
        ]
      };
      myChart.setOption(option);
    }
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 min-h-[calc(100vh-4rem)]">
      <div className="bg-[#1a1a1a] rounded-lg p-4">
        <div className="aspect-video bg-black rounded relative">
          <div className="absolute inset-0 flex items-center justify-center text-xl">
            Monitoring Feed
          </div>
        </div>
      </div>
      <div className="space-y-4">
        <h2 className="text-2xl">Area Geo Tag</h2>
        <div className="h-[400px] bg-[#1a1a1a] rounded-lg p-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <h3 className="text-lg font-semibold mb-4">Location</h3>
              <div className="space-y-2">
                <p>1-2</p>
                <p>2-3</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">No. of Calves</h3>
              <div className="space-y-2">
                <p>1</p>
                <p>0</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">No. of Adults</h3>
              <div className="space-y-2">
                <p>1</p>
                <p>1</p>
              </div>
            </div>
          </div>
        </div>
        <div id="statsChart" className="h-[200px] bg-[#1a1a1a] rounded-lg"></div>
        <div className="grid grid-cols-2 gap-4 bg-[#1a1a1a] p-4 rounded-lg">
          <div>
            <p className="text-sm">Total Calves</p>
            <p className="text-2xl">{totalCalves}</p>
          </div>
          <div>
            <p className="text-sm">Total Adults</p>
            <p className="text-2xl">{totalAdults}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CountingModule;
