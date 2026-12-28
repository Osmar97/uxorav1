import { useCallback, useEffect, useState } from "react";
import type { Enquiry } from "@/content/enquiry";
import type { Lang, Texts } from "@/content/texts";
import { cn } from "@/lib/utils";
import { Enquiries } from "./Enquiries";
import { NoticePanel } from "./NoticePanel";
import type { Store } from "./store";
import { TextEditor } from "./TextEditor";

const tabs = { enquiries: "Pedidos", texts: "Textos", notices: "Avisos" };

export function Panel({ store }: { store: Store }) {
  const [tab, setTab] = useState<keyof typeof tabs>("enquiries");
  const [list, setList] = useState<Enquiry[] | null>(null);
  const [texts, setTexts] = useState<Record<Lang, Texts> | null>(null);
  const [failed, setFailed] = useState(false);

  /** Runs a change, if there is one, and shows the enquiries as they are now. */
  const refresh = useCallback(
    async (change?: () => Promise<void>) => {
      setFailed(false);
      try {
        await change?.();
        setList(await store.enquiries());
      } catch {
        setFailed(true);
      }
    },
    [store],
  );
  useEffect(() => {
    refresh();
    store.texts().then(setTexts, () => setFailed(true));
    // New enquiries show up when the person comes back to the page.
    const back = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [store, refresh]);

  return (
    <>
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
      <p role="alert" className="mt-6 font-semibold empty:hidden">
        {failed && "Não foi possível falar com o servidor. Verifique a ligação e abra a página outra vez."}
      </p>
      {tab === "enquiries" && list && (
        <Enquiries
          list={list}
          onAnswered={(id, answered) => refresh(() => store.setAnswered(id, answered))}
          onRemove={(id) => refresh(() => store.remove(id))}
        />
      )}
      {/* Only hidden, so that unsaved texts survive a visit to another area. */}
      <div hidden={tab !== "texts"}>
        {texts && (
          <TextEditor
            texts={texts}
            onSave={async (edits) => {
              for (const [lang, changed] of edits) await store.saveTexts(lang, changed);
              const current = await store.texts();
              setTexts(current);
              return current;
            }}
          />
        )}
      </div>
      {tab === "notices" && <NoticePanel store={store} />}
    </>
  );
}
