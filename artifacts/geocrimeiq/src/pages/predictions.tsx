import React, { useState } from "react";
import { 
  useGetCrimeForecast, 
  useGetModelMetrics,
  useGetRiskZones
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, Cpu, Layers, ActivitySquare, AlertTriangle } from "lucide-react";
import { MapContainer, TileLayer, Circle, Popup } from "react-leaflet";
import 'leaflet/dist/leaflet.css';

export default function PredictionsPage() {
  const [district, setDistrict] = useState("Harare Central");
  
  const { data: metrics, isLoading: loadingMetrics } = useGetModelMetrics({ query: { enabled: true } });
  const { data: forecast, isLoading: loadingForecast } = useGetCrimeForecast({ district }, { query: { enabled: !!district } });
  const { data: riskZones, isLoading: loadingZones } = useGetRiskZones({ query: { enabled: true } });

  // Add fake confidence interval bands
  const chartData = forecast?.map(f => ({
    ...f,
    upperBound: f.predictedCount + f.predictedCount * (1 - f.confidence),
    lowerBound: Math.max(0, f.predictedCount - f.predictedCount * (1 - f.confidence))
  })) || [];

  return (
    <div className="flex-1 overflow-auto p-6 bg-background">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-2">Predictive Intelligence</h1>
          <p className="text-muted-foreground text-sm">Machine learning models for threat forecasting</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-chart-1/10 border border-chart-1/20">
            <Brain className="w-4 h-4 text-chart-1" />
            <span className="text-xs font-medium text-chart-1">Model: {metrics?.modelType || "Ensemble AI"}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
            <ActivitySquare className="w-4 h-4 text-green-500" />
            <span className="text-xs font-medium text-green-500">Live</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
        <Card className="md:col-span-1 bg-card/50 border-border flex flex-col justify-center">
          <CardContent className="pt-6 text-center">
            <div className="text-4xl font-bold text-primary mb-2">{(metrics?.accuracy || 0) * 100}%</div>
            <p className="text-sm font-medium text-muted-foreground">Overall Accuracy</p>
          </CardContent>
        </Card>
        <Card className="md:col-span-4 bg-card/50 border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Model Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-2xl font-semibold mb-1">{metrics?.precision.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1"><Cpu className="w-3 h-3"/> Precision</div>
              </div>
              <div>
                <div className="text-2xl font-semibold mb-1">{metrics?.recall.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1"><Layers className="w-3 h-3"/> Recall</div>
              </div>
              <div>
                <div className="text-2xl font-semibold mb-1">{metrics?.f1Score.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1"><ActivitySquare className="w-3 h-3"/> F1 Score</div>
              </div>
              <div>
                <div className="text-2xl font-semibold mb-1">{metrics?.pai.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> PAI (Hotspot)</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-2 bg-card/50 border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">30-Day Forecast</CardTitle>
            <Select value={district} onValueChange={setDistrict}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select District" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Harare Central">Harare Central</SelectItem>
                <SelectItem value="Mbare">Mbare</SelectItem>
                <SelectItem value="Highfield">Highfield</SelectItem>
                <SelectItem value="Borrowdale">Borrowdale</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="h-[350px]">
            {loadingForecast ? (
               <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">Running simulation...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--popover-foreground))' }}
                    labelFormatter={(val) => new Date(val).toLocaleDateString()}
                  />
                  <Area type="monotone" dataKey="upperBound" stroke="none" fill="hsl(var(--chart-4))" fillOpacity={0.1} />
                  <Area type="monotone" dataKey="lowerBound" stroke="none" fill="hsl(var(--background))" fillOpacity={1} />
                  <Line type="monotone" dataKey="predictedCount" stroke="hsl(var(--chart-4))" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg">Risk Zones Overlay</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 relative min-h-[350px]">
            <MapContainer 
              center={[-17.8252, 31.0335]} 
              zoom={11} 
              style={{ height: '100%', width: '100%', borderRadius: '0 0 var(--radius) var(--radius)', zIndex: 0 }}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              />
              {riskZones?.map(zone => (
                <Circle 
                  key={zone.id}
                  center={[zone.latitude, zone.longitude]} 
                  radius={zone.riskScore * 500} 
                  pathOptions={{ 
                    color: zone.riskScore > 0.8 ? 'hsl(var(--destructive))' : zone.riskScore > 0.5 ? 'hsl(var(--chart-3))' : 'hsl(var(--chart-1))',
                    fillOpacity: 0.3,
                    weight: 1
                  }}
                >
                  <Popup className="bg-popover text-popover-foreground">
                    <div className="font-semibold">{zone.district}</div>
                    <div className="text-xs">Type: {zone.crimeType}</div>
                    <div className="text-xs text-muted-foreground">Predicted: {zone.predictedIncidents}</div>
                  </Popup>
                </Circle>
              ))}
            </MapContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
