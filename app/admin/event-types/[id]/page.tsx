"use client";

import { GoBack } from "@/components";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Switch,
  Textarea,
} from "@/components/ui";
import { Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getEventTypeById, updateEventType } from "../actions";

export default function EditEventTypePage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "",
    color: "#000000",
    is_active: true,
  });

  useEffect(() => {
    async function loadEventType() {
      try {
        const eventType = await getEventTypeById(params.id);
        setFormData({
          name: eventType.name,
          description: eventType.description || "",
          icon: eventType.icon || "",
          color: eventType.color || "#000000",
          is_active: eventType.is_active,
        });
      } catch (error) {
        toast.error("Error al cargar tipo de evento");
        router.push("/admin/event-types");
      } finally {
        setLoading(false);
      }
    }

    loadEventType();
  }, [params.id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await updateEventType(params.id, formData);
      toast.success("Tipo de evento actualizado");
      router.push("/admin/event-types");
    } catch (error) {
      toast.error("Error al actualizar tipo de evento");
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <GoBack>
        <GoBack.Button href="/admin/event-types" text="Volver" />
        <GoBack.Title title="Editar Tipo de Evento" />
      </GoBack>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Información del Tipo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name" className="pb-2">Nombre *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>

            <div>
              <Label htmlFor="description" className="pb-2">Descripción</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="icon" className="pb-2">
                  Icono
                  <a
                    href="https://lucide.dev/icons/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    (Lucide)
                  </a>
                </Label>
                <Input
                  id="icon"
                  value={formData.icon}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, icon: e.target.value }))
                  }
                  placeholder="ej: Dumbbell"
                />
              </div>

              <div>
                <Label htmlFor="color" className="pb-2">Color</Label>
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, color: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, is_active: checked }))
                }
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                Tipo activo (visible para crear eventos)
              </Label>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4 mt-6">
          <Button type="submit" disabled={isLoading} className="gap-2">
            <Save className="h-4 w-4" />
            {isLoading ? "Guardando..." : "Guardar Cambios"}
          </Button>
          <Link href="/admin/event-types">
            <Button type="button" variant="outline" className="bg-transparent">
              Cancelar
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
