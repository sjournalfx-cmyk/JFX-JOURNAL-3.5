import React, { useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto';
import 'chartjs-adapter-date-fns';
import annotationPlugin from 'chartjs-plugin-annotation';
import { formatCurrency } from '@/lib/trading-utils';
import { Trade } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';

Chart.register(annotationPlugin);

const PnlChart = ({ trades, currency }: { trades: Trade[], currency: string }) => {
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
      const borderColor = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';


      let cumulativePnL = 0;
      const pnlData = trades
        .slice()
        .sort((a,b) => (a.dateTime instanceof Timestamp ? a.dateTime.toMillis() : new Date(a.dateTime).getTime()) - (b.dateTime instanceof Timestamp ? b.dateTime.toMillis() : new Date(b.dateTime).getTime()))
        .map(trade => {
            cumulativePnL += trade.pnl || 0;
            return {
                x: (trade.dateTime instanceof Timestamp ? trade.dateTime.toDate() : new Date(trade.dateTime)).getTime(),
                y: cumulativePnL
            };
        });

      new Chart(chartRef.current, {
        type: 'line',
        data: {
          datasets: [{
            label: 'Cumulative P/L',
            data: pnlData,
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { type: 'time', time: { unit: 'day' }, grid: { color: gridColor }, ticks: { color: textColor } },
            y: { grid: { color: gridColor }, ticks: { color: textColor, callback: (val) => formatCurrency(Number(val), currency).replace(/\.00$/, '') } }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const value = context.parsed.y;
                        if (value === null) return '';
                        return `Cumulative P/L: ${formatCurrency(value, currency)}`;
                    }
                }
            },
            annotation: {
                annotations: {
                    zeroLine: {
                        type: 'line',
                        yMin: 0,
                        yMax: 0,
                        borderColor: borderColor,
                        borderWidth: 1,
                        borderDash: [6, 6],
                    }
                }
            }
          }
        }
      });
    }
  }, [trades, currency]);

  return <canvas ref={chartRef}></canvas>;
};

export default PnlChart;
