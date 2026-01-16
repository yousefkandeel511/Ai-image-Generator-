import React, { useState, useEffect } from 'react';
import { generateImage } from './services/geminiService';
import NeoButton from './components/NeoButton';
import CoffeeLoader from './components/CoffeeLoader';
import ResultCard from './components/ResultCard';
import { GeneratedImage, AppState, GenerationConfig } from './types';
import { DEFAULT_PROMPT, ASPECT_RATIOS } from './constants';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>(DEFAULT_PROMPT);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [currentImage, setCurrentImage] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [config, setConfig] = useState<GenerationConfig>({ aspectRatio: '1:1' });

  // Load history from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('doodlegen_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
        // If data is corrupted, clear it
        localStorage.removeItem('doodlegen_history');
      }
    }
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setAppState(AppState.GENERATING);
    setError(null);

    try {
      const imageUrl = await generateImage(prompt, config);
      const newImage: GeneratedImage = {
        id: crypto.randomUUID(),
        url: imageUrl,
        prompt: prompt,
        timestamp: Date.now(),
      };

      // 1. Show success immediately
      setCurrentImage(newImage);
      setAppState(AppState.SUCCESS);

      // 2. Attempt to save history safely
      // We do this separately so storage errors don't block the UI
      try {
        const MAX_HISTORY_ITEMS = 5; // Reduced to prevent quota issues
        let itemsToSave = [newImage, ...history].slice(0, MAX_HISTORY_ITEMS);
        let saved = false;

        // Iteratively try to save, shrinking the list if quota is exceeded
        while (!saved && itemsToSave.length > 0) {
          try {
            localStorage.setItem('doodlegen_history', JSON.stringify(itemsToSave));
            saved = true;
          } catch (storageError: any) {
            // Check for quota exceeded error
            if (
              storageError.name === 'QuotaExceededError' || 
              storageError.name === 'NS_ERROR_DOM_QUOTA_REACHED'
            ) {
              // Remove the oldest item and try again
              console.warn("Storage full, trimming history...");
              itemsToSave.pop();
            } else {
              // Unknown storage error, stop trying
              throw storageError;
            }
          }
        }
        
        // Update state with whatever we managed to save (or the full list in memory if save failed completely)
        // If we saved successfully, itemsToSave is the persistent state.
        // If we couldn't save anything, we still show the user their session history.
        setHistory(saved ? itemsToSave : [newImage, ...history].slice(0, MAX_HISTORY_ITEMS));

      } catch (historyError) {
        console.warn("Could not persist history to local storage:", historyError);
        // Non-fatal: just update in-memory state
        setHistory([newImage, ...history].slice(0, 5));
      }

    } catch (err: any) {
      setError(err.message || "Failed to generate image. Please try again.");
      setAppState(AppState.ERROR);
    }
  };

  const downloadImage = (image: GeneratedImage) => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `doodlegen-${image.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSurpriseMe = () => {
    const prompts = [
      "A cyberpunk hamster eating a neon taco, vector art, flat design",
      "A retro TV displaying a glitchy universe, acid colors, thick lines",
      "A skateboarding ghost, hand-drawn doodle, sticker aesthetic",
      "A floating island made of candy, vibrant pastel colors, geometric shapes",
    ];
    setPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 font-mono text-black">
      
      {/* Header */}
      <header className="mb-12 text-center relative">
        <div className="absolute top-0 left-0 w-full h-full bg-acid-blue opacity-20 -skew-y-2 z-0 transform translate-y-2"></div>
        <h1 className="relative z-10 text-5xl md:text-7xl font-black tracking-tighter uppercase italic drop-shadow-[4px_4px_0_rgba(255,0,204,1)]">
          DOODLE<span className="text-acid-lime stroke-black" style={{ WebkitTextStroke: '2px black' }}>GEN</span>
        </h1>
        <p className="relative z-10 mt-2 font-bold bg-black text-white inline-block px-2 rotate-2">
          ACID POP AI STICKER MAKER
        </p>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 gap-8">
        
        {/* Input Section */}
        <div className="bg-white border-4 border-black p-6 shadow-hard relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
             <svg width="100" height="100" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
               <path d="M10 10 Q 50 90 90 10" />
               <circle cx="20" cy="80" r="10" />
               <rect x="70" y="60" width="20" height="20" />
             </svg>
          </div>

          <label className="block font-bold text-xl mb-4 flex justify-between items-center">
            <span>YOUR VISION</span>
            <button 
              onClick={handleSurpriseMe}
              className="text-sm bg-acid-purple text-white px-2 py-1 border-2 border-black hover:bg-purple-600 transition-colors shadow-[2px_2px_0_0_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              Surprise Me ✨
            </button>
          </label>
          
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-32 p-4 border-4 border-black font-mono text-lg resize-none focus:outline-none focus:ring-4 focus:ring-acid-lime mb-6 bg-off-white"
            placeholder="Describe your sticker idea..."
          />

          <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
            <div className="flex gap-2 flex-wrap justify-center">
              {ASPECT_RATIOS.map((r) => (
                <button
                  key={r.value}
                  onClick={() => setConfig({ ...config, aspectRatio: r.value as any })}
                  className={`px-3 py-1 border-2 border-black font-bold text-sm transition-all ${
                    config.aspectRatio === r.value 
                    ? 'bg-black text-white shadow-none translate-x-[2px] translate-y-[2px]' 
                    : 'bg-white hover:bg-gray-100 shadow-[4px_4px_0_0_rgba(0,0,0,1)]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <NeoButton 
            onClick={handleGenerate} 
            disabled={appState === AppState.GENERATING || !prompt.trim()}
            fullWidth
            variant="accent"
            className="text-xl tracking-widest"
          >
            {appState === AppState.GENERATING ? 'CREATING MAGIC...' : 'GENERATE STICKER'}
          </NeoButton>
        </div>

        {/* Display Section */}
        <div className="min-h-[100px]">
          {appState === AppState.GENERATING && <CoffeeLoader />}
          
          {appState === AppState.ERROR && (
             <div className="bg-red-100 border-4 border-red-500 p-6 text-center shadow-hard">
               <h3 className="text-2xl font-bold text-red-600 mb-2">OOPS! GLITCH IN THE MATRIX</h3>
               <p className="font-bold">{error}</p>
             </div>
          )}

          {appState === AppState.SUCCESS && currentImage && (
            <div className="animate-[fade-in-up_0.5s_ease-out]">
              <ResultCard 
                image={currentImage} 
                onDownload={() => downloadImage(currentImage)}
                onClose={() => setAppState(AppState.IDLE)} 
              />
            </div>
          )}
        </div>

        {/* History Gallery */}
        {history.length > 0 && (
          <div className="mt-12">
             <h2 className="text-3xl font-black mb-6 border-b-4 border-black inline-block">THE ARCHIVES</h2>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {history.map((img) => (
                  <div 
                    key={img.id} 
                    className="group relative border-4 border-black bg-white shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_0_rgba(0,0,0,1)] transition-all cursor-pointer"
                    onClick={() => {
                      setCurrentImage(img);
                      setAppState(AppState.SUCCESS);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <div className="aspect-square overflow-hidden bg-gray-100">
                      <img src={img.url} alt="history" className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center">
                       <span className="opacity-0 group-hover:opacity-100 bg-white border-2 border-black px-2 py-1 font-bold text-xs transform -rotate-6">
                         VIEW
                       </span>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 text-center font-bold text-gray-400 text-sm">
        <p>POWERED BY GEMINI FLASH • ACID DESIGN SYSTEM v1.0</p>
      </footer>
    </div>
  );
};

export default App;