"use client";

import type React from "react";

import { createClient } from "@/lib/supabase/client";
import { getUserRole } from "@/lib/userData";
import { Dumbbell, LoaderPinwheel } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);
    setResetMessage(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      const role: string = await getUserRole(supabase, data.user.id);

      const isAdmin = role === "admin";
      router.push(isAdmin ? "/admin/dashboard" : "/user/dashboard");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Ocurrió un error");
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const supabase = createClient();
    setError(null);
    setResetMessage(null);

    if (!email) {
      setError("Ingresa tu email para restablecer la contraseña.");
      return;
    }

    try {
      setIsResetting(true);

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) {
        if (error.message.includes("Invalid email")) {
          setError("El formato del email no es válido.");
        } else {
          setError("No se pudo enviar el email. Inténtalo de nuevo.");
        }
        return;
      }

      setResetMessage(
        "Si el email existe en nuestro sistema, te enviamos un enlace para restablecer la contraseña."
      );

      setTimeout(() => {
        router.push("/auth/change-password");
      }, 2000);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "No se pudo enviar el email"
      );
    } finally {
      setIsResetting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoaderPinwheel className="h-8 w-8 text-blue-600 mx-auto animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Dumbbell className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-blue-600">Power Gym</h1>
            </div>
            <p className="text-gray-600">Sistema de Gestión de Eventos</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg border border-gray-200">
            <div className="p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Iniciar Sesión
                </h2>
                <p className="text-gray-600 mt-2">
                  Ingresa tu email y contraseña para acceder
                </p>
              </div>

              <form onSubmit={handleLogin}>
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      placeholder="ejemplo@email.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Contraseña
                    </label>
                    <input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  {resetMessage && (
                    <p className="text-sm text-emerald-600">{resetMessage}</p>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isLoading ? "Iniciando..." : "Iniciar Sesión"}
                  </button>
                </div>
                <div className="mt-2 text-center text-xs">
                  ¿Olvidaste tu contraseña?{" "}
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    className="text-blue-600 hover:text-blue-500 underline underline-offset-4 disabled:opacity-70"
                    disabled={isResetting}
                  >
                    {isResetting ? "Enviando..." : "Restablecer"}
                  </button>
                </div>
                <div className="mt-4 text-center text-sm">
                  <span className="text-gray-600">¿No tienes cuenta? </span>
                  <Link
                    href="/auth/register"
                    className="text-blue-600 hover:text-blue-500 underline underline-offset-4"
                  >
                    Regístrate
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
