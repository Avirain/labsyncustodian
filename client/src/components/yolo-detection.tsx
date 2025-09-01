import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, Play, Square, Image } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface DetectionResult {
  detected: boolean;
  apparatus: string | null;
  confidence: number;
  imageData: string | null;
  error?: string;
}

export default function YoloDetection() {
  const [isDetecting, setIsDetecting] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState([50]);
  const [lastDetection, setLastDetection] = useState<DetectionResult | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const detectionMutation = useMutation({
    mutationFn: async ({ confidence }: { confidence: number }) => {
      const response = await apiRequest("POST", "/api/detect", { confidenceThreshold: confidence });
      return await response.json() as DetectionResult;
    },
    onSuccess: (result) => {
      setLastDetection(result);
      
      if (result.detected) {
        toast({
          title: "Detection Successful",
          description: `${result.apparatus} detected with ${result.confidence}% confidence`,
        });
      } else if (result.error) {
        toast({
          title: "Detection Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "No Apparatus Detected",
          description: "Try adjusting the camera angle or confidence threshold",
          variant: "destructive",
        });
      }
      
      // Invalidate detection logs to update the log
      queryClient.invalidateQueries({ queryKey: ["/api/detection-logs"] });
      setIsDetecting(false);
    },
    onError: (error) => {
      toast({
        title: "Detection Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsDetecting(false);
    },
  });

  const handleStartDetection = () => {
    setIsDetecting(true);
    detectionMutation.mutate({ confidence: confidenceThreshold[0] });
  };

  const handleStopDetection = () => {
    setIsDetecting(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="text-primary" />
          YOLO Detection
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Camera Preview */}
        <div className="relative bg-muted rounded-lg aspect-video overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-muted/80">
            <div className="text-center">
              <Camera className="mx-auto text-4xl text-muted-foreground mb-2" size={48} />
              <p className="text-muted-foreground">Camera Feed</p>
              <p className="text-xs text-muted-foreground mt-1">640x480 @ 30fps</p>
            </div>
          </div>
          
          {/* Detection Overlay */}
          {isDetecting && (
            <div className="absolute top-4 left-4 right-4">
              <div className="bg-primary/90 text-primary-foreground px-3 py-2 rounded-md text-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full detection-animation"></div>
                <span>Detecting...</span>
              </div>
            </div>
          )}
          
          {/* Detection Results */}
          {lastDetection && lastDetection.detected && (
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-black/80 text-white px-3 py-2 rounded-md text-sm">
                <div className="flex items-center justify-between">
                  <span data-testid="detected-apparatus">Detected: {lastDetection.apparatus}</span>
                  <span className="text-green-400 font-medium" data-testid="detection-confidence">
                    {lastDetection.confidence}% confidence
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Detection Controls */}
        <div className="space-y-3">
          <Button 
            className="w-full" 
            onClick={isDetecting ? handleStopDetection : handleStartDetection}
            disabled={detectionMutation.isPending}
            data-testid="button-start-detection"
          >
            {isDetecting ? (
              <>
                <Square className="mr-2 h-4 w-4" />
                Stop Detection
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Start Detection
              </>
            )}
          </Button>
        </div>
        
        {/* Detection Settings */}
        <div className="p-3 bg-muted rounded-md">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-foreground">Confidence Threshold</label>
            <span className="text-sm text-muted-foreground" data-testid="confidence-threshold">
              {confidenceThreshold[0]}%
            </span>
          </div>
          <Slider
            value={confidenceThreshold}
            onValueChange={setConfidenceThreshold}
            min={30}
            max={95}
            step={1}
            className="w-full"
            data-testid="slider-confidence"
          />
        </div>
      </CardContent>
    </Card>
  );
}
