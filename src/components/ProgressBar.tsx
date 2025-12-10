import { Progress } from '@/components/ui/progress';

interface ProgressBarProps {
  progress: number;
  isAnalyzing: boolean;
}

export const ProgressBar = ({ progress, isAnalyzing }: ProgressBarProps) => {
  if (!isAnalyzing && progress === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">
          {isAnalyzing ? 'Video analyze ho rahi hai...' : 'Analysis complete!'}
        </span>
        <span className="text-foreground font-medium">{Math.round(progress)}%</span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
};
