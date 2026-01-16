import React from 'react';

const CoffeeLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative w-24 h-24">
        {/* Cup Body */}
        <svg viewBox="0 0 100 100" className="w-full h-full animate-bounce">
          <path 
            d="M 20 20 L 25 80 Q 50 95 75 80 L 80 20 Z" 
            fill="white" 
            stroke="black" 
            strokeWidth="4"
          />
          {/* Handle */}
          <path 
            d="M 80 30 Q 95 30 95 45 Q 95 60 80 60" 
            fill="none" 
            stroke="black" 
            strokeWidth="4" 
            strokeLinecap="round"
          />
          {/* Liquid (Animated) */}
          <path 
            d="M 22 75 Q 50 90 78 75 L 79 30 Q 50 35 21 30 Z" 
            fill="#00ccff" 
            className="animate-pulse"
          />
          {/* Steam */}
          <path d="M 40 10 Q 30 0 40 -10" stroke="black" strokeWidth="3" fill="none" className="animate-[ping_1.5s_ease-in-out_infinite]" />
          <path d="M 60 15 Q 50 5 60 -5" stroke="black" strokeWidth="3" fill="none" className="animate-[ping_2s_ease-in-out_infinite]" />
        </svg>
      </div>
      <p className="font-mono font-bold text-lg animate-pulse text-acid-purple">BREWING PIXELS...</p>
    </div>
  );
};

export default CoffeeLoader;
