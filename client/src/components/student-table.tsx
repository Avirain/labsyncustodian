import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Plus, Download, Edit, History, Users } from "lucide-react";
import { Student } from "@shared/schema";

export default function StudentTable() {
  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const handleExportExcel = async () => {
    try {
      const response = await fetch("/api/export/students");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'students.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export Excel:", error);
    }
  };

  const formatTime = (date: Date | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">Loading students...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="text-primary" />
            Students Status
          </CardTitle>
          <div className="flex gap-2">
            <Button data-testid="button-add-student">
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
            <Button variant="outline" onClick={handleExportExcel} data-testid="button-export-excel">
              <Download className="mr-2 h-4 w-4" />
              Export Excel
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">LRN</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Student Name</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Apparatus</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Time</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr 
                  key={student.id} 
                  className="border-b border-border hover:bg-muted/50 transition-colors"
                  data-testid={`row-student-${student.id}`}
                >
                  <td className="py-3 px-4 text-sm font-mono" data-testid={`text-lrn-${student.id}`}>
                    {student.lrn}
                  </td>
                  <td className="py-3 px-4 text-sm font-medium" data-testid={`text-name-${student.id}`}>
                    {student.name}
                  </td>
                  <td className="py-3 px-4" data-testid={`status-${student.id}`}>
                    <Badge 
                      className={student.status === "Borrowed" ? "status-borrowed" : "status-returned"}
                    >
                      {student.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-sm" data-testid={`text-apparatus-${student.id}`}>
                    {student.apparatus || "-"}
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground" data-testid={`text-time-${student.id}`}>
                    {formatTime(student.borrowedAt)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        data-testid={`button-edit-${student.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        data-testid={`button-history-${student.id}`}
                      >
                        <History className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
