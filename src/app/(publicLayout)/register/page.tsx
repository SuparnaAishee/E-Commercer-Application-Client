"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FieldValues, type SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Camera, Lock, Mail, ShoppingBag, Store, UserRound } from "lucide-react";
import { useUser } from "@/src/context/user.provider";
import { useUserRegister } from "@/src/hooks/auth";
import {
  AuthShell,
  AuthSuccess,
  Field,
  SubmitButton,
} from "@/src/components/modules/auth/AuthUI";

const ROLES = [
  { value: "USER", label: "Shop", icon: ShoppingBag },
  { value: "VENDOR", label: "Sell", icon: Store },
] as const;

const Register = () => {
  const router = useRouter();
  const { setIsUserLoading } = useUser();
  const { mutate: handleRegisterUser, isPending } = useUserRegister();
  const [image, setImage] = useState<File | null>(null);
  const [done, setDone] = useState(false);
  const {
    handleSubmit,
    register,
    watch,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: { role: "USER" } as FieldValues });

  const role = watch("role");
  const password = watch("password");

  // Preview URL for the chosen photo, released when it changes.
  const preview = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const handleRegister: SubmitHandler<FieldValues> = (data) => {
    const formData = new FormData();
    formData.append(
      "data",
      JSON.stringify({
        password: data.password,
        user: { name: data.name, role: data.role, email: data.email },
      }),
    );
    if (image) formData.append("file", image);

    handleRegisterUser(formData, {
      onSuccess(res) {
        if (res?.success) {
          setDone(true);
          setTimeout(() => {
            toast.success(res?.message);
            router.push("/login");
          }, 1500);
        } else {
          toast.error(res?.message);
        }
      },
      onError(error) {
        toast.error(error?.message);
      },
    });
    setIsUserLoading(true);
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImage(file);
  };

  return (
    <AuthShell
      title={done ? "Account created" : "Create your account"}
      subtitle={done ? "Welcome to DokanXpress." : "Join DokanXpress in under a minute"}
      panelTitle={<>Shop smarter, <span className="text-orange-500">every day.</span></>}
      panelText="Hundreds of products from hand-picked shops. Create a free account to start shopping or selling."
      featured="Nike Air Jordan 1 Red And Black"
      footer={
        !done && (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-orange-600 hover:text-orange-700">
              Sign in
            </Link>
          </>
        )
      }
    >
      {done ? (
        <AuthSuccess title="You're all set" text="Taking you to sign in…" />
      ) : (
        <form onSubmit={handleSubmit(handleRegister)} className="space-y-4" noValidate>
          {/* I want to: shop / sell */}
          <div>
            <p className="mb-1.5 text-xs font-medium text-gray-700">I want to</p>
            <div role="radiogroup" className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
              {ROLES.map(({ value, label, icon: Icon }) => {
                const active = role === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setValue("role", value)}
                    className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition ${
                      active
                        ? "bg-white text-orange-600 shadow-sm ring-1 ring-gray-200"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                );
              })}
            </div>
            <input type="hidden" {...register("role")} />
          </div>

          {/* Optional photo */}
          <label
            htmlFor="upload"
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-200 p-2 transition hover:border-orange-300 hover:bg-orange-50/50"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-gray-100 text-gray-400">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Profile preview" className="h-full w-full object-cover" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
            </span>
            <span className="min-w-0 text-sm">
              <span className="block font-medium text-gray-800">
                {image ? "Change photo" : "Add a profile photo"}
              </span>
              <span className="block truncate text-xs text-gray-400">
                {image ? image.name : "Optional"}
              </span>
            </span>
            <input
              id="upload"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="sr-only"
            />
          </label>

          <Field
            id="name"
            label="Full name"
            icon={UserRound}
            autoComplete="name"
            placeholder="Jane Doe"
            error={errors.name?.message as string | undefined}
            {...register("name", {
              required: "Full name is required",
              minLength: { value: 3, message: "At least 3 characters" },
            })}
          />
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
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="password"
              type="password"
              label="Password"
              icon={Lock}
              autoComplete="new-password"
              placeholder="••••••"
              error={errors.password?.message as string | undefined}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 6, message: "At least 6 characters" },
              })}
            />
            <Field
              id="confirmPassword"
              type="password"
              label="Confirm"
              icon={Lock}
              autoComplete="new-password"
              placeholder="••••••"
              error={errors.confirmPassword?.message as string | undefined}
              {...register("confirmPassword", {
                required: "Please confirm",
                validate: (v) => v === password || "Doesn't match",
              })}
            />
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-gray-500">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 accent-orange-500"
                {...register("terms", { required: "Please accept the terms to continue" })}
              />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="font-medium text-gray-700 underline hover:text-orange-600">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-medium text-gray-700 underline hover:text-orange-600">
                  Privacy Policy
                </Link>
              </span>
            </label>
            {errors.terms && (
              <p className="mt-1.5 text-xs text-red-600">{errors.terms.message as string}</p>
            )}
          </div>

          <div className="pt-2">
            <SubmitButton pending={isPending} label="Create account" pendingLabel="Creating account…" />
          </div>
        </form>
      )}
    </AuthShell>
  );
};

export default Register;
