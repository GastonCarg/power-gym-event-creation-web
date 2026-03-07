import { getAllEventTypesAdmin } from "./actions";
import { EventTypesList } from "./event-type-list";
import { Button } from "@/components/ui";
import { Plus } from "lucide-react";
import Link from "next/link";

export default async function EventTypesPage() {
  const eventTypes = await getAllEventTypesAdmin();

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tipos de Eventos</h1>
          <p className="text-muted-foreground">
            Administra los tipos de eventos disponibles
          </p>
        </div>
        <Link href="/admin/event-types/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Nuevo Tipo
          </Button>
        </Link>
      </div>

      <EventTypesList initialEventTypes={eventTypes} />
    </div>
  );
}
