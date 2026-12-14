"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FieldValues, type SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Lock, Mail, ShieldCheck, Store, UserRound } from "lucide-react";
import { useUser } from "@/src/context/user.provider";
import { useUserLogin } from "@/src/hooks/auth";
import {
  AuthShell,
  AuthSuccess,
  Field,
  SubmitButton,
} from "@/src/components/modules/auth/AuthUI";

const DEMO_ACCOUNTS = [
  { label: "Customer", hint: "Shop", email: "alice@dokanxpress.dev", icon: UserRound },
  { label: "Vendor", hint: "Sell", email: "vendor1@dokanxpress.dev", icon: Store },
  { label: "Admin", hint: "Manage", email: "admin@dokanxpress.dev", icon: ShieldCheck },
];
const DEMO_PASSWORD = "password123";

// Only allow same-site paths, so ?redirect= can't send people elsewhere.
const safeRedirect = (value: string | null) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : "/";

const Login = () => {
  const router = useRouter();
  const redirectTo = safeRedirect(useSearchParams().get("redirect"));
  const { setIsUserLoading } = useUser();
  const { mutate: handleLogin, isPending } = useUserLogin();
  const [done, setDone] = useState(false);
  const [demoPending, setDemoPending] = useState<string | null>(null);
  const {
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm();

  const handleSignIn: SubmitHandler<FieldValues> = (data) => {
    handleLogin(data, {
      onSuccess(res) {
        if (res?.success) {
          setIsUserLoading(true);
          setDone(true);
          setTimeout(() => {
            toast.success(res?.message);
            router.push(redirectTo);
          }, 1500);
        } else {
          toast.error(res?.message);
        }
      },
      onError(error) {
        toast.error(error?.message);
      },
      onSettled() {
        setDemoPending(null);
      },
    });
  };

  // One click: fill the demo credentials and sign straight in.
  const signInAsDemo = (label: string, email: string) => {
    if (isPending) return;
    setDemoPending(label);
    reset({ email, password: DEMO_PASSWORD });
    handleSignIn({ email, password: DEMO_PASSWORD });
  };

  return (
    <AuthShell
      title={done ? "You're in" : "Welcome back"}
      subtitle={done ? "Good to see you again." : "Sign in to your DokanXpress account"}
      panelTitle={<>Good to see you <span className="text-orange-500">again.</span></>}
      panelText="Your cart, wishlist and orders are right where you left them."
      featured="Apple AirPods Max Silver"
      footer={
        !done && (
          <>
            New here?{" "}
            <Link href="/register" className="font-semibold text-orange-600 hover:text-orange-700">
              Create an account
            </Link>
          </>
        )
      }
    >
      {done ? (
        <AuthSuccess title="Signed in" text="Taking you there now…" />
      ) : (
        <>
          <div className="rounded-2xl bg-orange-50/60 p-4 ring-1 ring-orange-100">
            <p className="text-xs font-semibold text-gray-800">Just looking? Try a demo</p>
            <p className="mt-0.5 text-xs text-gray-500">One click signs you in. No sign-up needed.</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map(({ label, hint, email, icon: Icon }) => {
                const loading = demoPending === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => signInAsDemo(label, email)}
                    disabled={isPending}
                    aria-label={`Sign in as demo ${label}`}
                    className="group flex flex-col items-center gap-1.5 rounded-xl bg-white px-2 py-3 ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:ring-orange-300 hover:shadow-[0_10px_24px_-14px_rgba(234,88,12,0.6)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-orange-100 text-orange-600 transition group-hover:bg-orange-500 group-hover:text-white">
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </span>
                    <span className="text-xs font-semibold text-gray-900">{label}</span>
                    <span className="text-[11px] leading-none text-gray-400">{hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-gray-400">
            <span className="h-px flex-1 bg-gray-100" />
            or sign in with email
            <span className="h-px flex-1 bg-gray-100" />
          </div>

          <form onSubmit={handleSubmit(handleSignIn)} className="space-y-4" noValidate>
            <Field
              id="email"
              type="email"
              label="Email"
              icon={Mail}
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email?.message as string | undefined}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Enter a valid email address",
                },
              })}
            />
            <Field
              id="password"
              type="password"
              label="Password"
              icon={Lock}
              autoComplete="current-password"
              placeholder="Your password"
              error={errors.password?.message as string | undefined}
              aside={
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-orange-600 hover:text-orange-700"
                >
                  Forgot?
                </Link>
              }
              {...register("password", {
                required: "Password is required",
                minLength: { value: 5, message: "At least 5 characters" },
              })}
            />
            <div className="pt-2">
              <SubmitButton pending={isPending && !demoPending} label="Sign in" pendingLabel="Signing in…" />
            </div>
          </form>

        </>
      )}
    </AuthShell>
  );
};

export default Login;
