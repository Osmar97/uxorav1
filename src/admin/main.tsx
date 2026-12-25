import { createClient, type Session } from "@supabase/supabase-js";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@/index.css";
import { Logo } from "@/components/Logo";
import { database } from "@/content/database";
import { preview } from "@/content/site";
import { Panel } from "./Panel";
import { SignIn } from "./SignIn";
import { databaseStore, previewStore } from "./store";

const client = preview ? null : createClient(database.url, database.key);
const store = client ? databaseStore(client) : previewStore();

function Admin() {
  // Undefined until the browser has been asked for an earlier sign-in.
  const [session, setSession] = useState<Session | null>();
  useEffect(() => client?.auth.onAuthStateChange((_, s) => setSession(s)).data.subscription.unsubscribe, []);

  return (
    <div className="min-h-screen bg-mist">
      <header className="bg-paper">
        {preview && (
          <p className="bg-ink px-6 py-2.5 text-center text-small text-white">
            Pré-visualização com pedidos fictícios. As alterações perdem-se quando sai da página.
          </p>
        )}
        <div className="mx-auto flex max-w-[760px] items-center justify-between gap-4 px-6 py-2.5">
          <Logo className="block h-5 w-auto" />
          <div className="flex gap-6">
            <a href={preview ? "./index.html" : "/"} className="py-3 font-semibold">
              Ver o site
            </a>
            {session && (
              <button type="button" className="py-3 font-semibold underline underline-offset-[5px]" onClick={() => client?.auth.signOut({ scope: "local" })}>
                Sair
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-6 pb-16 pt-10">
        <h1 className="text-[42px] leading-none tracking-[-0.045em]">Administração</h1>
        {(!client || session) && <Panel store={store} />}
        {client && session === null && <SignIn client={client} />}
      </main>
    </div>
  );
}

createRoot(document.getElementById("admin")!).render(
  <StrictMode>
    <Admin />
  </StrictMode>,
);
