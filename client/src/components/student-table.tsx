import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { Student } from "@shared/schema";

export default function StudentTable() {
  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });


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
        <CardTitle className="flex items-center gap-2">
          <Users className="text-primary" />
          Students
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Student</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Apparatus</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr 
                  key={student.id} 
                  className="border-b border-border hover:bg-muted/50 transition-colors"
                  data-testid={`row-student-${student.id}`}
                >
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
                  <td className="py-3 px-4">
                    {student.status === "Borrowed" ? (
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-blue-600 border-blue-600 hover:bg-blue-50"
                        data-testid={`button-return-${student.id}`}
                      >
                        Return
                      </Button>
                    ) : (
                      <span className="text-sm text-muted-foreground">Available</span>
                    )}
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
