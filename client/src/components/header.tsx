import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Activity, Camera } from "lucide-react";

export default function Header() {
  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <Activity className="text-primary-foreground text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Berry p-AI Laboratory System</h1>
              <p className="text-muted-foreground">Intelligent Apparatus Management & Detection</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-md">
              <div className="w-2 h-2 bg-green-500 rounded-full" data-testid="raspberry-pi-status"></div>
              <span className="text-sm text-secondary-foreground">Raspberry Pi Connected</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-md">
              <div className="w-2 h-2 bg-green-500 rounded-full" data-testid="camera-status"></div>
              <span className="text-sm text-secondary-foreground">Camera Ready</span>
            </div>
            <Button variant="outline" data-testid="button-settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
