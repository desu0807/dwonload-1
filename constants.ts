
import { AspectRatio, VisualStyle } from './types';

export const ASPECT_RATIOS: AspectRatio[] = [
  { name: 'Instagram Story', value: '9:16', isImageSupported: true, isVideoSupported: true },
  { name: 'Instagram Feed', value: '1:1', isImageSupported: true, isVideoSupported: false },
  { name: 'TikTok', value: '9:16', isImageSupported: true, isVideoSupported: true },
  { name: 'YouTube', value: '16:9', isImageSupported: true, isVideoSupported: true },
  { name: 'Pinterest', value: '3:4', isImageSupported: true, isVideoSupported: false }, // Mapped from 2:3
  { name: 'Facebook Cover', value: '16:9', isImageSupported: true, isVideoSupported: true }, // Mapped from 820x312
];

export const VISUAL_STYLES: VisualStyle[] = [
  { name: 'Realistic', prompt: 'photorealistic, 8k, detailed' },
  { name: 'Illustrative / Cartoon', prompt: 'illustrative, cartoon style, vibrant colors' },
  { name: 'Fantasy', prompt: 'fantasy art, epic, detailed, magical' },
  { name: 'Cyberpunk', prompt: 'cyberpunk style, neon lights, futuristic city' },
  { name: 'Pencil Sketch', prompt: 'pencil sketch, black and white, hand-drawn' },
  { name: 'Cinematic', prompt: 'cinematic style, dramatic lighting, movie still' },
  { name: 'Anime', prompt: 'anime style, vibrant, Japanese animation style' },
  { name: 'Surrealist', prompt: 'surrealist painting, dreamlike, abstract' },
  { name: 'Custom', prompt: '' },
];
