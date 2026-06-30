import React, { useState, useEffect } from "react";
import { 
  useListIncidents, 
  useGetHotspots,
  useGetHeatmapData
} from "@workspace/api-client-react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldAlert, Crosshair, MapPin, Activity } from "lucide-react";

// Fix for Leaflet default icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function MapPage() {
  const [showHotspots, setShowHotspots] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const [crimeType, setCrimeType] = useState<string | undefined>(undefined);
  
  const { data: incidents } = useListIncidents({ crimeType: crimeType === 'all' ? undefined : crimeType }, { query: { enabled: true } });
  const { data: hotspots } = useGetHotspots({ crimeType: crimeType === 'all' ? undefined : crimeType }, { query: { enabled: true } });

  const getSeverityColor = (sev: string) => {
    switch(sev) {
      case 'critical': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-chart-3 text-white';
      default: return 'bg-chart-2 text-white';
    }
  };

  return (
    <div className="flex-1 flex h-full overflow-hidden bg-background">
      {/* Sidebar Controls */}
      <div className="w-72 border-r border-border bg-card/90 backdrop-blur flex flex-col z-10 shadow-xl shrink-0">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <Crosshair className="w-5 h-5 text-primary" />
            Tactical Map
          </h2>
        </div>
        
        <div className="p-4 space-y-6 flex-1 overflow-auto">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Layers</h3>
            <div className="flex items-center justify-between">
              <Label htmlFor="layer-incidents" className="flex items-center gap-2 cursor-pointer">
                <MapPin className="w-4 h-4 text-chart-1" /> Raw Incidents
              </Label>
              <Switch id="layer-incidents" checked={showIncidents} onCheckedChange={setShowIncidents} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="layer-hotspots" className="flex items-center gap-2 cursor-pointer">
                <Activity className="w-4 h-4 text-destructive" /> ML Hotspots
              </Label>
              <Switch id="layer-hotspots" checked={showHotspots} onCheckedChange={setShowHotspots} />
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Filters</h3>
            <div className="space-y-2">
              <Label className="text-xs">Crime Type</Label>
              <Select value={crimeType || "all"} onValueChange={v => setCrimeType(v)}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="All Crimes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Crimes</SelectItem>
                  <SelectItem value="robbery">Robbery</SelectItem>
                  <SelectItem value="theft">Theft</SelectItem>
                  <SelectItem value="burglary">Burglary</SelectItem>
                  <SelectItem value="assault">Assault</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <Card className="bg-background/50 border-border">
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-chart-3 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium leading-none mb-1">Live Feed Active</p>
                    <p className="text-[10px] text-muted-foreground">Map rendering {incidents?.length || 0} recent points of interest and {hotspots?.length || 0} algorithmic hotspots.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 relative bg-muted/20">
        <MapContainer 
          center={[-17.8252, 31.0335]} 
          zoom={12} 
          style={{ height: '100%', width: '100%', zIndex: 0 }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          
          {/* Render Hotspots */}
          {showHotspots && hotspots?.map(hotspot => (
            <Circle 
              key={`hotspot-${hotspot.id}`}
              center={[hotspot.centroidLat, hotspot.centroidLng]} 
              radius={hotspot.radius} 
              pathOptions={{ 
                color: hotspot.riskLevel === 'critical' ? 'hsl(var(--destructive))' : hotspot.riskLevel === 'high' ? '#f97316' : 'hsl(var(--chart-3))',
                fillOpacity: hotspot.riskLevel === 'critical' ? 0.4 : 0.2,
                weight: 1
              }}
            >
              <Popup className="bg-popover text-popover-foreground rounded-lg border-border">
                <div className="font-semibold">{hotspot.label || hotspot.district}</div>
                <div className="text-xs mt-1">Risk: <span className="capitalize font-medium text-destructive">{hotspot.riskLevel}</span></div>
                <div className="text-xs text-muted-foreground mt-1">{hotspot.incidentCount} recent incidents</div>
              </Popup>
            </Circle>
          ))}

          {/* Render Incidents */}
          {showIncidents && incidents?.map(incident => (
            <Marker 
              key={`incident-${incident.id}`}
              position={[incident.latitude, incident.longitude]}
            >
              <Popup>
                <div className="min-w-[200px]">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className={`${getSeverityColor(incident.severity)} capitalize text-[10px] px-1.5 py-0`}>
                      {incident.severity}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">{new Date(incident.occurredAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-bold capitalize text-sm">{incident.crimeType}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{incident.location || incident.district}</p>
                  {incident.description && (
                    <p className="text-xs mt-2 p-2 bg-muted rounded-md italic">"{incident.description}"</p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        
        {/* Map Overlay HUD */}
        <div className="absolute top-4 right-4 z-10 pointer-events-none">
          <div className="bg-background/80 backdrop-blur-md border border-border p-3 rounded-lg shadow-lg flex items-center gap-4 pointer-events-auto">
            <div className="text-right">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Coordinates</div>
              <div className="text-xs font-mono text-primary">17°49'30.7"S 31°02'00.6"E</div>
            </div>
            <div className="h-8 w-px bg-border"></div>
            <div className="text-right">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Active Sector</div>
              <div className="text-xs font-mono text-primary uppercase">Alpha-Charlie</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
