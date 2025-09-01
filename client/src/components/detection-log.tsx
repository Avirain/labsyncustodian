import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { List, Download, Trash2, Activity, FlaskConical, Thermometer } from "lucide-react";
import { DetectionLog } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function DetectionLogComponent() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: detectionLogs = [], isLoading } = useQuery<DetectionLog[]>({
    queryKey: ["/api/detection-logs"],
  });

  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/detection-logs", {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Logs Cleared",
        description: "All detection logs have been cleared",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/detection-logs"] });
    },
    onError: (error) => {
      toast({
        title: "Failed to Clear Logs",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleExportLog = async () => {
    try {
      const response = await fetch("/api/export/detection-logs");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'detection-logs.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: "Detection logs exported to Excel",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export detection logs",
        variant: "destructive",
      });
    }
  };

  const getApparatusIcon = (apparatus: string) => {
    if (apparatus?.toLowerCase().includes("microscope")) {
      return <Activity className="text-primary-foreground text-sm" />;
    }
    if (apparatus?.toLowerCase().includes("thermometer")) {
      return <Thermometer className="text-primary-foreground text-sm" />;
    }
    return <FlaskConical className="text-primary-foreground text-sm" />;
  };

  const getConfidenceLevel = (confidence: number) => {
    if (confidence >= 80) return "confidence-high";
    if (confidence >= 60) return "confidence-medium";
    return "confidence-low";
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">Loading detection logs...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <List className="text-primary" />
          Detection Log
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {detectionLogs.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              No detections recorded yet
            </div>
          ) : (
            detectionLogs.map((detection) => (
              <div 
                key={detection.id} 
                className="flex items-center justify-between p-3 bg-muted rounded-md"
                data-testid={`detection-log-${detection.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    {getApparatusIcon(detection.apparatus)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground" data-testid={`detection-apparatus-${detection.id}`}>
                      {detection.apparatus}
                    </p>
                    <p className="text-xs text-muted-foreground" data-testid={`detection-time-${detection.id}`}>
                      {formatTime(detection.timestamp)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div 
                    className={`w-2 h-2 rounded-full ${getConfidenceLevel(detection.confidence)}`}
                    data-testid={`confidence-indicator-${detection.id}`}
                  ></div>
                  <span className="text-xs font-medium text-foreground" data-testid={`confidence-value-${detection.id}`}>
                    {detection.confidence}%
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="mt-4 flex gap-2">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={handleExportLog}
            data-testid="button-export-log"
          >
            <Download className="mr-2 h-4 w-4" />
            Export Log
          </Button>
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => clearLogsMutation.mutate()}
            disabled={clearLogsMutation.isPending}
            data-testid="button-clear-log"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Clear Log
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
