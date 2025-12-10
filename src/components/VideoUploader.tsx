import { useRef } from "react";
import { Upload, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoUploaderProps {
  onVideoSelect: (file: File) => void;
  disabled?: boolean;
}

export const VideoUploader = ({
  onVideoSelect,
  disabled,
}: VideoUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("video/")) {
      onVideoSelect(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("video/")) {
      onVideoSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="border-2 border-dashed border-border rounded-xl p-8 text-center transition-colors hover:border-primary/50 hover:bg-accent/50"
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        onChange={handleChange}
        className="hidden"
      />

      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Video className="w-8 h-8 text-primary" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">
            Select Video
          </h3>
          <p className="text-sm text-muted-foreground">
            Drag & drop a video or click the button below to upload
          </p>
        </div>

        <Button
          onClick={handleClick}
          disabled={disabled}
          size="lg"
          className="gap-2"
        >
          <Upload className="w-4 h-4" />
          Upload
        </Button>
      </div>
    </div>
  );
};
