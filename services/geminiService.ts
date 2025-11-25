import { GoogleGenAI } from "@google/genai";
// Fix: Corrected import path for types.
import { OutputType, OutputItem } from '../types';

const getAiClient = () => {
  // Create a new client for each call to ensure the latest API key is used.
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateImages = async (
  prompt: string,
  numberOfImages: number,
  aspectRatio: string
): Promise<OutputItem[]> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt,
      config: {
        numberOfImages,
        aspectRatio,
        outputMimeType: 'image/jpeg',
      },
    });

    return response.generatedImages.map(img => ({
      type: OutputType.Image,
      data: `data:image/jpeg;base64,${img.image.imageBytes}`,
    }));
  } catch (error) {
    console.error("Error generating images:", error);
    throw new Error("Failed to generate images. Please check the console for details.");
  }
};

// Fix: Refactored to generate multiple videos in a single API call for efficiency.
export const generateVideos = async (
  prompt: string,
  numberOfVideos: number,
  aspectRatio: '16:9' | '9:16'
): Promise<OutputItem[]> => {
  try {
    const ai = getAiClient();
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: numberOfVideos,
        resolution: '720p',
        aspectRatio: aspectRatio,
      }
    });

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const generatedVideos = operation.response?.generatedVideos;
    if (!generatedVideos || generatedVideos.length === 0) {
      throw new Error('Video generation completed but no videos were found.');
    }

    const videoUrlPromises = generatedVideos.map(async (videoData) => {
      const downloadLink = videoData.video?.uri;
      if (!downloadLink) {
        console.warn('Video data found without a download link.');
        return null;
      }
      // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch video data: ${response.statusText}`);
      }
      const videoBlob = await response.blob();
      return URL.createObjectURL(videoBlob);
    });

    const resolvedUrls = await Promise.all(videoUrlPromises);
    const validUrls = resolvedUrls.filter((url): url is string => url !== null);

    return validUrls.map(url => ({
      type: OutputType.Video,
      data: url,
    }));

  } catch (error) {
    console.error("Error generating videos:", error);
    if (error instanceof Error && error.message.includes("Requested entity was not found.")) {
      throw new Error("API key not found or invalid. Please select a valid API key and try again.");
    }
    throw new Error("Failed to generate videos. Please check the console for details.");
  }
};
