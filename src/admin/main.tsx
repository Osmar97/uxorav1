import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@/index.css";
import { Logo } from "@/components/Logo";
import type { Lang, Texts } from "@/content/texts";
import { cn } from "@/lib/utils";
import { Enquiries } from "./Enquiries";
import { previewStore, type Enquiry } from "./store";
import { TextEditor } from "./TextEditor";

const store = previewStore();
const tabs = { enquiries: "Pedidos", texts: "Textos" };

function Admin() {
  const [tab, setTab] = useState<keyof typeof tabs>("enquiries");
  const [list, setList] = useState<Enquiry[]>([]);
  const [texts, setTexts] = useState<Record<Lang, Texts> | null>(null);

  useEffect(() => {
    store.enquiries().then(setList);
    store.texts().then(setTexts);
  }, []);
  const refresh = async (change: Promise<void>) => {
    await change;
    setList(await store.enquiries());
  };

  return (
    <div className="min-h-screen bg-mist">
      <header className="bg-paper">
        <p className="bg-ink px-6 py-2.5 text-center text-small text-white">
          Pré-visualização com pedidos fictícios. As alterações perdem-se quando sai da página.
        </p>
        <div className="mx-auto flex max-w-[760px] items-center justify-between gap-4 px-6 py-2.5">
          <Logo className="block h-5 w-auto" />
          <a href="./index.html" className="py-3 font-semibold">
            Ver o site
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-6 pb-16 pt-10">
        <h1 className="text-[42px] leading-none tracking-[-0.045em]">Administração</h1>
        <nav aria-label="Áreas" className="mt-6 flex gap-7 border-b border-ink">
          {(Object.keys(tabs) as (keyof typeof tabs)[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-current={tab === key ? "page" : undefined}
              onClick={() => setTab(key)}
              className={cn("-mb-px min-h-12 border-b-4 text-[21px] font-bold", tab === key ? "border-ink" : "border-transparent text-soft")}
            >
              {tabs[key]}
            </button>
          ))}
        </nav>
        {tab === "enquiries" ? (
          <Enquiries
            list={list}
            onAnswered={(id, answered) => refresh(store.setAnswered(id, answered))}
            onRemove={(id) => refresh(store.remove(id))}
          />
        ) : (
          texts && (
            <TextEditor
              texts={texts}
              onSave={async (lang, value) => {
                await store.saveTexts(lang, value);
                setTexts(await store.texts());
              }}
            />
          )
        )}
      </main>
    </div>
  );
}

createRoot(document.getElementById("admin")!).render(
  <StrictMode>
    <Admin />
  </StrictMode>,
);
