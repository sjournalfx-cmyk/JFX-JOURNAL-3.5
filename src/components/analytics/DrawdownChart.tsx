import React, { useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto';
import 'chartjs-adapter-date-fns';
import { calculateDrawdownOverTime } from '@/lib/trading-utils';
import { Trade } from '@/lib/types';

interface DrawdownChartProps {
  trades: Trade[];
  onDataPointClick?: (trade: Trade) => void;
}

const DrawdownChart: React.FC<DrawdownChartProps> = ({ trades, onDataPointClick }) => {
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

      const drawdownData = calculateDrawdownOverTime(trades);

      new Chart(chartRef.current, {
        type: 'line',
        data: {
          datasets: [{
            label: 'Drawdown %',
            data: drawdownData.map(d => ({ x: d.date, y: d.drawdownPercent })),
            backgroundColor: 'rgba(239, 68, 68, 0.3)',
            borderColor: '#EF4444',
            fill: true,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          onClick: (event, elements) => {
            if (elements.length > 0 && onDataPointClick) {
              const dataIndex = elements[0].index;
              // Find the trade that corresponds to the drawdown point
              // This assumes that the drawdown data is in the same order as the trades
              const trade = trades[dataIndex];
              if (trade) {
                onDataPointClick(trade);
              }
            }
          },
          scales: {
            x: { type: 'time', time: { unit: 'day' }, grid: { color: gridColor }, ticks: { color: textColor } },
            y: { grid: { color: gridColor }, ticks: { color: textColor, callback: (val) => `${(val as number).toFixed(2)}%` } }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function(context) {
                  const value = context.parsed.y;
                  if (value === null) return '';
                  return `Drawdown: ${value.toFixed(2)}%`;
                }
              }
            }
          }
        }
      });
    }
  }, [trades, onDataPointClick]);

  return <canvas ref={chartRef}></canvas>;
};

export default DrawdownChart;
