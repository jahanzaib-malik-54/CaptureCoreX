import { useState, useCallback, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

export interface Detection {
  class: string;
  score: number;
  bbox: [number, number, number, number];
}

export interface Screenshot {
  id: string;
  imageUrl: string;
  timestamp: number;
  detections: Detection[];
}

interface AnalyzerState {
  isLoading: boolean;
  isAnalyzing: boolean;
  progress: number;
  screenshots: Screenshot[];
  error: string | null;
}

export const useVideoAnalyzer = () => {
  const [state, setState] = useState<AnalyzerState>({
    isLoading: false,
    isAnalyzing: false,
    progress: 0,
    screenshots: [],
    error: null,
  });

  const modelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const abortRef = useRef(false);
  const lastDetectionsRef = useRef<string>('');

  const loadModel = useCallback(async () => {
    if (modelRef.current) return modelRef.current;

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await tf.ready();
      const model = await cocoSsd.load({
        base: 'lite_mobilenet_v2'
      });
      modelRef.current = model;
      setState(prev => ({ ...prev, isLoading: false }));
      return model;
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: 'Model load nahi ho saka. Internet check karein.' 
      }));
      throw error;
    }
  }, []);

  const captureFrame = (video: HTMLVideoElement, canvas: HTMLCanvasElement): ImageData => {
    const ctx = canvas.getContext('2d')!;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  };

  const detectMotion = (prev: ImageData | null, curr: ImageData, threshold = 30): boolean => {
    if (!prev) return false;
    
    let diffCount = 0;
    const totalPixels = curr.width * curr.height;
    const minDiff = totalPixels * 0.02; // 2% pixels change = motion

    for (let i = 0; i < curr.data.length; i += 16) { // Sample every 4th pixel for speed
      const rDiff = Math.abs(curr.data[i] - prev.data[i]);
      const gDiff = Math.abs(curr.data[i + 1] - prev.data[i + 1]);
      const bDiff = Math.abs(curr.data[i + 2] - prev.data[i + 2]);
      
      if ((rDiff + gDiff + bDiff) / 3 > threshold) {
        diffCount++;
      }
    }

    return diffCount > minDiff / 4;
  };

  const createScreenshot = (
    canvas: HTMLCanvasElement, 
    timestamp: number, 
    detections: Detection[]
  ): Screenshot => {
    return {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      imageUrl: canvas.toDataURL('image/jpeg', 0.8),
      timestamp,
      detections,
    };
  };

  const analyzeVideo = useCallback(async (videoFile: File) => {
    abortRef.current = false;
    setState(prev => ({ 
      ...prev, 
      isAnalyzing: true, 
      progress: 0, 
      screenshots: [],
      error: null 
    }));

    try {
      const model = await loadModel();
      if (!model) throw new Error('Model load failed');

      const video = document.createElement('video');
      video.src = URL.createObjectURL(videoFile);
      video.muted = true;
      video.playsInline = true;

      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('Video load nahi hua'));
      });

      const canvas = document.createElement('canvas');
      const duration = video.duration;
      const frameInterval = 0.5; // Analyze every 0.5 seconds
      let currentTime = 0;
      let prevImageData: ImageData | null = null;
      const newScreenshots: Screenshot[] = [];

      while (currentTime < duration && !abortRef.current) {
        video.currentTime = currentTime;
        
        await new Promise<void>(resolve => {
          video.onseeked = () => resolve();
        });

        captureFrame(video, canvas);
        
        // Detect objects (motion detection removed - only new object detection)
        const predictions = await model.detect(canvas);
        const detections: Detection[] = predictions.map(p => ({
          class: p.class,
          score: p.score,
          bbox: p.bbox as [number, number, number, number],
        }));

        // Create detailed signature - class with count
        const detectedClasses = detections
          .filter(d => d.score > 0.5)
          .map(d => d.class);
        
        // Count each object type
        const classCounts: Record<string, number> = {};
        detectedClasses.forEach(cls => {
          classCounts[cls] = (classCounts[cls] || 0) + 1;
        });
        
        // Create signature like "person:2,car:1"
        const currentSignature = Object.entries(classCounts)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([cls, count]) => `${cls}:${count}`)
          .join(',');

        // Only capture when NEW objects appear (different signature)
        const hasNewObjects = currentSignature !== lastDetectionsRef.current && 
                              currentSignature !== '' && 
                              detections.length > 0;
        
        if (hasNewObjects) {
          const screenshot = createScreenshot(canvas, currentTime, detections);
          newScreenshots.push(screenshot);
          lastDetectionsRef.current = currentSignature;
          
          setState(prev => ({
            ...prev,
            screenshots: [...prev.screenshots, screenshot],
          }));
        }

        currentTime += frameInterval;
        
        setState(prev => ({
          ...prev,
          progress: Math.min((currentTime / duration) * 100, 100),
        }));

        // Yield to UI thread
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      URL.revokeObjectURL(video.src);
      
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        progress: 100,
      }));

      return newScreenshots;
    } catch (error) {
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        error: error instanceof Error ? error.message : 'Analysis fail ho gayi',
      }));
      throw error;
    }
  }, [loadModel]);

  const stopAnalysis = useCallback(() => {
    abortRef.current = true;
  }, []);

  const clearScreenshots = useCallback(() => {
    setState(prev => ({ ...prev, screenshots: [] }));
    lastDetectionsRef.current = '';
  }, []);

  return {
    ...state,
    analyzeVideo,
    stopAnalysis,
    clearScreenshots,
    loadModel,
  };
};
