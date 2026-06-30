import React, { useState } from "react";
import { 
  useGetAnalyticsSummary, 
  useGetCrimeTrends, 
  useGetCrimesByType, 
  useGetCrimesByDistrict,
  useGetRecentActivity 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts";
import { Activity, ShieldAlert, CheckCircle, Crosshair } from "lucide-react";

export default function DashboardPage() {
  const { data: summary, isLoading: loadingSummary } = useGetAnalyticsSummary({ query: { enabled: true } });
  const { data: trends, isLoading: loadingTrends } = useGetCrimeTrends({ months: 6 }, { query: { enabled: true } });
  const { data: byType, isLoading: loadingByType } = useGetCrimesByType({ query: { enabled: true } });
  const { data: byDistrict, isLoading: loadingByDistrict } = useGetCrimesByDistrict({ query: { enabled: true } });
  const { data: recent, isLoading: loadingRecent } = useGetRecentActivity({ limit: 5 }, { query: { enabled: true } });

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="flex-1 overflow-auto p-6 bg-background">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight mb-2">Command Analytics</h1>
        <p className="text-muted-foreground text-sm">System-wide crime intelligence overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="bg-card/50 border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Incidents</CardTitle>
            <ShieldAlert className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loadingSummary ? "..." : summary?.totalIncidents}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {summary && <span className={summary.changeFromLastMonth > 0 ? "text-destructive" : "text-green-500"}>
                {summary.changeFromLastMonth > 0 ? "+" : ""}{summary.changeFromLastMonth}% from last month
              </span>}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Hotspots</CardTitle>
            <Activity className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loadingSummary ? "..." : summary?.activeHotspots}</div>
            <p className="text-xs text-muted-foreground mt-1">Requiring immediate attention</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Resolved Cases</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loadingSummary ? "..." : summary?.resolvedCases}</div>
            <p className="text-xs text-muted-foreground mt-1">30-day trailing window</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Prediction Accuracy</CardTitle>
            <Crosshair className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loadingSummary ? "..." : `${(summary?.predictionAccuracy || 0) * 100}%`}</div>
            <p className="text-xs text-muted-foreground mt-1">ML forecasting confidence</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="col-span-2 bg-card/50 border-border">
          <CardHeader>
            <CardTitle className="text-lg">Crime Trends (6 Months)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {loadingTrends ? (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">Loading...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--popover-foreground))' }}
                  />
                  <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--background))" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 border-border">
          <CardHeader>
            <CardTitle className="text-lg">Crime Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {loadingByType ? (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">Loading...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byType}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="crimeType"
                  >
                    {byType?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--popover-foreground))' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/50 border-border">
          <CardHeader>
            <CardTitle className="text-lg">Crimes per District</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {loadingByDistrict ? (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">Loading...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byDistrict} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis dataKey="district" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--popover-foreground))' }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            {loadingRecent ? (
               <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">Loading...</div>
            ) : (
              <div className="space-y-4">
                {recent?.map((item) => (
                  <div key={item.id} className="flex items-start gap-4 pb-4 border-b border-border/50 last:border-0">
                    <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${item.severity === 'critical' ? 'bg-destructive' : item.severity === 'high' ? 'bg-orange-500' : 'bg-primary'}`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium capitalize">{item.crimeType}</span>
                        <span className="text-xs text-muted-foreground">{new Date(item.occurredAt).toLocaleString()}</span>
                      </div>
                      <div className="text-sm text-muted-foreground mt-0.5">{item.district} - {item.location}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
