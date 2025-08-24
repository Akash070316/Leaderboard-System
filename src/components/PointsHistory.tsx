import React from 'react';
import { HistoryEntry } from '../types';
import { Clock, Star } from 'lucide-react';

interface PointsHistoryProps {
  history: HistoryEntry[];
  isLoading?: boolean;
}

export function PointsHistory({ history, isLoading = false }: PointsHistoryProps) {
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Activity</h2>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse flex items-center gap-4 p-3 
                                   border border-gray-200 rounded-lg">
              <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-300 rounded w-32 mb-1"></div>
                <div className="h-3 bg-gray-300 rounded w-24"></div>
              </div>
              <div className="h-4 bg-gray-300 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Clock className="w-6 h-6 text-blue-500" />
        Recent Activity
      </h2>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {history.slice(0, 10).map((entry, index) => (
          <div
            key={entry.id}
            className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg 
                       hover:bg-gray-50 transition-colors duration-200"
            style={{
              animation: `slideInRight 0.5s ease-out ${index * 0.1}s both`
            }}
          >
            {/* Points Badge */}
            <div className="flex-shrink-0 bg-green-100 rounded-full p-2">
              <Star className="w-6 h-6 text-green-600" />
            </div>
            
            {/* Activity Info */}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">
                {entry.userName} earned {entry.pointsEarned} points
              </p>
              <p className="text-sm text-gray-600">
                {formatTimestamp(entry.timestamp)}
              </p>
            </div>
            
            {/* Points */}
            <div className="text-lg font-bold text-green-600">
              +{entry.pointsEarned}
            </div>
          </div>
        ))}
        
        {history.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No activity yet. Start claiming points!
          </div>
        )}
      </div>
    </div>
  );
}