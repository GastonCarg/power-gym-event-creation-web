"use client";

import { Loader } from "@/components/loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, Edit, Eye, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { Suspense, lazy, useState, useTransition } from "react";

const DeleteEventDialog = lazy(() =>
  import("./delete-event-dialog").then((mod) => ({
    default: mod.DeleteEventDialog,
  }))
);

type Event = {
  id: string;
  title: string;
  description: string;
  price: number;
  is_active: boolean;
  event_type: string;
  start_date: string;
  end_date: string;
  max_participants?: number;
  registration_count: number;
};

type EventCardProps = {
  event: Event;
  onDelete: (eventId: string) => void;
};

export function EventCard({ event, onDelete }: EventCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const registrationCount = event.registration_count || 0;

  const handleDelete = () => {
    setIsDeleting(true);
    startTransition(async () => {
      await onDelete(event.id);
      setIsDeleting(false);
      setShowDeleteDialog(false);
    });
  };

  const handleViewDetails = () => {
    setIsNavigating(true);
    router.push(`/admin/events/${event.id}`);
  };

  const handleEdit = () => {
    setIsNavigating(true);
    router.push(`/admin/events/${event.id}`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <CardTitle className="text-xl">{event.title}</CardTitle>
            <div className="flex gap-2">
              <Badge variant={event.is_active ? "default" : "secondary"}>
                {event.is_active ? "Activo" : "Inactivo"}
              </Badge>
              <Badge variant="outline">
                {event.event_type.replace("_", " ").toUpperCase()}
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">${event.price}</p>
            <p className="text-sm text-muted-foreground">
              {registrationCount}/{event.max_participants || "∞"} inscritos
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4 line-clamp-2">
          {event.description}
        </p>

        <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {new Date(event.start_date).toLocaleDateString("es-ES", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {new Date(event.start_date).toLocaleTimeString("es-ES", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "UTC",
            })}
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {registrationCount} inscripciones
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 bg-transparent"
            onClick={handleViewDetails}
          >
            <Eye className="h-4 w-4" />
            Ver Detalles
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 bg-transparent"
            onClick={handleEdit}
          >
            <Edit className="h-4 w-4" />
            Editar
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="gap-2"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="h-4 w-4" />
            Eliminar
          </Button>
        </div>
      </CardContent>
      {showDeleteDialog && (
        <Suspense fallback={null}>
          <DeleteEventDialog
            open={showDeleteDialog}
            onOpenChange={setShowDeleteDialog}
            eventTitle={event.title}
            onConfirm={handleDelete}
            isPending={isPending}
          />
        </Suspense>
      )}
      {(isNavigating || isDeleting) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
          <Loader />
        </div>
      )}
    </Card>
  );
}
