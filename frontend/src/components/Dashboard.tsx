import React from 'react';
import type { AppView } from '../App';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from '../hooks/useQuery';
import { 
  FileText, TrendingUp, Clock, PlusCircle, Loader, AlertCircle, Users
} from './icons';

// Define the shape of the data we expect from our new API endpoint
interface DashboardStats {
  totalExtractions: number;
  extractionsThisMonth: number;
  recentExtractions: {
    id: number;
    extractedText: string;
    createdAt: string;
  }[];
}

export const Dashboard: React.FC<{ onNavigate: (view: AppView) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  
  // Use our custom hook to fetch all dashboard data from the single endpoint
  const { data: stats, loading, error } = useQuery<DashboardStats>('/api/stats/combined');

  // --- Render States ---
  if (loading || !user) {
    return <div className="flex justify-center items-center h-screen"><Loader className="animate-spin text-blue-500" size={48} /></div>;
  }

  if (error) {
    return <div className="text-center py-12 text-red-500"><AlertCircle className="mx-auto mb-2" size={48} />{error}</div>;
  }
  
  if (!stats) {
    return <div className="text-center py-12 text-gray-500">No dashboard data available.</div>;
  }

  return (
    <div className="bg-gray-50 dark:bg-slate-900 min-h-screen">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          <div className="lg:col-span-2 bg-gradient-to-br from-blue-600 to-purple-600 text-white rounded-2xl p-8 flex flex-col justify-between shadow-lg">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name.split(' ')[0]}!</h1>
              <p className="text-lg text-blue-200">You have extracted text from a total of <span className="font-bold">{stats.totalExtractions}</span> images.</p>
            </div>
            <button 
              onClick={() => onNavigate('upload')}
              className="mt-6 flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg shadow-md transition-transform transform hover:scale-105"
            >
              <PlusCircle size={20} />
              Start New Extraction
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border dark:border-slate-700 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">This Month</p>
                <TrendingUp size={20} className="text-green-500" />
              </div>
              <p className="text-3xl font-bold mt-2">{stats.extractionsThisMonth}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border dark:border-slate-700 shadow-sm">
               <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Extractions</p>
                <FileText size={20} className="text-blue-500" />
              </div>
              <p className="text-3xl font-bold mt-2">{stats.totalExtractions}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recent Activity</h2>
            <button onClick={() => onNavigate('history')} className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">View All History</button>
          </div>
          {stats.recentExtractions.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">Your recent extractions will appear here.</p>
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-slate-700">
              {stats.recentExtractions.map((extraction) => (
                <li key={extraction.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-4">
                    <div className="bg-gray-100 dark:bg-slate-700 p-2 rounded-lg">
                      <FileText className="text-gray-500 dark:text-gray-400" size={20} />
                    </div>
                    <div>
                      <p className="font-medium">{`Extraction #${extraction.id}`}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-sm italic">"{extraction.extractedText.substring(0, 50)}..."</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 self-end sm:self-center">
                    <Clock size={14} />
                    <span>{new Date(extraction.createdAt).toLocaleDateString()}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};