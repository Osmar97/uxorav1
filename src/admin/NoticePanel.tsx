import { useCallback, useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { NoticeResult, Notices } from "@/content/notice";
import type { Store } from "./store";

const names = { email: "Email", telegram: "Telegram" };
const states: Record<Notices["telegram"], string> = {
  on: "Ligado.",
  off: "Por configurar no Cloudflare.",
  start: "Falta carregar em Iniciar no seu bot.",
  "wrong token": "O Telegram não respondeu. Confirme o TELEGRAM_TOKEN no Cloudflare.",
};
const result = (answer: string) => (answer === "sent" ? "enviado" : answer === "off" ? "desligado" : `falhou (${answer})`);

/** Shows if the team is told about new enquiries, and sends a test. */
export function NoticePanel({ store }: { store: Store }) {
  const [notices, setNotices] = useState<Notices | null>(null);
  const [test, setTest] = useState<NoticeResult | "sending" | null>(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(() => {
    store.notices().then(
      (value) => {
        setNotices(value);
        setFailed(false);
      },
      () => setFailed(true),
    );
  }, [store]);
  useEffect(() => {
    refresh();
    // The person comes back from Telegram after pressing Start.
    const back = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [refresh]);

  async function sendTest() {
    setTest("sending");
    try {
      setTest(await store.testNotices());
      setFailed(false);
    } catch {
      setTest(null);
      setFailed(true);
    }
  }

  return (
    <section className="mt-9">
      <h2 className="!text-[28px] !leading-tight !tracking-[-0.03em]">Aviso de novos pedidos</h2>
      <p className="mt-2 max-w-[34em] text-soft">O aviso só diz que chegou um pedido. Os dados da pessoa ficam nesta página.</p>
      {notices && (
        <>
          <ul className="mt-5 rounded-card bg-white px-5">
            {(["email", "telegram"] as const).map((key) => (
              <li key={key} className="border-b border-line py-4 last:border-0">
                <p className="font-bold">{names[key]}</p>
                <p className="text-soft">{states[notices[key]]}</p>
                {key === "telegram" && notices.link && (
                  <a href={notices.link} target="_blank" rel="noreferrer" className="inline-block py-2.5 font-semibold">
                    Abrir o bot no Telegram
                  </a>
                )}
              </li>
            ))}
          </ul>
          <button type="button" className={`${buttonVariants()} mt-5`} disabled={test === "sending"} onClick={sendTest}>
            Enviar aviso de teste
          </button>
        </>
      )}
      <p role="status" className="mt-4 font-semibold empty:hidden">
        {test === "sending"
          ? "A enviar"
          : test && (["email", "telegram"] as const).map((key) => `${names[key]}: ${result(test[key])}.`).join(" ")}
      </p>
      <p role="alert" className="mt-4 font-semibold empty:hidden">
        {failed && "Não foi possível falar com o servidor. Tente novamente."}
      </p>
    </section>
  );
}
