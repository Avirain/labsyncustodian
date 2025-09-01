import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FlaskConical, ArrowUp, Sparkles } from "lucide-react";
import { Student, DetectionLog } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function ApparatusControl() {
  const [selectedStudent, setSelectedStudent] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  // Get the latest detection with high confidence
  const { data: detectionLogs = [] } = useQuery<DetectionLog[]>({
    queryKey: ["/api/detection-logs"],
  });

  const latestDetection = detectionLogs.find(log => log.confidence >= 50);

  const borrowMutation = useMutation({
    mutationFn: async () => {
      if (!selectedStudent) {
        throw new Error("Please select a student");
      }
      if (!latestDetection) {
        throw new Error("No apparatus detected with sufficient confidence (≥50%)");
      }
      
      const response = await apiRequest("POST", "/api/transactions", {
        studentId: selectedStudent,
        apparatus: latestDetection.apparatus,
        type: "borrow",
        detectionId: latestDetection.id,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Apparatus Borrowed",
        description: `${latestDetection?.apparatus} has been borrowed successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setSelectedStudent("");
    },
    onError: (error) => {
      toast({
        title: "Borrow Failed", 
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const returnMutation = useMutation({
    mutationFn: async () => {
      if (!selectedStudent) {
        throw new Error("Please select a student");
      }

      const student = students.find(s => s.id === selectedStudent);
      if (!student || student.status !== "Borrowed") {
        throw new Error("Student has no borrowed apparatus");
      }
      
      const response = await apiRequest("POST", "/api/transactions", {
        studentId: selectedStudent,
        apparatus: student.apparatus || "",
        type: "return",
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Apparatus Returned",
        description: "Apparatus has been returned successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setSelectedStudent("");
    },
    onError: (error) => {
      toast({
        title: "Return Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });



  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlaskConical className="text-primary" />
          Borrow
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Student Selection */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Select Student</label>
          <Select value={selectedStudent} onValueChange={setSelectedStudent}>
            <SelectTrigger data-testid="select-student">
              <SelectValue placeholder="Choose a student..." />
            </SelectTrigger>
            <SelectContent>
              {students.map((student) => (
                <SelectItem key={student.id} value={student.id}>
                  {student.name} ({student.lrn})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        
        {/* Auto-detected Apparatus */}
        <div className="p-3 bg-accent rounded-md border border-border">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="text-primary h-4 w-4" />
            <span className="text-sm font-medium text-accent-foreground">Auto-detected Apparatus</span>
          </div>
          {latestDetection ? (
            <div>
              <p className="text-sm font-medium text-foreground" data-testid="detected-apparatus-name">
                {latestDetection.apparatus}
              </p>
              <p className="text-xs text-muted-foreground" data-testid="detected-confidence">
                {latestDetection.confidence}% confidence
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Detected at {new Date(latestDetection.timestamp).toLocaleTimeString()}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No apparatus detected with ≥50% confidence</p>
          )}
        </div>
        
        {/* Action Button */}
        <Button 
          className="w-full bg-green-600 hover:bg-green-700 text-white"
          onClick={() => borrowMutation.mutate()}
          disabled={borrowMutation.isPending || !latestDetection}
          data-testid="button-borrow"
        >
          <ArrowUp className="mr-2 h-4 w-4" />
          Borrow Item
        </Button>
      </CardContent>
    </Card>
  );
}
