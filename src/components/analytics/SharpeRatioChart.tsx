import React, { useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto';
import 'chartjs-adapter-date-fns';
import { calculateSharpeOverTime } from '@/lib/trading-utils';
import { Trade } from '@/lib/types';

const SharpeRatioChart = ({ trades }: { trades: Trade[] }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (chartRef.current && trades) {
      const existingChart = Chart.getChart(chartRef.current);
      if (existingChart) {
        existingChart.destroy();
      }

      const isDark = document.documentElement.classList.contains('dark');
      const textColor = isDark ? '#9CA3AF' : '#6B7280';
      const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

      const sharpeData = calculateSharpeOverTime(trades);

      new Chart(chartRef.current, {
        type: 'line',
        data: {
          datasets: [{
            label: 'Sharpe Ratio',
            data: sharpeData.map(d => ({ x: d.date, y: d.sharpe })),
            borderColor: '#6366F1',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { type: 'time', time: { unit: 'day' }, grid: { color: gridColor }, ticks: { color: textColor } },
            y: { grid: { color: gridColor }, ticks: { color: textColor } }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function(context) {
                  const value = context.parsed.y;
                  if (value === null) return '';
                  return `Sharpe: ${value.toFixed(2)}`;
                }
              }
            }
          }
        }
      });
    }
  }, [trades]);

  return <canvas ref={chartRef}></canvas>;
};

export default SharpeRatioChart;
