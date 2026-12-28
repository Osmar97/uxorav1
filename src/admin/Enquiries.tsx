import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { whatsappNumber, type Enquiry } from "@/content/enquiry";
import { cn } from "@/lib/utils";

const day = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const small = cn(buttonVariants({ size: "sm" }));
const smallOutline = cn(buttonVariants({ size: "sm", variant: "outline" }), "border-[1.5px] border-ink");

interface Props {
  list: Enquiry[];
  onAnswered: (id: string, answered: boolean) => void;
  onRemove: (id: string) => void;
}

function Row({ enquiry: e, onAnswered, onRemove }: { enquiry: Enquiry } & Omit<Props, "list">) {
  const [removing, setRemoving] = useState(false);
  const number = whatsappNumber(e.phone);
  return (
    <li className="rounded-card bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="!mb-0">{e.name}</h3>
        <p className="text-small text-soft">{day.format(new Date(e.received))}</p>
      </div>
      <p className={cn("mt-2 whitespace-pre-line", !e.message && "text-soft")}>{e.message || "Não deixou mensagem."}</p>
      <p className="mt-3 text-small text-soft [overflow-wrap:anywhere]">
        {e.email}
        {e.phone && (
          <>
            <br />
            {e.phone}
          </>
        )}
      </p>
      {removing ? (
        <div className="mt-4 flex flex-wrap items-center gap-3" role="group" aria-label={`Apagar o pedido de ${e.name}`}>
          <p className="font-semibold">Apagar este pedido? Não pode ser recuperado.</p>
          <button type="button" className={small} autoFocus onClick={() => onRemove(e.id)}>
            Apagar
          </button>
          <button type="button" className={smallOutline} onClick={() => setRemoving(false)}>
            Manter
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <a className={small} href={`mailto:${e.email}`}>
            Email
          </a>
          {number && (
            <a className={small} href={`https://wa.me/${number}`} rel="noopener">
              WhatsApp
            </a>
          )}
          <button type="button" className={smallOutline} onClick={() => onAnswered(e.id, !e.answered)}>
            {e.answered ? "Marcar por responder" : "Marcar como respondido"}
          </button>
          <button type="button" className="min-h-11 px-2 font-semibold underline underline-offset-[5px]" onClick={() => setRemoving(true)}>
            Apagar
          </button>
        </div>
      )}
    </li>
  );
}

export function Enquiries({ list, ...actions }: Props) {
  const groups = [
    { title: "Por responder", items: list.filter((e) => !e.answered), empty: "Não há pedidos por responder." },
    { title: "Respondidos", items: list.filter((e) => e.answered), empty: "Ainda não há pedidos respondidos." },
  ];
  return groups.map((g) => (
    <section key={g.title} className="mt-9">
      <h2 className="!text-[28px] !leading-tight">
        {g.title} ({g.items.length})
      </h2>
      {g.items.length ? (
        <ul className="mt-4 grid gap-3">
          {g.items.map((e) => (
            <Row key={e.id} enquiry={e} {...actions} />
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-soft">{g.empty}</p>
      )}
    </section>
  ));
}
