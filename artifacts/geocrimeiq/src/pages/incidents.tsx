import React, { useState } from "react";
import { 
  useListIncidents, 
  useCreateIncident, 
  useUpdateIncident, 
  useDeleteIncident,
  getListIncidentsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, MapPin, Calendar, Activity, Trash2, Edit2, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function IncidentsPage() {
  const [district, setDistrict] = useState<string | undefined>(undefined);
  const [severity, setSeverity] = useState<string | undefined>(undefined);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: incidents, isLoading } = useListIncidents(
    { district: district === 'all' ? undefined : district, severity: severity === 'all' ? undefined : severity }, 
    { query: { enabled: true } }
  );

  const createIncident = useCreateIncident({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIncidentsQueryKey() });
        setIsOpen(false);
        toast({ title: "Incident reported", description: "The intelligence feed has been updated." });
      }
    }
  });

  const deleteIncident = useDeleteIncident({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIncidentsQueryKey() });
        toast({ title: "Incident deleted", description: "Record removed from the feed." });
      }
    }
  });

  const [formData, setFormData] = useState({
    crimeType: "robbery",
    description: "",
    district: "Harare Central",
    latitude: -17.8252,
    longitude: 31.0335,
    severity: "high",
    occurredAt: new Date().toISOString().split('T')[0] + "T00:00:00Z"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createIncident.mutate({ data: formData as any });
  };

  const getSeverityColor = (sev: string) => {
    switch(sev) {
      case 'critical': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-chart-3 text-white';
      default: return 'bg-chart-2 text-white';
    }
  };

  const getStatusColor = (stat: string) => {
    switch(stat) {
      case 'reported': return 'bg-muted text-muted-foreground border-border border';
      case 'investigating': return 'bg-chart-1/20 text-chart-1 border border-chart-1/30';
      case 'resolved': return 'bg-green-500/20 text-green-500 border border-green-500/30';
      case 'closed': return 'bg-muted/50 text-muted-foreground';
      default: return '';
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 bg-background overflow-hidden">
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-2">Incident Manager</h1>
          <p className="text-muted-foreground text-sm">Real-time database of reported criminal activities</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" /> Report Incident
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Report New Incident</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Type</label>
                  <Select value={formData.crimeType} onValueChange={v => setFormData({...formData, crimeType: v})}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="robbery">Robbery</SelectItem>
                      <SelectItem value="theft">Theft</SelectItem>
                      <SelectItem value="burglary">Burglary</SelectItem>
                      <SelectItem value="assault">Assault</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Severity</label>
                  <Select value={formData.severity} onValueChange={v => setFormData({...formData, severity: v})}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">District</label>
                <Input value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Latitude</label>
                  <Input type="number" step="any" value={formData.latitude} onChange={e => setFormData({...formData, latitude: Number(e.target.value)})} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Longitude</label>
                  <Input type="number" step="any" value={formData.longitude} onChange={e => setFormData({...formData, longitude: Number(e.target.value)})} required />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={createIncident.isPending}>
                {createIncident.isPending ? "Submitting..." : "Log Incident"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 mb-4 shrink-0">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search descriptions..." className="pl-9 bg-card border-border" />
        </div>
        <Select value={district || "all"} onValueChange={v => setDistrict(v)}>
          <SelectTrigger className="w-[180px] bg-card border-border">
            <SelectValue placeholder="All Districts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Districts</SelectItem>
            <SelectItem value="Harare Central">Harare Central</SelectItem>
            <SelectItem value="Mbare">Mbare</SelectItem>
            <SelectItem value="Highfield">Highfield</SelectItem>
          </SelectContent>
        </Select>
        <Select value={severity || "all"} onValueChange={v => setSeverity(v)}>
          <SelectTrigger className="w-[180px] bg-card border-border">
            <SelectValue placeholder="All Severities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="flex-1 flex flex-col min-h-0 bg-card/50 border-border">
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/30 sticky top-0 backdrop-blur-sm z-10">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">Fetching records...</TableCell>
                </TableRow>
              ) : incidents?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">No incidents found matching criteria.</TableCell>
                </TableRow>
              ) : (
                incidents?.map((incident) => (
                  <TableRow key={incident.id} className="border-border hover:bg-muted/10 transition-colors">
                    <TableCell className="font-mono text-xs text-muted-foreground">#{incident.id}</TableCell>
                    <TableCell className="font-medium capitalize">{incident.crimeType}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">{incident.district}</span>
                        <span className="text-xs text-muted-foreground flex items-center mt-0.5"><MapPin className="w-3 h-3 mr-1"/> {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`${getSeverityColor(incident.severity)} capitalize hover:opacity-90`}>
                        {incident.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${getStatusColor(incident.status)} capitalize`}>
                        {incident.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {new Date(incident.occurredAt).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => deleteIncident.mutate({ id: incident.id })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
