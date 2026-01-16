import React from 'react';
import { GeneratedImage } from '../types';
import NeoButton from './NeoButton';

interface ResultCardProps {
  image: GeneratedImage;
  onDownload: () => void;
  onClose?: () => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ image, onDownload, onClose }) => {
  return (
    <div className="bg-white border-4 border-black p-4 shadow-hard-lg max-w-2xl w-full mx-auto relative group">
      <div className="absolute -top-6 -right-6 z-10 rotate-12">
        <div className="bg-acid-lime border-4 border-black px-4 py-1 font-bold font-mono text-xl shadow-hard transform group-hover:scale-110 transition-transform">
          FRESH!
        </div>
      </div>
      
      <div className="border-2 border-dashed border-gray-300 p-2 mb-4 bg-gray-50">
        <img 
          src={image.url} 
          alt={image.prompt} 
          className="w-full h-auto object-contain max-h-[500px]"
        />
      </div>

      <div className="space-y-3">
        <p className="font-mono text-sm text-gray-500 border-b-2 border-black pb-2 truncate">
          <span className="font-bold text-black">PROMPT:</span> {image.prompt}
        </p>
        
        <div className="flex gap-4">
          <NeoButton onClick={onDownload} variant="primary" fullWidth className="flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            DOWNLOAD
          </NeoButton>
          {onClose && (
            <NeoButton onClick={onClose} variant="secondary">
              CLOSE
            </NeoButton>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
