import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/index.css";
import { Logo } from "@/components/Logo";
import { preview } from "@/content/site";
import { Panel } from "./Panel";
import { previewStore, serverStore } from "./store";

const store = preview ? previewStore() : serverStore();
/** The site is beside the admin page: uxora-admin.example.workers.dev and uxorav1.example.workers.dev. */
const siteAddress = preview ? "./index.html" : `https://${location.host.replace("uxora-admin", "uxorav1")}/`;

createRoot(document.getElementById("admin")!).render(
  <StrictMode>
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
            <a href={siteAddress} className="py-3 font-semibold">
              Ver o site
            </a>
            {!preview && (
              <a href="/cdn-cgi/access/logout" className="py-3 font-semibold">
                Sair
              </a>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-6 pb-16 pt-10">
        <h1 className="text-[42px] leading-none tracking-[-0.045em]">Administração</h1>
        <Panel store={store} />
      </main>
    </div>
  </StrictMode>,
);
