import React, { useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto';
import 'chartjs-adapter-date-fns';
import annotationPlugin from 'chartjs-plugin-annotation';
import { formatCurrency, calculateEquityCurve } from '@/lib/trading-utils';
import { Trade, UserProfile } from '@/lib/types';

Chart.register(annotationPlugin);

interface EquityChartProps {
  trades: Trade[];
  profile: UserProfile | null;
  currency: string;
  onDataPointClick?: (trade: Trade) => void;
}

const EquityChart: React.FC<EquityChartProps> = ({ trades, profile, currency, onDataPointClick }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (chartRef.current && trades && profile) {
      const existingChart = Chart.getChart(chartRef.current);
      if (existingChart) {
        existingChart.destroy();
      }

      const isDark = document.documentElement.classList.contains('dark');
      const textColor = isDark ? '#9CA3AF' : '#6B7280';
      const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
      const borderColor = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';

      const equityData = calculateEquityCurve(trades, profile);

      const chart = new Chart(chartRef.current, {
        type: 'line',
        data: {
          datasets: [{
            label: 'Equity Curve',
            data: equityData.map(d => ({ x: d.date, y: d.equity })),
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          onClick: (event, elements) => {
            if (elements.length > 0 && onDataPointClick) {
              const dataIndex = elements[0].index;
              const trade = trades[dataIndex];
              if (trade) {
                onDataPointClick(trade);
              }
            }
          },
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
                   return `Equity: ${formatCurrency(value, currency)}`;
                }
              }
            },
            annotation: {
                annotations: {
                    initialBalanceLine: {
                        type: 'line' as const,
                        yMin: profile.accountBalance,
                        yMax: profile.accountBalance,
                        borderColor: borderColor,
                        borderWidth: 1,
                        borderDash: [6, 6],
                        label: {
                            content: 'Initial Balance',
                            display: true,
                            position: 'end' as const,
                            backgroundColor: 'rgba(0,0,0,0)',
                            color: textColor,
                            font: {
                                size: 10
                            }
                        }
                    }
                }
            }
          }
        }
      });
    }
  }, [trades, profile, currency, onDataPointClick]);

  return <canvas ref={chartRef}></canvas>;
};

export default EquityChart;
