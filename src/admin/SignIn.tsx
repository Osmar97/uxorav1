import type { SupabaseClient } from "@supabase/supabase-js";
import { useState, type FormEvent } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const field = "mt-1.5 block w-full rounded-control border-[1.5px] border-soft bg-white px-4 py-3 text-[17px] font-normal";

export function SignIn({ client }: { client: SupabaseClient }) {
  const [state, setState] = useState<"" | "busy" | "wrong" | "failed">("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState("busy");
    const { error } = await client.auth.signInWithPassword({ email: String(data.get("email")), password: String(data.get("password")) });
    if (error) setState(error.code === "invalid_credentials" ? "wrong" : "failed");
  }

  return (
    <form onSubmit={submit} className="mt-7 grid max-w-[420px] gap-5">
      <label className="font-semibold">
        Email
        <input name="email" type="email" autoComplete="username" required className={field} />
      </label>
      <label className="font-semibold">
        Palavra-passe
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      <p role="alert" className="font-semibold empty:hidden">
        {state === "wrong" && "O email ou a palavra-passe não estão certos."}
        {state === "failed" && "Não foi possível entrar. Tente novamente dentro de momentos."}
      </p>
      <button type="submit" disabled={state === "busy"} className={cn(buttonVariants(), "justify-self-start")}>
        {state === "busy" ? "A entrar" : "Entrar"}
      </button>
    </form>
  );
}
