
import React from 'react';
import { OutputType, AspectRatio, VisualStyle } from '../types';
import { ASPECT_RATIOS, VISUAL_STYLES } from '../constants';

interface ControlPanelProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  outputType: OutputType;
  setOutputType: (type: OutputType) => void;
  numberOfOutputs: number;
  setNumberOfOutputs: (num: number) => void;
  aspectRatio: string;
  setAspectRatio: (ratio: string) => void;
  visualStyle: string;
  setVisualStyle: (style: string) => void;
  customStyle: string;
  setCustomStyle: (style: string) => void;
  isLoading: boolean;
  isApiKeyCheckNeeded: boolean;
  onGenerate: () => void;
  onSelectApiKey: () => void;
}

const IconImage = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
  </svg>
);

const IconVideo = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 5.106A1 1 0 0116 6v8a1 1 0 01-1.447.894l-3-2A1 1 0 0111 12V8a1 1 0 01.553-.894l3-2z" />
    </svg>
);


const ControlPanel: React.FC<ControlPanelProps> = ({
  prompt,
  setPrompt,
  outputType,
  setOutputType,
  numberOfOutputs,
  setNumberOfOutputs,
  aspectRatio,
  setAspectRatio,
  visualStyle,
  setVisualStyle,
  customStyle,
  setCustomStyle,
  isLoading,
  isApiKeyCheckNeeded,
  onGenerate,
  onSelectApiKey
}) => {
  const handleOutputTypeChange = (type: OutputType) => {
    setOutputType(type);
    // Reset aspect ratio if the current one is not supported by the new type
    const currentRatio = ASPECT_RATIOS.find(ar => ar.value === aspectRatio);
    if (type === OutputType.Video && !currentRatio?.isVideoSupported) {
      setAspectRatio(ASPECT_RATIOS.find(ar => ar.isVideoSupported)?.value || '');
    }
  };
  
  const filteredAspectRatios = ASPECT_RATIOS.filter(ar => 
    outputType === OutputType.Image ? ar.isImageSupported : ar.isVideoSupported
  );

  return (
    <div className="bg-gray-800 p-6 rounded-2xl flex flex-col gap-6 h-full shadow-lg">
      <h2 className="text-2xl font-bold text-purple-400">Customize Your Creation</h2>
      
      {/* Prompt */}
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">Text Prompt</label>
        <textarea
          id="prompt"
          rows={4}
          className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 focus:ring-purple-500 focus:border-purple-500 transition"
          placeholder="e.g., 'A woman walking in a foggy forest at sunrise'"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </div>

      {/* Output Type */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Output Type</label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleOutputTypeChange(OutputType.Image)}
            className={`flex items-center justify-center p-3 rounded-lg transition-all text-sm font-semibold ${outputType === OutputType.Image ? 'bg-purple-600 text-white ring-2 ring-purple-400' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            <IconImage /> Image
          </button>
          <button
            onClick={() => handleOutputTypeChange(OutputType.Video)}
            className={`flex items-center justify-center p-3 rounded-lg transition-all text-sm font-semibold ${outputType === OutputType.Video ? 'bg-purple-600 text-white ring-2 ring-purple-400' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
           <IconVideo /> Video
          </button>
        </div>
      </div>

      {/* Number of Outputs */}
      <div>
        <label htmlFor="outputs" className="block text-sm font-medium text-gray-300 mb-2">Number of Outputs: <span className="font-bold text-purple-400">{numberOfOutputs}</span></label>
        <input
          id="outputs"
          type="range"
          min="1"
          max="4"
          step="1"
          value={numberOfOutputs}
          onChange={(e) => setNumberOfOutputs(Number(e.target.value))}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
        />
      </div>

      {/* Aspect Ratio */}
      <div>
        <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
        <select
          id="aspectRatio"
          value={aspectRatio}
          onChange={(e) => setAspectRatio(e.target.value)}
          className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 focus:ring-purple-500 focus:border-purple-500 transition"
        >
          {filteredAspectRatios.map(ratio => (
            <option key={ratio.value} value={ratio.value}>{ratio.name} ({ratio.value})</option>
          ))}
        </select>
      </div>
      
      {/* Visual Style */}
      <div>
        <label htmlFor="visualStyle" className="block text-sm font-medium text-gray-300 mb-2">Visual Style</label>
        <select
          id="visualStyle"
          value={visualStyle}
          onChange={(e) => setVisualStyle(e.target.value)}
          className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 focus:ring-purple-500 focus:border-purple-500 transition"
        >
          {VISUAL_STYLES.map(style => (
            <option key={style.name} value={style.name}>{style.name}</option>
          ))}
        </select>
      </div>

      {visualStyle === 'Custom' && (
        <div>
          <label htmlFor="customStyle" className="block text-sm font-medium text-gray-300 mb-2">Custom Style Prompt</label>
          <input
            type="text"
            id="customStyle"
            value={customStyle}
            onChange={(e) => setCustomStyle(e.target.value)}
            className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 focus:ring-purple-500 focus:border-purple-500 transition"
            placeholder="e.g., 'in the style of Van Gogh'"
          />
        </div>
      )}

      {/* Generate Button */}
      <div className="mt-auto pt-6">
        {isApiKeyCheckNeeded ? (
             <div className="text-center p-4 bg-yellow-900/50 border border-yellow-600 rounded-lg">
                <p className="mb-3 text-sm text-yellow-200">Video generation requires an API key. Please select one to proceed.</p>
                <p className="mb-4 text-xs text-yellow-300">For billing information, please visit <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">ai.google.dev/gemini-api/docs/billing</a>.</p>
                <button
                    onClick={onSelectApiKey}
                    className="w-full bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 px-4 rounded-lg transition-transform transform active:scale-95"
                >
                    Select API Key
                </button>
            </div>
        ) : (
            <button
              onClick={onGenerate}
              disabled={isLoading || !prompt.trim()}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-4 px-4 rounded-lg transition-all duration-300 text-lg flex items-center justify-center transform active:scale-95"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : 'Generate'}
            </button>
        )}
      </div>
    </div>
  );
};

export default ControlPanel;
