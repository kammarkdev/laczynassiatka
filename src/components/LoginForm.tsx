import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabaseClient } from "@/db/supabase.client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast, Toaster } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
  password: z.string().min(6, "Hasło musi mieć minimum 6 znaków"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  returnUrl?: string;
}

export function LoginForm({ returnUrl }: LoginFormProps) {
  console.log('[LoginForm] Component mounted/rendered');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  console.log('[LoginForm] Form errors:', errors);

  const onSubmit = async (data: LoginFormData) => {
    console.log('[LoginForm] onSubmit called with data:', data);
    setIsLoading(true);
    try {
      console.log('[LoginForm] Attempting login...');
      const { data: authData, error } = await supabaseClient.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        console.error('[LoginForm] Login error:', error);
        let message = "Wystąpił błąd podczas logowania";
        if (error.message.includes("Invalid login credentials")) {
          message = "Nieprawidłowy email lub hasło";
        } else if (error.message.includes("Email not confirmed")) {
          message = "Potwierdź adres email";
        }
        toast.error(message);
        return;
      }

      console.log('[LoginForm] Login success, user:', authData.user?.email);
      console.log('[LoginForm] Session exists:', !!authData.session);
      toast.success("Zalogowano pomyślnie");
      // Natychmiastowe przekierowanie - sesja już zapisana w localStorage przez Supabase
      window.location.href = returnUrl || "/";
    } catch (error) {
      console.error('[LoginForm] Unexpected error:', error);
      toast.error("Wystąpił błąd podczas logowania");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Toaster />
      <div className="w-full max-w-md mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Zaloguj się</h1>
        <form 
          onSubmit={(e) => {
            console.log('[LoginForm] Form submit event', e);
            handleSubmit(onSubmit)(e);
          }} 
          className="space-y-4"
        >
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
          {errors.password && (
            <p className="text-sm text-destructive mt-1">{errors.password.message}</p>
          )}
        </div>

        <Button 
          type="submit" 
          className="w-full" 
          disabled={isLoading}
          onClick={() => console.log('[LoginForm] Button clicked')}
        >
          {isLoading ? "Logowanie..." : "Zaloguj się"}
        </Button>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">Nie masz konta? </span>
          <a href={`/signup${returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ""}`} className="text-primary hover:underline">
            Zarejestruj się
          </a>
        </div>
        </form>
      </div>
    </>
  );
}

