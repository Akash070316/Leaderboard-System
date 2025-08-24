import React, { useState } from 'react';
import { Zap } from 'lucide-react';

interface ClaimButtonProps {
  disabled?: boolean;
  onClaim: () => void;
  isLoading?: boolean;
}

export function ClaimButton({ disabled = false, onClaim, isLoading = false }: ClaimButtonProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = () => {
    if (!disabled && !isLoading) {
      setIsAnimating(true);
      onClaim();
      setTimeout(() => setIsAnimating(false), 600);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isLoading}
      className={`relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 
                 text-white font-bold rounded-xl shadow-lg hover:shadow-xl 
                 transform hover:scale-105 transition-all duration-300
                 disabled:opacity-50 disabled:cursor-not-allowed 
                 disabled:transform-none disabled:shadow-lg
                 ${isAnimating ? 'animate-pulse' : ''}`}
    >
      <div className="flex items-center gap-2">
        <Zap className={`w-5 h-5 ${isAnimating ? 'animate-bounce' : ''}`} />
        {isLoading ? 'Claiming...' : 'Claim Points'}
      </div>
      
      {/* Sparkle effect */}
      {isAnimating && (
        <div className="absolute inset-0 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent 
                          opacity-30 transform -skew-x-12 animate-shimmer"></div>
        </div>
      )}
    </button>
  );
}