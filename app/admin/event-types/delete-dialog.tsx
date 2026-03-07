"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui";
import { deleteEventType } from "./actions";
import { useTransition } from "react";
import { toast } from "sonner";

export function DeleteDialog({
  open,
  onOpenChange,
  eventTypeId,
  eventTypeName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventTypeId: string;
  eventTypeName: string;
}) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deleteEventType(eventTypeId);
        toast.success(`Tipo "${eventTypeName}" desactivado`);
        onOpenChange(false);
      } catch (error) {
        toast.error("Error al desactivar el tipo");
      }
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Desactivar tipo de evento?</AlertDialogTitle>
          <AlertDialogDescription>
            El tipo "{eventTypeName}" será desactivado y no estará disponible
            para nuevos eventos. Los eventos existentes no se verán afectados.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={isPending}>
            {isPending ? "Desactivando..." : "Desactivar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
