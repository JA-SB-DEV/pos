"use client"

import { cn } from "@/lib/utils"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Loader2, MapPin } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface AttendanceRecordsTableProps {
  records: any[]
  loading: boolean
}

export function AttendanceRecordsTable({ records, loading }: AttendanceRecordsTableProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (records.length === 0) {
    return (
      <div className="text-center p-8 border rounded-lg bg-slate-50">
        <p className="text-muted-foreground">No se encontraron registros para los filtros seleccionados.</p>
      </div>
    )
  }

  const openInGoogleMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank")
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Empleado</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Entrada</TableHead>
            <TableHead>Salida</TableHead>
            <TableHead>Horas</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Ubicaciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id}>
              <TableCell className="font-medium">
                {record.employees?.first_name} {record.employees?.last_name}
                <div className="text-xs text-muted-foreground">{record.employees?.employee_code}</div>
              </TableCell>
              <TableCell>{format(new Date(record.date), "dd MMM yyyy", { locale: es })}</TableCell>
              <TableCell>{record.check_in ? format(new Date(record.check_in), "hh:mm a") : "--:--"}</TableCell>
              <TableCell>{record.check_out ? format(new Date(record.check_out), "hh:mm a") : "--:--"}</TableCell>
              <TableCell>{record.worked_hours ? `${record.worked_hours}h` : "-"}</TableCell>
              <TableCell>
                <StatusBadge status={record.status} />
              </TableCell>
              <TableCell className="text-right">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8">
                      <MapPin className="h-4 w-4 mr-1" />
                      Ver
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Historial de Ubicaciones</DialogTitle>
                      <DialogDescription>
                        {record.employees?.first_name} {record.employees?.last_name} -{" "}
                        {format(new Date(record.date), "dd MMM yyyy", { locale: es })}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3">
                      {record.check_in_latitude && record.check_in_longitude && (
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium text-sm">Entrada</p>
                            <p className="text-xs text-muted-foreground">
                              {record.check_in ? format(new Date(record.check_in), "hh:mm a") : "--:--"}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Lat: {record.check_in_latitude.toFixed(6)}
                              <br />
                              Lng: {record.check_in_longitude.toFixed(6)}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => openInGoogleMaps(record.check_in_latitude, record.check_in_longitude)}
                          >
                            <MapPin className="h-4 w-4 mr-1" />
                            Abrir Mapa
                          </Button>
                        </div>
                      )}

                      {record.check_out_latitude && record.check_out_longitude && (
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium text-sm">Salida</p>
                            <p className="text-xs text-muted-foreground">
                              {record.check_out ? format(new Date(record.check_out), "hh:mm a") : "--:--"}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Lat: {record.check_out_latitude.toFixed(6)}
                              <br />
                              Lng: {record.check_out_longitude.toFixed(6)}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => openInGoogleMaps(record.check_out_latitude, record.check_out_longitude)}
                          >
                            <MapPin className="h-4 w-4 mr-1" />
                            Abrir Mapa
                          </Button>
                        </div>
                      )}

                      {!record.check_in_latitude && !record.check_out_latitude && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          No hay ubicaciones registradas para este día.
                        </p>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    present: "bg-green-100 text-green-800 hover:bg-green-200",
    late: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
    absent: "bg-red-100 text-red-800 hover:bg-red-200",
    excused: "bg-blue-100 text-blue-800 hover:bg-blue-200",
    holiday: "bg-purple-100 text-purple-800 hover:bg-purple-200",
  }

  const labels: Record<string, string> = {
    present: "A tiempo",
    late: "Tarde",
    absent: "Ausente",
    excused: "Excusado",
    holiday: "Festivo",
  }

  return (
    <Badge variant="outline" className={cn("capitalize border-0", styles[status] || "bg-slate-100 text-slate-800")}>
      {labels[status] || status}
    </Badge>
  )
}
