import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabaseClient } from "@/db/supabase.client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast, Toaster } from "sonner";

const signupSchema = z
  .object({
    email: z.string().email("Nieprawidłowy adres email"),
    password: z.string().min(6, "Hasło musi mieć minimum 6 znaków"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Hasła nie są zgodne",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

export function SignupForm() {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    try {
      const { data: signUpData, error } = await supabaseClient.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (error) {
        let message = "Wystąpił błąd podczas rejestracji";
        if (error.message.includes("already registered") || error.message.includes("already been registered")) {
          message = "Użytkownik o tym adresie email już istnieje";
        }
        toast.error(message);
        return;
      }

      // With enable_confirmations = false, user should be automatically confirmed
      // If session is returned, user is logged in
      if (signUpData?.session) {
        toast.success("Konto zostało utworzone i zalogowano pomyślnie");
        setTimeout(() => {
          window.location.href = "/";
        }, 300);
      } else if (signUpData?.user) {
        // User created but no session - try to sign in immediately
        const { error: signInError } = await supabaseClient.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });

        if (signInError) {
          toast.error("Konto zostało utworzone, ale logowanie nie powiodło się. Spróbuj zalogować się ręcznie.");
          window.location.href = "/login";
        } else {
          toast.success("Konto zostało utworzone i zalogowano pomyślnie");
          setTimeout(() => {
            window.location.href = "/";
          }, 300);
        }
      } else {
        toast.success("Konto zostało utworzone. Zaloguj się, aby kontynuować.");
        window.location.href = "/login";
      }
    } catch {
      toast.error("Wystąpił błąd podczas rejestracji");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" richColors />
      <div className="w-full max-w-md mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Zarejestruj się</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              {...register("email")}
              disabled={isLoading}
              aria-invalid={errors.email ? "true" : "false"}
            />
            {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <Label htmlFor="password">Hasło</Label>
            <Input
              id="password"
              type="password"
              {...register("password")}
              disabled={isLoading}
              aria-invalid={errors.password ? "true" : "false"}
            />
            {errors.password && <p className="text-sm text-destructive mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <Label htmlFor="confirmPassword">Potwierdź hasło</Label>
            <Input
              id="confirmPassword"
              type="password"
              {...register("confirmPassword")}
              disabled={isLoading}
              aria-invalid={errors.confirmPassword ? "true" : "false"}
            />
            {errors.confirmPassword && (
              <p className="text-sm text-destructive mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Rejestracja..." : "Zarejestruj się"}
          </Button>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Masz już konto? </span>
            <a href="/login" className="text-primary hover:underline">
              Zaloguj się
            </a>
          </div>
        </form>
      </div>
    </>
  );
}
