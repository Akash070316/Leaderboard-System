import React, { useEffect } from 'react';
import { CheckCircle, X } from 'lucide-react';

interface NotificationToastProps {
  message: string;
  points?: number;
  onClose: () => void;
  duration?: number;
}

export function NotificationToast({ 
  message, 
  points, 
  onClose, 
  duration = 3000 
}: NotificationToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className="fixed top-4 right-4 z-50 animate-slideInRight">
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-4 
                      min-w-[300px] max-w-sm">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 bg-green-100 rounded-full p-1">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          
          <div className="flex-1">
            <p className="font-medium text-gray-900">{message}</p>
            {points && (
              <p className="text-sm text-green-600 font-semibold mt-1">
                +{points} points earned!
              </p>
            )}
          </div>
          
          <button
            onClick={onClose}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 
                       transition-colors duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}