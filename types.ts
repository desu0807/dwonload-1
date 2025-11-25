
export enum OutputType {
  Image = 'image',
  Video = 'video',
}

export interface AspectRatio {
  name: string;
  value: string;
  isImageSupported: boolean;
  isVideoSupported: boolean;
}

export interface VisualStyle {
  name: string;
  prompt: string;
}

export interface OutputItem {
  type: OutputType;
  data: string;
}
