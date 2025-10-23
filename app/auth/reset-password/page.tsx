"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";

import { Dumbbell } from "@/components/icons";
import { Loader } from "@/components/loader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidSession, setIsValidSession] = useState<boolean | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const checkSession = async () => {
      const supabase = createClient();

      try {
        // Check if we have valid session parameters from the reset link
        const accessToken = searchParams.get("access_token");
        const refreshToken = searchParams.get("refresh_token");

        if (accessToken && refreshToken) {
          // Set the session with the tokens from the URL
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            console.error("Session error:", error);
            setIsValidSession(false);
            return;
          }

          if (data.session) {
            setIsValidSession(true);
          } else {
            setIsValidSession(false);
          }
        } else {
          // Check if user is already logged in
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            setIsValidSession(true);
          } else {
            setIsValidSession(false);
          }
        }
      } catch (error) {
        console.error("Error checking session:", error);
        setIsValidSession(false);
      }
    };

    checkSession();
  }, [searchParams]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    // Validation
    if (newPassword.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      setIsLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      setIsLoading(false);
      return;
    }

    const isSecure =
      newPassword.length >= 8 &&
      /[A-Za-z]/.test(newPassword) &&
      /\d/.test(newPassword) &&
      /[^A-Za-z0-9]/.test(newPassword);

    if (!isSecure) {
      setError(
        "La contraseña debe tener al menos 8 caracteres, incluir letras, números y un signo especial."
      );
      setIsLoading(false);
      return;
    }

    try {
      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        throw updateError;
      }

      setSuccessMessage("Contraseña actualizada exitosamente.");

      // Clear form
      setNewPassword("");
      setConfirmPassword("");

      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al actualizar la contraseña"
      );
      setIsLoading(false);
    }
  };

  const handleSetNewPassword = (value: string) => {
    setNewPassword(value);

    if (error) {
      setError(null);
      return;
    }
  };

  const handleConfirmPassword = (value: string) => {
    setConfirmPassword(value);

    if (error) {
      setError(null);
      return;
    }
  };

  // Loading state
  if (isValidSession === null) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <Loader />
      </div>
    );
  }

  // Invalid session state
  if (isValidSession === false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="flex flex-col gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Dumbbell className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold text-primary">Power Gym</h1>
              </div>
              <p className="text-muted-foreground">
                Sistema de Gestión de Eventos
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-2xl text-center">
                  Enlace Inválido
                </CardTitle>
                <CardDescription className="text-center">
                  El enlace de restablecimiento de contraseña ha expirado o no
                  es válido
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-4">
                    Por favor, solicita un nuevo enlace de restablecimiento de
                    contraseña
                  </p>
                  <Link href="/auth/login">
                    <Button className="w-full">
                      Volver al Inicio de Sesión
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Dumbbell className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-primary">Power Gym</h1>
            </div>
            <p className="text-muted-foreground">
              Sistema de Gestión de Eventos
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Restablecer Contraseña</CardTitle>
              <CardDescription>
                Ingresa tu nueva contraseña para completar el restablecimiento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleResetPassword}>
                <div className="flex flex-col gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="newPassword">Nueva Contraseña</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Ingresa tu nueva contraseña"
                      required
                      value={newPassword}
                      onChange={(e) => handleSetNewPassword(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword">
                      Confirmar Nueva Contraseña
                    </Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirma tu nueva contraseña"
                      required
                      value={confirmPassword}
                      onChange={(e) => handleConfirmPassword(e.target.value)}
                    />
                  </div>
                  {error && <p className="text-sm text-destructive">{error}</p>}
                  {successMessage && (
                    <p className="text-sm text-emerald-600">{successMessage}</p>
                  )}
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading
                      ? "Actualizando contraseña..."
                      : "Actualizar Contraseña"}
                  </Button>
                </div>
                <div className="mt-4 text-center text-sm">
                  <Link
                    href="/auth/login"
                    className="underline underline-offset-4 text-primary hover:text-primary/80"
                  >
                    Volver al Inicio de Sesión
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
