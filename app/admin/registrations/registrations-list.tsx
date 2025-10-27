"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RegistrationFilters } from "@/lib/registrationsData";
import {
  CheckCircle,
  Clock,
  Filter,
  Loader2,
  Search,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { getRegistrationsPage, updatePaymentStatus } from "./actions";

type Registration = {
  id: string;
  registration_date: string;
  payment_status: string;
  event_id: string;
  user_id: string;
  events?: {
    title: string;
    event_type: string;
    start_date: string;
    price: number;
  };
  profiles?: {
    full_name: string;
    email: string;
  };
};

type Event = {
  id: string;
  title: string;
};

type Props = {
  initialRegistrations: Registration[];
  initialHasMore: boolean;
  events: Event[];
  initialStats: {
    totalCount: number;
    paidCount: number;
    pendingCount: number;
    totalRevenue: number;
  };
};

export default function RegistrationsList({
  initialRegistrations,
  initialHasMore,
  events,
  initialStats,
}: Props) {
  const [registrations, setRegistrations] =
    useState<Registration[]>(initialRegistrations);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [filters, setFilters] = useState<RegistrationFilters>({
    search: "",
    eventId: "all",
    paymentStatus: "all",
  });
  const [appliedFilters, setAppliedFilters] =
    useState<RegistrationFilters>(filters);

  const observerTarget = useRef<HTMLDivElement>(null);

  const stats = {
    totalCount: registrations.length,
    paidCount: registrations.filter((reg) => reg.payment_status === "completed")
      .length,
    pendingCount: registrations.filter(
      (reg) => reg.payment_status === "pending"
    ).length,
    totalRevenue: registrations
      .filter((reg) => reg.payment_status === "completed")
      .reduce((sum, reg) => sum + (reg.events?.price || 0), 0),
  };

  const loadMore = async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    try {
      const nextPage = page + 1;
      const result = await getRegistrationsPage(nextPage, 20, appliedFilters);

      setRegistrations((prev) => [...prev, ...result.data]);
      setPage(nextPage);
      setHasMore(result.hasMore);
    } catch (error) {
      console.error("Error loading more registrations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = async (filtersToApply?: RegistrationFilters) => {
    setIsLoading(true);
    const finalFilters = filtersToApply || filters;
    console.log({ finalFilters });
    try {
      const result = await getRegistrationsPage(1, 20, finalFilters);

      setRegistrations(result.data);
      setPage(1);
      setHasMore(result.hasMore);
      setAppliedFilters(finalFilters);
    } catch (error) {
      console.error("Error applying filters:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePaymentStatus = async (
    registrationId: string,
    status: string
  ) => {
    startTransition(async () => {
      try {
        await updatePaymentStatus(registrationId, status);

        setRegistrations((prev) =>
          prev.map((reg) =>
            reg.id === registrationId
              ? {
                  ...reg,
                  payment_status: status,
                }
              : reg
          )
        );
      } catch (error) {
        console.error("Error updating payment status:", error);
      }
    });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoading, page, appliedFilters]);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleChangeFilter = (
    key: keyof RegistrationFilters,
    value: string
  ) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  const handleSearchChange = (value: string) => {
    value = value.trim();
    const newFilters = { ...filters, search: value };
    setFilters(newFilters);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    console.log({ newFilters });

    searchTimeoutRef.current = setTimeout(() => {
      if (value.length > 2 || value === "") {
        applyFilters(newFilters);
      }
    }, 100);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestión de Inscripciones</h1>
        <p className="text-muted-foreground">
          Administra todas las inscripciones a eventos
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalCount}</p>
                <p className="text-sm text-muted-foreground">
                  Total Inscripciones
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {stats.paidCount}
                </p>
                <p className="text-sm text-muted-foreground">
                  Pagos Completados
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-4 w-4 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">
                  {stats.pendingCount}
                </p>
                <p className="text-sm text-muted-foreground">
                  Pagos Pendientes
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">
                  $
                  {stats.totalRevenue.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  Ingresos Totales
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre o email..."
                  className="pl-10"
                  value={filters.search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>
            </div>
            <Select
              value={filters.eventId}
              onValueChange={(value) => handleChangeFilter("eventId", value)}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por evento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los eventos</SelectItem>
                {events?.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.paymentStatus}
              onValueChange={(value) =>
                handleChangeFilter("paymentStatus", value)
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Estado de pago" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="completed">Pagado</SelectItem>
                <SelectItem value="pending">Pendiente</SelectItem>
                <SelectItem value="failed">Fallido</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Inscripciones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {registrations?.map((registration) => (
              <div
                key={registration.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-medium">
                        {registration.profiles?.full_name || "Sin nombre"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {registration.profiles?.email}
                      </p>
                    </div>
                    <div className="hidden md:block">
                      <p className="font-medium">
                        {registration.events?.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(
                          registration.events?.start_date || ""
                        ).toLocaleDateString("es-ES")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-medium">${registration.events?.price}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(
                        registration.registration_date
                      ).toLocaleDateString("es-ES")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {registration.payment_status === "completed" ? (
                      <Badge variant="default" className="gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Pagado
                      </Badge>
                    ) : registration.payment_status === "pending" ? (
                      <Badge variant="secondary" className="gap-1">
                        <Clock className="h-3 w-3" />
                        Pendiente
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="gap-1">
                        <XCircle className="h-3 w-3" />
                        Fallido
                      </Badge>
                    )}
                  </div>

                  {registration.payment_status === "pending" && (
                    <Button
                      onClick={() =>
                        handleUpdatePaymentStatus(registration.id, "completed")
                      }
                      disabled={isPending}
                      size="sm"
                      variant="outline"
                      className="bg-transparent"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          Procesando...
                        </>
                      ) : (
                        "Marcar Pagado"
                      )}
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {!registrations?.length && !isLoading && (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No hay inscripciones
                </h3>
                <p className="text-muted-foreground">
                  Las inscripciones aparecerán aquí cuando los usuarios se
                  registren
                </p>
              </div>
            )}
            {isLoading && (
              <div className="flex row items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Cargando más inscripciones...</span>
              </div>
            )}{" "}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
