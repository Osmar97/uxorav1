import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { changesBetween, leaves, withChanges, withText, type Edits, type Path } from "@/content/changes";
import { preview } from "@/content/site";
import type { Lang, Texts } from "@/content/texts";
import { cn } from "@/lib/utils";

const sections: Record<keyof Texts, string> = {
  search: "Google e partilha",
  opening: "Abertura",
  example: "Demonstração no telemóvel",
  about: "Sobre a UXORA",
  services: "Serviços",
  how: "Como trabalhamos",
  who: "Setores",
  work: "Projetos",
  why: "Porquê a UXORA",
  team: "Equipa",
  faq: "Perguntas frequentes",
  contact: "Contacto e formulário",
  tagline: "Frase do rodapé",
};
const labels: Record<string, string> = {
  title: "Título",
  text: "Texto",
  description: "Descrição",
  share: "Texto da pré-visualização de uma ligação",
  skip: "Ligação para saltar a demonstração",
  button: "Botão",
  link: "Ligação",
  steps: "Passo",
  items: "Bloco",
  list: "Lista",
  when: "Indicado se",
  integrations: "Integrações",
  care: "Manutenção",
  shop: "Nome da loja",
  sent: "Depois de enviar",
  foot: "Linha final",
  noticeWhere: "Aviso, onde aparece",
  noticeTitle: "Aviso, título",
  noticeText: "Aviso, texto",
  note: "Nota",
  founder: "Cargo dos fundadores",
  data: "Cargo do Didier",
  name: "Campo do nome",
  email: "Campo do email",
  phone: "Campo do telefone",
  need: "Pergunta sobre o que procura",
  needs: "Opção",
  message: "Campo da mensagem",
  messageHint: "Ajuda do campo da mensagem",
  messageLong: "Aviso de mensagem longa",
  sending: "Botão, durante o envio",
  privacy: "Nota de privacidade",
  privacyLink: "Ligação para a privacidade",
  nameError: "Erro no nome",
  emailError: "Erro no email",
  phoneError: "Erro no telefone",
  sentTitle: "Pedido recebido, título",
  sentText: "Pedido recebido, texto antes do email",
  sentNext: "Pedido recebido, passo seguinte",
  sendAgain: "Pedido recebido, botão",
  failed: "Se o envio falhar",
  refused: "Se o site não aceitar o pedido",
  direct: "Título dos contactos",
  whatsapp: "Ligação do WhatsApp",
  call: "Antes do número de telefone",
  hours: "Horário e visitas",
  next: "Título dos passos seguintes",
  nextSteps: "Passo seguinte",
};

/** "Bloco 2, Lista 3" for ["items", 1, "list", 2]. */
const label = (path: Path) =>
  path.reduce<string>((text, step) => {
    if (typeof step === "number") return `${text} ${step + 1}`;
    return text ? `${text}, ${labels[step].toLowerCase()}` : labels[step];
  }, "") || "Texto";

interface Props {
  texts: Record<Lang, Texts>;
  /** Saves the edits and gives back the texts as they are now, with what others saved. */
  onSave: (edits: [Lang, Edits][]) => Promise<Record<Lang, Texts>>;
}

export function TextEditor({ texts, onSave }: Props) {
  const [drafts, setDrafts] = useState(texts);
  const [lang, setLang] = useState<Lang>("pt");
  const [state, setState] = useState<"" | "saving" | "saved" | "failed">("");
  const changed = (["pt", "en"] as const).filter((l) => JSON.stringify(drafts[l]) !== JSON.stringify(texts[l]));
  const empty = changed.some((l) => leaves(drafts[l]).some(([, text]) => !text.trim()));

  async function save() {
    setState("saving");
    try {
      const now = await onSave(changed.map((l) => [l, changesBetween(texts[l], drafts[l])]));
      // What was written while saving stays as a draft.
      const rebased = (l: Lang, draft: Texts) => withChanges(now[l], changesBetween(drafts[l], draft));
      setDrafts((latest) => ({ pt: rebased("pt", latest.pt), en: rebased("en", latest.en) }));
      setState("saved");
    } catch {
      setState("failed");
    }
  }
  const status = () => {
    if (state === "saving") return "A guardar";
    if (state === "failed") return "Não foi possível guardar. Tente novamente.";
    if (empty) return "Há um texto vazio.";
    if (changed.length) return "Tem alterações por guardar.";
    if (state === "saved") return preview ? "Alterações guardadas." : "Guardado. O site já mostra as alterações.";
    return "Sem alterações.";
  };

  return (
    <section className="mt-9 pb-28">
      <h2 className="!text-[28px] !leading-tight">Textos do site</h2>
      <div className="mt-4 flex gap-2.5" role="group" aria-label="Língua dos textos">
        {(["pt", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={lang === l}
            onClick={() => setLang(l)}
            className={cn(buttonVariants({ size: "sm", variant: lang === l ? "default" : "outline" }), "border-[1.5px] border-ink")}
          >
            {l === "pt" ? "Português" : "Inglês"}
          </button>
        ))}
      </div>
      <div className="mt-5">
        {(Object.keys(sections) as (keyof Texts)[]).map((key) => (
          <details key={key} className="more -mt-px">
            <summary>
              {sections[key]}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3c-.6 6 .5 12 0 18M3 12c6 .6 12-.5 18 0" />
              </svg>
            </summary>
            <div className="grid gap-4 pb-6">
              {leaves(drafts[lang][key]).map(([path, text]) => (
                <label key={path.join(".")} className="block text-small font-semibold">
                  {label(path)}
                  <textarea
                    value={text}
                    lang={lang === "pt" ? "pt-PT" : "en"}
                    rows={Math.min(8, Math.ceil(text.length / 38) || 1)}
                    onChange={(event) => {
                      setState("");
                      setDrafts({ ...drafts, [lang]: withText(drafts[lang], [key, ...path], event.target.value) });
                    }}
                    className="mt-1 block w-full rounded-control border-[1.5px] border-soft bg-white px-3.5 py-2.5 text-[17px] font-normal leading-normal"
                  />
                </label>
              ))}
            </div>
          </details>
        ))}
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t border-ink bg-paper" role="status">
        <div className="mx-auto flex min-h-[72px] max-w-[760px] flex-wrap items-center justify-between gap-3 px-6 py-3">
          <p className="font-semibold">
            {status()}
          </p>
          <div className="flex gap-2.5">
            {changed.length > 0 && (
              <button
                type="button"
                className={cn(buttonVariants({ size: "sm", variant: "outline" }), "border-[1.5px] border-ink")}
                onClick={() => {
                  setState("");
                  setDrafts(texts);
                }}
              >
                Anular
              </button>
            )}
            <button type="button" className={cn(buttonVariants({ size: "sm" }))} disabled={!changed.length || empty || state === "saving"} onClick={save}>
              Guardar
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
