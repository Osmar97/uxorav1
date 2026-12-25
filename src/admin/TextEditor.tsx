import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { Lang, Texts } from "@/content/texts";
import { cn } from "@/lib/utils";

type Path = (string | number)[];

const sections: Record<keyof Texts, string> = {
  search: "Google e partilha",
  opening: "Abertura",
  example: "Demonstração no telemóvel",
  about: "Sobre a UXORA",
  services: "Serviços",
  how: "Como trabalhamos",
  who: "Para quem",
  why: "Porquê a UXORA",
  team: "Equipa",
  contact: "Contacto e formulário",
  tagline: "Frase do rodapé",
};
const labels: Record<string, string> = {
  title: "Título",
  text: "Texto",
  description: "Descrição",
  noForm: "Texto enquanto não há formulário",
  button: "Botão",
  link: "Ligação",
  steps: "Passo",
  points: "Ponto",
  outcomes: "Resultado",
  outcomesTitle: "Título dos resultados",
  items: "Bloco",
  list: "Lista",
  when: "Quando faz sentido",
  example: "Exemplo",
  shop: "Nome da loja",
  sent: "Depois de enviar",
  foot: "Linha final",
  noticeWhere: "Aviso, onde aparece",
  noticeTitle: "Aviso, título",
  noticeText: "Aviso, texto",
  note: "Nota de demonstração",
  founder: "Cargo dos fundadores",
  data: "Cargo do Didier",
  name: "Campo do nome",
  email: "Campo do email",
  phone: "Campo do telefone",
  message: "Campo da mensagem",
  sending: "Botão, durante o envio",
  privacy: "Nota de privacidade",
  nameError: "Erro no nome",
  emailError: "Erro no email",
  sentTitle: "Pedido recebido, título",
  sentText: "Pedido recebido, texto",
  failed: "Se o envio falhar",
  direct: "Título dos contactos diretos",
  whatsapp: "Ligação do WhatsApp",
  hours: "Horário e visitas",
};

/** Every text inside a section, with the way to reach it. */
function leaves(value: unknown, path: Path = []): [Path, string][] {
  if (typeof value === "string") return [[path, value]];
  return Object.entries(value as object).flatMap(([key, v]) => leaves(v, [...path, Array.isArray(value) ? Number(key) : key]));
}
/** "Bloco 2, Lista 3" for ["items", 1, "list", 2]. */
const label = (path: Path) =>
  path.reduce<string>((text, step) => {
    if (typeof step === "number") return `${text} ${step + 1}`;
    return text ? `${text}, ${labels[step].toLowerCase()}` : labels[step];
  }, "") || "Texto";

function withText(value: unknown, [step, ...rest]: Path, text: string): unknown {
  if (step === undefined) return text;
  const copy = (Array.isArray(value) ? [...value] : { ...(value as object) }) as Record<string | number, unknown>;
  copy[step] = withText(copy[step], rest, text);
  return copy;
}

interface Props {
  texts: Record<Lang, Texts>;
  onSave: (lang: Lang, value: Texts) => Promise<void>;
}

export function TextEditor({ texts, onSave }: Props) {
  const [drafts, setDrafts] = useState(texts);
  const [lang, setLang] = useState<Lang>("pt");
  const [saved, setSaved] = useState(false);
  const changed = (["pt", "en"] as const).filter((l) => JSON.stringify(drafts[l]) !== JSON.stringify(texts[l]));
  const empty = changed.some((l) => leaves(drafts[l]).some(([, text]) => !text.trim()));

  async function save() {
    for (const l of changed) await onSave(l, drafts[l]);
    setSaved(true);
  }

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
                      setSaved(false);
                      setDrafts({ ...drafts, [lang]: withText(drafts[lang], [key, ...path], event.target.value) as Texts });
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
            {empty ? "Há um texto vazio." : changed.length ? "Tem alterações por guardar." : saved ? "Alterações guardadas." : "Sem alterações."}
          </p>
          <div className="flex gap-2.5">
            {changed.length > 0 && (
              <button
                type="button"
                className={cn(buttonVariants({ size: "sm", variant: "outline" }), "border-[1.5px] border-ink")}
                onClick={() => setDrafts(texts)}
              >
                Anular
              </button>
            )}
            <button type="button" className={cn(buttonVariants({ size: "sm" }))} disabled={!changed.length || empty} onClick={save}>
              Guardar
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
