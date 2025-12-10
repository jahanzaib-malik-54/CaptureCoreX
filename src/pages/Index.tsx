import { useState } from 'react';
import { Camera, StopCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useVideoAnalyzer } from '@/hooks/useVideoAnalyzer';
import { VideoUploader } from '@/components/VideoUploader';
import { VideoPreview } from '@/components/VideoPreview';
import { ProgressBar } from '@/components/ProgressBar';
import { ScreenshotGrid } from '@/components/ScreenshotGrid';

const Index = () => {
  const { toast } = useToast();
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const {
    isLoading,
    isAnalyzing,
    progress,
    screenshots,
    error,
    analyzeVideo,
    stopAnalysis,
    clearScreenshots,
  } = useVideoAnalyzer();

  const handleVideoSelect = (file: File) => {
    setVideoFile(file);
    clearScreenshots();
    toast({
      title: 'Video selected!',
      description: `${file.name} upload ho gaya. Ab analyze karein.`,
    });
  };

  const handleAnalyze = async () => {
    if (!videoFile) return;

    try {
      await analyzeVideo(videoFile);
      toast({
        title: 'Analysis Complete!',
        description: `${screenshots.length} screenshots capture ho gaye.`,
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: error || 'Video analyze nahi ho saki',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Camera className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Video Motion Detector</h1>
              <p className="text-sm text-muted-foreground">Objects aur motion detect karein</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Upload Section */}
        {!videoFile ? (
          <VideoUploader onVideoSelect={handleVideoSelect} disabled={isAnalyzing} />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Video Preview */}
            <div className="space-y-4">
              <VideoPreview videoFile={videoFile} isAnalyzing={isAnalyzing} />
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                {!isAnalyzing ? (
                  <>
                    <Button
                      onClick={handleAnalyze}
                      disabled={isLoading}
                      className="flex-1 gap-2"
                      size="lg"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Model Load ho raha hai...
                        </>
                      ) : (
                        <>
                          <Camera className="w-4 h-4" />
                          Analyze Start Karein
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setVideoFile(null);
                        clearScreenshots();
                      }}
                    >
                      Naya Video
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="destructive"
                    onClick={stopAnalysis}
                    className="flex-1 gap-2"
                    size="lg"
                  >
                    <StopCircle className="w-4 h-4" />
                    Analysis Rok Dein
                  </Button>
                )}
              </div>

              {/* Progress */}
              <ProgressBar progress={progress} isAnalyzing={isAnalyzing} />
            </div>

            {/* Info Panel */}
            <div className="bg-card rounded-xl border border-border p-4 space-y-3">
              <h3 className="font-semibold text-foreground">Kaise kaam karta hai?</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  Sirf nayi cheez aane par screenshot leta hai
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  Same scene repeat hone par ignore karta hai
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  Person, car, phone etc detect karta hai
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  "Naya Video" button se video change kar sakte hain
                </li>
              </ul>
              
              <div className="pt-3 border-t border-border">
                <p className="text-xs text-muted-foreground">
                  <strong>Tip:</strong> Pehli baar model load hone mein kuch seconds lagenge
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Screenshots Grid */}
        <div className="bg-card rounded-xl border border-border p-4">
          <ScreenshotGrid screenshots={screenshots} onClear={clearScreenshots} />
        </div>
      </main>
    </div>
  );
};

export default Index;
