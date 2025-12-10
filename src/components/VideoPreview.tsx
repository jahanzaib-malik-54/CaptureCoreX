import { useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface VideoPreviewProps {
  videoFile: File;
  isAnalyzing: boolean;
}

export const VideoPreview = ({ videoFile, isAnalyzing }: VideoPreviewProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>('');

  useEffect(() => {
    const url = URL.createObjectURL(videoFile);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="rounded-xl overflow-hidden bg-card border border-border">
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full h-full object-contain"
          onEnded={() => setIsPlaying(false)}
        />
        
        {isAnalyzing && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="text-center text-white">
              <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full mx-auto mb-2" />
              <p className="text-sm">Analyzing...</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-3 flex items-center justify-between bg-muted/50">
        <span className="text-sm text-muted-foreground truncate max-w-[200px]">
          {videoFile.name}
        </span>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={togglePlay}
          disabled={isAnalyzing}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
};
