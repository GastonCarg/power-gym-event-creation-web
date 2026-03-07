"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
} from "@/components/ui";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { DeleteDialog } from "./delete-dialog";
import { useState } from "react";
import type { EventType } from "./actions";
import * as LucideIcons from "lucide-react";

export function EventTypeCard({ eventType }: { eventType: EventType }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const IconComponent = eventType.icon
    ? (LucideIcons as any)[eventType.icon]
    : LucideIcons.Circle;

  return (
    <>
      <Card className={!eventType.is_active ? "opacity-50" : ""}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {IconComponent && (
              <IconComponent
                className="h-5 w-5"
                style={{ color: eventType.color || undefined }}
              />
            )}
            {eventType.name}
            {!eventType.is_active && (
              <Badge variant="secondary">Inactivo</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {eventType.description || "Sin descripción"}
          </p>

          <div className="flex gap-2">
            <Link href={`/admin/event-types/${eventType.id}`} className="flex-1">
              <Button variant="outline" size="sm" className="w-full gap-2">
                <Pencil className="h-4 w-4" />
                Editar
              </Button>
            </Link>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <DeleteDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        eventTypeId={eventType.id}
        eventTypeName={eventType.name}
      />
    </>
  );
}
