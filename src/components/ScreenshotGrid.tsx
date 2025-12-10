import { Download, Trash2, ZoomIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Screenshot } from '@/hooks/useVideoAnalyzer';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ScreenshotGridProps {
  screenshots: Screenshot[];
  onClear: () => void;
}

export const ScreenshotGrid = ({ screenshots, onClear }: ScreenshotGridProps) => {
  const [selectedScreenshot, setSelectedScreenshot] = useState<Screenshot | null>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const downloadScreenshot = (screenshot: Screenshot) => {
    const link = document.createElement('a');
    link.href = screenshot.imageUrl;
    link.download = `detection-${formatTime(screenshot.timestamp).replace(':', '-')}.jpg`;
    link.click();
  };

  const downloadAll = () => {
    screenshots.forEach((screenshot, index) => {
      setTimeout(() => downloadScreenshot(screenshot), index * 200);
    });
  };

  if (screenshots.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No screenshot found</p>
        <p className="text-sm mt-1">Upload a video and start analysis</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">
          Captured Screenshots ({screenshots.length})
        </h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={downloadAll} className="gap-1">
            <Download className="w-4 h-4" />
            Sab Download
          </Button>
          <Button variant="destructive" size="sm" onClick={onClear} className="gap-1">
            <Trash2 className="w-4 h-4" />
            Clear
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {screenshots.map((screenshot) => (
          <div
            key={screenshot.id}
            className="group relative rounded-lg overflow-hidden border border-border bg-card hover:border-primary/50 transition-colors"
          >
            <div className="aspect-video relative">
              <img
                src={screenshot.imageUrl}
                alt={`Detection at ${formatTime(screenshot.timestamp)}`}
                className="w-full h-full object-cover"
              />
              
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setSelectedScreenshot(screenshot)}
                  >
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => downloadScreenshot(screenshot)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="p-2 space-y-1">
              <p className="text-xs text-muted-foreground">
                Time: {formatTime(screenshot.timestamp)}
              </p>
              <div className="flex flex-wrap gap-1">
                {screenshot.detections.slice(0, 3).map((d, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {d.class} ({Math.round(d.score * 100)}%)
                  </Badge>
                ))}
                {screenshot.detections.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{screenshot.detections.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!selectedScreenshot} onOpenChange={() => setSelectedScreenshot(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              Screenshot - {selectedScreenshot && formatTime(selectedScreenshot.timestamp)}
            </DialogTitle>
          </DialogHeader>
          {selectedScreenshot && (
            <div className="space-y-4">
              <img
                src={selectedScreenshot.imageUrl}
                alt="Full size screenshot"
                className="w-full rounded-lg"
              />
              <div className="flex flex-wrap gap-2">
                {selectedScreenshot.detections.map((d, i) => (
                  <Badge key={i} variant="secondary">
                    {d.class} - {Math.round(d.score * 100)}% confidence
                  </Badge>
                ))}
              </div>
              <Button onClick={() => downloadScreenshot(selectedScreenshot)} className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Download Screenshot
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
