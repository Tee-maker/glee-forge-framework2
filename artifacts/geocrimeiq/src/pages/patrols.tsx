import React from "react";
import { useGetPatrolRecommendations } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapContainer, TileLayer, Circle, Popup } from "react-leaflet";
import { ShieldAlert, Crosshair, Users, MapPin, Clock } from "lucide-react";
import 'leaflet/dist/leaflet.css';

export default function PatrolsPage() {
  const { data: patrols, isLoading } = useGetPatrolRecommendations({ query: { enabled: true } });

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'critical': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-chart-3 text-white';
      default: return 'bg-chart-2 text-white';
    }
  };

  return (
    <div className="flex-1 overflow-auto p-6 bg-background flex flex-col md:flex-row gap-6">
      <div className="md:w-1/3 flex flex-col h-full min-h-0">
        <div className="mb-6 shrink-0">
          <h1 className="text-2xl font-bold tracking-tight mb-2">Deployment Directives</h1>
          <p className="text-muted-foreground text-sm">ML-recommended patrol routes and resource allocation</p>
        </div>

        <div className="flex-1 overflow-auto pr-2 space-y-4">
          {isLoading ? (
            <div className="text-center py-10 text-muted-foreground">Calculating optimal routes...</div>
          ) : (
            patrols?.map((patrol) => (
              <Card key={patrol.id} className="bg-card/50 border-border hover:bg-card/80 transition-colors cursor-pointer group">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className={`${getPriorityColor(patrol.priority)} capitalize`}>
                      {patrol.priority} Priority
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {patrol.timeSlot || "Immediate"}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg mb-1 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" /> {patrol.district} Sector
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {patrol.reasoning}
                  </p>
                  <div className="flex items-center justify-between text-xs font-medium bg-muted/30 p-2 rounded-md border border-border/50">
                    <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-chart-4"/> {patrol.assignedUnits} Units Required</span>
                    <span className="flex items-center gap-1.5"><Crosshair className="w-4 h-4 text-chart-2"/> {patrol.coverageRadius}m Radius</span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <div className="md:w-2/3 h-[500px] md:h-auto rounded-xl overflow-hidden border border-border shrink-0 md:shrink">
        <MapContainer 
          center={[-17.8252, 31.0335]} 
          zoom={12} 
          style={{ height: '100%', width: '100%', zIndex: 0 }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          {patrols?.map(patrol => (
            <Circle 
              key={patrol.id}
              center={[patrol.latitude, patrol.longitude]} 
              radius={patrol.coverageRadius} 
              pathOptions={{ 
                color: patrol.priority === 'critical' ? 'hsl(var(--destructive))' : patrol.priority === 'high' ? '#f97316' : 'hsl(var(--primary))',
                fillOpacity: 0.2,
                weight: 2,
                dashArray: '4 4'
              }}
            >
              <Popup className="bg-popover text-popover-foreground">
                <div className="font-semibold">{patrol.district} Patrol</div>
                <div className="text-xs">Priority: <span className="capitalize">{patrol.priority}</span></div>
                <div className="text-xs text-muted-foreground">{patrol.assignedUnits} Units</div>
              </Popup>
            </Circle>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
