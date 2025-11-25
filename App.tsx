import React, { useState, useCallback, useEffect } from 'react';
import ControlPanel from './components/ControlPanel';
import OutputDisplay from './components/OutputDisplay';
import { OutputType, OutputItem } from './types';
import { generateImages, generateVideos } from './services/geminiService';
import { ASPECT_RATIOS, VISUAL_STYLES } from './constants';

// Fix: Removed conflicting global declaration for window.aistudio.
// The type is provided by the global environment, and redeclaring it caused a type error.

const IconGithub = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
);


const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('A photorealistic image of a majestic lion in the savanna at sunset');
  const [outputType, setOutputType] = useState<OutputType>(OutputType.Image);
  const [numberOfOutputs, setNumberOfOutputs] = useState<number>(1);
  const [aspectRatio, setAspectRatio] = useState<string>(ASPECT_RATIOS[0].value);
  const [visualStyle, setVisualStyle] = useState<string>(VISUAL_STYLES[0].name);
  const [customStyle, setCustomStyle] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [outputs, setOutputs] = useState<OutputItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [isApiKeyCheckNeeded, setIsApiKeyCheckNeeded] = useState<boolean>(false);
  const [hasAttemptedKeySelection, setHasAttemptedKeySelection] = useState<boolean>(false);

  useEffect(() => {
    // Check if API key is needed when switching to video output
    if (outputType === OutputType.Video && !hasAttemptedKeySelection) {
      if(window.aistudio) {
        window.aistudio.hasSelectedApiKey().then(hasKey => {
            setIsApiKeyCheckNeeded(!hasKey);
        });
      } else {
        // Fallback for when aistudio is not available
        setIsApiKeyCheckNeeded(false);
      }
    } else {
      setIsApiKeyCheckNeeded(false);
    }
  }, [outputType, hasAttemptedKeySelection]);


  const handleSelectApiKey = async () => {
    if(window.aistudio) {
        await window.aistudio.openSelectKey();
        setHasAttemptedKeySelection(true);
        setIsApiKeyCheckNeeded(false);
    }
  };


  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }
    
    if (outputType === OutputType.Video && isApiKeyCheckNeeded) {
        return; // Button should be disabled, but as a safeguard
    }

    setIsLoading(true);
    setOutputs([]);
    setError(null);

    const style = VISUAL_STYLES.find(s => s.name === visualStyle);
    const stylePrompt = visualStyle === 'Custom' ? customStyle : style?.prompt || '';
    const fullPrompt = `${prompt}, ${stylePrompt}`.trim().replace(/,$/, '');

    try {
      let results: OutputItem[] = [];
      if (outputType === OutputType.Image) {
        results = await generateImages(fullPrompt, numberOfOutputs, aspectRatio);
      } else {
        if (!ASPECT_RATIOS.find(r => r.value === aspectRatio)?.isVideoSupported) {
          throw new Error("Selected aspect ratio is not supported for video.");
        }
        results = await generateVideos(fullPrompt, numberOfOutputs, aspectRatio as '16:9' | '9:16');
      }
      setOutputs(results);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
        setError(errorMessage);
        if (errorMessage.includes("API key not found or invalid")) {
            setHasAttemptedKeySelection(false);
            setIsApiKeyCheckNeeded(true);
        }
    } finally {
      setIsLoading(false);
    }
  }, [prompt, outputType, numberOfOutputs, aspectRatio, visualStyle, customStyle, isApiKeyCheckNeeded]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
            <div className="flex justify-center items-center gap-4 mb-2">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                    AI Visual Creator By yxdesu
                </h1>
            </div>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Transform your ideas into stunning visuals. Write a prompt, choose your settings, and let AI bring your vision to life.
          </p>
        </header>

        {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <ControlPanel
              prompt={prompt}
              setPrompt={setPrompt}
              outputType={outputType}
              setOutputType={setOutputType}
              numberOfOutputs={numberOfOutputs}
              setNumberOfOutputs={setNumberOfOutputs}
              aspectRatio={aspectRatio}
              setAspectRatio={setAspectRatio}
              visualStyle={visualStyle}
              setVisualStyle={setVisualStyle}
              customStyle={customStyle}
              setCustomStyle={setCustomStyle}
              isLoading={isLoading}
              isApiKeyCheckNeeded={isApiKeyCheckNeeded}
              onGenerate={handleGenerate}
              onSelectApiKey={handleSelectApiKey}
            />
          </div>
          <div className="lg:col-span-2">
            <OutputDisplay
              isLoading={isLoading}
              outputs={outputs}
              numberOfOutputs={numberOfOutputs}
              outputType={outputType}
            />
          </div>
        </main>
        
        <footer className="text-center mt-12 text-gray-500">
            <p>Powered by yxdesu.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
