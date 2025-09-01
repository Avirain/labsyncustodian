import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Users, FlaskConical, Eye } from "lucide-react";

interface SystemStats {
  totalStudents: number;
  borrowedItems: number;
  detectionsToday: number;
  lastUpdate: Date;
}

export default function StatusBar() {
  const { data: stats } = useQuery<SystemStats>({
    queryKey: ["/api/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const formatLastUpdate = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <Card className="mt-6">
      <CardContent className="p-4">
        <div className="flex items-center justify-between flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" data-testid="system-status"></div>
              <span className="text-muted-foreground">System Ready</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="text-muted-foreground h-4 w-4" />
              <span className="text-foreground font-medium" data-testid="total-students">
                {stats?.totalStudents || 0}
              </span>
              <span className="text-muted-foreground">Students</span>
            </div>
            <div className="flex items-center gap-2">
              <FlaskConical className="text-muted-foreground h-4 w-4" />
              <span className="text-foreground font-medium" data-testid="borrowed-items">
                {stats?.borrowedItems || 0}
              </span>
              <span className="text-muted-foreground">Borrowed</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="text-muted-foreground h-4 w-4" />
              <span className="text-foreground font-medium" data-testid="detections-today">
                {stats?.detectionsToday || 0}
              </span>
              <span className="text-muted-foreground">Detections Today</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground">
              Last Update: <span className="text-foreground" data-testid="last-update">
                {stats?.lastUpdate ? formatLastUpdate(new Date(stats.lastUpdate)) : "Never"}
              </span>
            </span>
            <span className="text-muted-foreground">Version 1.0.0</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
