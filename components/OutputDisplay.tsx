
import React from 'react';
import { OutputType, OutputItem } from '../types';

interface OutputDisplayProps {
  isLoading: boolean;
  outputs: OutputItem[];
  numberOfOutputs: number;
  outputType: OutputType;
}

const LoadingPlaceholder: React.FC<{ type: OutputType }> = ({ type }) => (
  <div className="bg-gray-800 rounded-lg aspect-square flex flex-col items-center justify-center animate-pulse p-4 text-center">
    <svg className="w-12 h-12 text-gray-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
    <h3 className="text-lg font-semibold text-gray-400">Generating {type}...</h3>
    {type === OutputType.Video && <p className="text-sm text-gray-500 mt-2">This can take a few minutes. Please be patient.</p>}
  </div>
);

const OutputDisplay: React.FC<OutputDisplayProps> = ({ isLoading, outputs, numberOfOutputs, outputType }) => {
  const renderContent = () => {
    if (isLoading) {
      return Array.from({ length: numberOfOutputs }).map((_, index) => (
        <LoadingPlaceholder key={index} type={outputType} />
      ));
    }

    if (outputs.length > 0) {
      return outputs.map((output, index) => (
        <div key={index} className="bg-black rounded-lg overflow-hidden aspect-square shadow-lg">
          {output.type === OutputType.Image ? (
            <img src={output.data} alt={`Generated visual ${index + 1}`} className="w-full h-full object-cover" />
          ) : (
            <video src={output.data} controls autoPlay loop className="w-full h-full object-cover">
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      ));
    }

    return (
      <div className="col-span-1 md:col-span-2 flex items-center justify-center bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-2xl h-full min-h-[400px]">
        <div className="text-center text-gray-500">
          <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="mt-4 text-xl font-semibold">Your creations will appear here</h3>
          <p className="mt-1 text-sm">Customize your prompt and settings, then click 'Generate'.</p>
        </div>
      </div>
    );
  };

  return (
    <div className={`grid gap-4 ${numberOfOutputs > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {renderContent()}
    </div>
  );
};

export default OutputDisplay;
