"use client";

import type React from "react";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
} from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  FileText,
  Save,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createEvent } from "../actions";

const eventTypes = [
  { value: "taekwondo", label: "Taekwondo" },
  { value: "Simulación de Disparos", label: "Simulación de Disparos" },
  { value: "Defensa Personal", label: "Defensa Personal" },
  { value: "Fitness", label: "Fitness" },
  { value: "Artes Marciales", label: "Artes Marciales" },
  { value: "Otro", label: "Otro" },
];

export default function NewEventPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    event_type: "",
    start_date: "",
    end_date: "",
    max_participants: "",
    price: "",
    is_active: true,
  });

  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [dateError, setDateError] = useState<string>("");

  // Initialize default dates: today at 00:00 for start, 23:59 for end
  useEffect(() => {
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 0, 0);

    setStartDate(startOfDay);
    setEndDate(endOfDay);

    setFormData((prev) => ({
      ...prev,
      start_date: startOfDay.toISOString(),
      end_date: endOfDay.toISOString(),
    }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (dateError) {
      setError("Por favor corrige los errores en las fechas");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuario no autenticado");

      await createEvent({ ...formData, created_by: user.id });

      router.push("/admin/events");
    } catch (error: unknown) {
      setError(
        error instanceof Error ? error.message : "Error al crear el evento"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (
    field: string,
    value: string | boolean | Date | undefined
  ) => {
    if (field === "start_date" && typeof value === "string") {
      // Convert datetime-local string to Date object
      const dateValue = new Date(value);
      setStartDate(dateValue);

      if (endDate && dateValue > endDate) {
        setDateError(
          "La fecha de inicio debe ser anterior a la fecha de fin"
        );
      } else {
        setDateError("");
      }
      setFormData((prev) => ({ ...prev, [field]: dateValue.toISOString() }));
    } else if (field === "end_date" && typeof value === "string") {
      // Convert datetime-local string to Date object
      const dateValue = new Date(value);
      setEndDate(dateValue);

      if (startDate && dateValue < startDate) {
        setDateError(
          "La fecha de fin debe ser posterior a la fecha de inicio"
        );
      } else {
        setDateError("");
      }
      setFormData((prev) => ({ ...prev, [field]: dateValue.toISOString() }));
    } else if (value !== undefined) {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleBackClick = () => {
    setIsLoading(true);
    router.push("/admin/events");
  };

  // Helper function to convert Date to datetime-local format (YYYY-MM-DDTHH:MM)
  const formatDateTimeLocal = (date: Date | undefined): string => {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  // Get minimum date (today) in datetime-local format
  const getMinDateTime = (): string => {
    const today = new Date();
    return formatDateTimeLocal(today).split("T")[0] + "T00:00";
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          className="gap-2 bg-transparent"
          onClick={handleBackClick}
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Crear Nuevo Evento</h1>
          <p className="text-muted-foreground">
            Completa la información del evento
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Información Básica
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title" className="pb-2">Título del Evento *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleFieldChange("title", e.target.value)}
                placeholder="Ej: Torneo de Taekwondo Principiantes"
                required
              />
            </div>

            <div>
              <Label htmlFor="description" className="pb-2">Descripción</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  handleFieldChange("description", e.target.value)
                }
                placeholder="Describe el evento, requisitos, qué incluye..."
                rows={4}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Proporciona detalles que ayuden a los participantes a entender
                el evento
              </p>
            </div>

            <div>
              <Label htmlFor="event_type" className="pb-2">Tipo de Evento *</Label>
              <Select
                value={formData.event_type}
                onValueChange={(value) =>
                  handleFieldChange("event_type", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona el tipo de evento" />
                </SelectTrigger>
                <SelectContent>
                  {eventTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Fecha y Horario
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start_date" className="pb-2">Fecha de Inicio *</Label>
                <input
                  id="start_date"
                  type="datetime-local"
                  value={formatDateTimeLocal(startDate)}
                  onChange={(e) => handleFieldChange("start_date", e.target.value)}
                  required
                  min={getMinDateTime()}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                />
              </div>
              <div>
                <Label htmlFor="end_date" className="pb-2">Fecha de Fin *</Label>
                <input
                  id="end_date"
                  type="datetime-local"
                  value={formatDateTimeLocal(endDate)}
                  onChange={(e) => handleFieldChange("end_date", e.target.value)}
                  required
                  min={getMinDateTime()}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                />
              </div>
            </div>
            {dateError && (
              <p className="text-sm text-destructive mt-2">{dateError}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Configuración
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label
                  htmlFor="max_participants"
                  className="flex items-center gap-2 pb-2"
                >
                  <Users className="h-4 w-4" />
                  Máximo de Participantes
                </Label>
                <Input
                  id="max_participants"
                  type="number"
                  value={formData.max_participants}
                  onChange={(e) =>
                    handleFieldChange("max_participants", e.target.value)
                  }
                  placeholder="Sin límite"
                  min="1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Dejar vacío para participantes ilimitados
                </p>
              </div>
              <div>
                <Label htmlFor="price" className="flex items-center gap-2 pb-2">
                  <DollarSign className="h-4 w-4" />
                  Precio ($) *
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleFieldChange("price", e.target.value)}
                  placeholder="0.00"
                  required
                  min="0"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  handleFieldChange("is_active", checked)
                }
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                Evento activo (visible para usuarios)
              </Label>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
            {error}
          </div>
        )}

        <div className="flex gap-4">
          <Button type="submit" disabled={isLoading} className="gap-2">
            <Save className="h-4 w-4" />
            {isLoading ? "Creando..." : "Crear Evento"}
          </Button>
          <Link href="/admin/events">
            <Button type="button" variant="outline" className="bg-transparent">
              Cancelar
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
