import { Card, CardContent } from "@/components/ui/card";
import { Activity } from "lucide-react";

export default function Header() {
  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
            <Activity className="text-primary-foreground text-xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Laboratory System</h1>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
