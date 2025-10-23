import React, { useState } from 'react';
import { useQuery } from '../hooks/useQuery';
import { 
  BarChart3, TrendingUp, FileText, Calendar, Star, Loader, AlertCircle 
} from './icons';

// We can reuse the same endpoint, so we define the shape of the data we need from it.
interface AnalyticsData {
  totalExtractions: number;
  dailyExtractions: { date: string; count: number; }[];
}

interface HoveredBar {
  date: string;
  count: number;
  index: number;
}

export const Analytics: React.FC = () => {
  const { data, loading, error } = useQuery<AnalyticsData>('/api/stats/combined');
  const [hoveredBar, setHoveredBar] = useState<HoveredBar | null>(null);

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader className="animate-spin text-blue-500" size={48} /></div>;
  }

  if (error || !data) {
    return <div className="text-center py-12 text-red-500"><AlertCircle className="mx-auto mb-2" size={48} />{error || "No analytics data available."}</div>;
  }
  
  const dailyExtractions = data.dailyExtractions;
  const maxDaily = Math.max(...dailyExtractions.map(d => d.count), 1);
  const totalThisWeek = dailyExtractions.reduce((sum, day) => sum + day.count, 0);

  const getPeakDay = () => {
      if (dailyExtractions.every(d => d.count === 0)) return { day: 'N/A', count: 0 };
      const peak = dailyExtractions.reduce((prev, current) => (prev.count > current.count) ? prev : current);
      return { day: new Date(peak.date).toLocaleDateString('en-US', { weekday: 'long' }), count: peak.count };
  };

  const peakDayInfo = getPeakDay();

  return (
    <div className="bg-gray-50 dark:bg-slate-900 min-h-screen">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">Review your text extraction activity.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart Column */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 border dark:border-slate-700 shadow-sm">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-semibold flex items-center"><BarChart3 className="mr-2" /> Weekly Activity</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total extractions over the last 7 days.</p>
                </div>
                <div className="text-right">
                    <p className="text-3xl font-bold">{totalThisWeek}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">This Week</p>
                </div>
            </div>

            <div 
              className="relative grid grid-cols-7 gap-4 text-center h-64"
              onMouseLeave={() => setHoveredBar(null)}
            >
              {dailyExtractions.map((day, index) => (
                <div 
                  key={index} 
                  className="flex flex-col items-center justify-end group"
                  onMouseEnter={() => setHoveredBar({ ...day, index })}
                >
                  <div
                    className="w-full bg-gradient-to-t from-blue-500 to-purple-500 rounded-t-lg transition-all duration-300 group-hover:from-blue-400 group-hover:to-purple-400"
                    style={{ height: `${Math.max((day.count / maxDaily) * 100, 2)}%` }}
                  ></div>
                  <div className="mt-2 text-xs font-medium text-gray-500 dark:text-gray-400">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                </div>
              ))}
              {/* Custom Tooltip */}
              {hoveredBar && (
                <div
                  className="absolute -top-12 p-2 bg-slate-800 dark:bg-slate-700 text-white rounded-lg text-sm shadow-xl transition-opacity duration-200 pointer-events-none"
                  style={{ left: `${(hoveredBar.index / 7) * 100 + (1 / 14 * 100)}%`, transform: 'translateX(-50%)' }}
                >
                  <p className="font-bold">{hoveredBar.count}</p>
                  <p className="text-xs text-gray-300">{new Date(hoveredBar.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-slate-800 dark:border-t-slate-700"></div>
                </div>
              )}
            </div>
          </div>
          
          {/* Right Column: Key Metrics */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-lg"><FileText className="text-blue-500" size={24}/></div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Extractions</p>
                        <p className="text-2xl font-bold">{data.totalExtractions}</p>
                    </div>
                </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-lg"><Calendar className="text-purple-500" size={24}/></div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Busiest Day (This Week)</p>
                        <p className="text-2xl font-bold">{peakDayInfo.day}</p>
                    </div>
                </div>
            </div>
             <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg"><Star className="text-green-500" size={24}/></div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Avg. Accuracy</p>
                        <p className="text-2xl font-bold">~98.5%</p>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};