import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Plus, Trash2 } from "lucide-react";
import { Student } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";

export default function StudentTable() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [studentFirstName, setStudentFirstName] = useState("");
  const [studentLastName, setStudentLastName] = useState("");
  const [studentLrn, setStudentLrn] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const addStudentMutation = useMutation({
    mutationFn: async () => {
      if (!studentFirstName.trim() || !studentLastName.trim() || !studentLrn.trim()) {
        throw new Error("Please enter first name, last name, and LRN");
      }
      const response = await apiRequest("POST", "/api/students", {
        firstName: studentFirstName.trim(),
        lastName: studentLastName.trim(),
        lrn: studentLrn.trim(),
        status: "Returned",
        apparatus: null,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Student Added",
        description: "Student has been added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setStudentFirstName("");
      setStudentLastName("");
      setStudentLrn("");
      setShowAddForm(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to Add Student",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const returnMutation = useMutation({
    mutationFn: async (studentId: string) => {
      const student = students.find(s => s.id === studentId);
      if (!student || student.status !== "Borrowed") {
        throw new Error("Student has no borrowed apparatus");
      }
      
      const response = await apiRequest("POST", "/api/transactions", {
        studentId: studentId,
        apparatus: student.apparatus || "",
        type: "return",
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Returned Successfully",
        description: "Apparatus has been returned successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
    },
    onError: (error) => {
      toast({
        title: "Return Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteStudentMutation = useMutation({
    mutationFn: async (studentId: string) => {
      const response = await fetch(`/api/students/${studentId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete student");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Student Deleted",
        description: "Student has been removed from the database",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
    },
    onError: (error) => {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive",
      });
    },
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
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="text-primary" />
            Students
          </CardTitle>
          <Button 
            onClick={() => setShowAddForm(!showAddForm)}
            data-testid="button-add-student"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {showAddForm && (
          <div className="mb-4 p-4 bg-muted rounded-md">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">First Name</label>
                <Input
                  value={studentFirstName}
                  onChange={(e) => setStudentFirstName(e.target.value)}
                  placeholder="Enter first name"
                  data-testid="input-student-first-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Last Name</label>
                <Input
                  value={studentLastName}
                  onChange={(e) => setStudentLastName(e.target.value)}
                  placeholder="Enter last name"
                  data-testid="input-student-last-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">LRN</label>
                <Input
                  value={studentLrn}
                  onChange={(e) => setStudentLrn(e.target.value)}
                  placeholder="Enter LRN"
                  data-testid="input-student-lrn"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                onClick={() => addStudentMutation.mutate()}
                disabled={addStudentMutation.isPending}
                data-testid="button-save-student"
              >
                Save Student
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddForm(false);
                  setStudentFirstName("");
                  setStudentLastName("");
                  setStudentLrn("");
                }}
                data-testid="button-cancel-student"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Student</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">LRN</th>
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
                  <td className="py-3 px-4 text-sm font-mono" data-testid={`text-lrn-${student.id}`}>
                    {student.lrn}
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
                    <div className="flex gap-2">
                      {student.status === "Borrowed" ? (
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-blue-600 border-blue-600 hover:bg-blue-50"
                          onClick={() => returnMutation.mutate(student.id)}
                          disabled={returnMutation.isPending}
                          data-testid={`button-return-${student.id}`}
                        >
                          Return
                        </Button>
                      ) : (
                        <span className="text-sm text-muted-foreground">Available</span>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="text-red-600 border-red-600 hover:bg-red-50"
                            disabled={deleteStudentMutation.isPending}
                            data-testid={`button-delete-${student.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete <strong>{student.name}</strong>?
                              <br />
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteStudentMutation.mutate(student.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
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
