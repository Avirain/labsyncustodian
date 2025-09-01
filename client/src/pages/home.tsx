import Header from "@/components/header";
import StudentTable from "@/components/student-table";
import YoloDetection from "@/components/yolo-detection";
import ApparatusControl from "@/components/apparatus-control";
import DetectionLog from "@/components/detection-log";
import StatusBar from "@/components/status-bar";

export default function Home() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <Header />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <StudentTable />
          </div>
          
          <div className="space-y-6">
            <YoloDetection />
            <ApparatusControl />
            <DetectionLog />
          </div>
        </div>

        <StatusBar />
      </div>
    </div>
  );
}
