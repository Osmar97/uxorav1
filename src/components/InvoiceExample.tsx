import { cn } from "@/lib/utils";

/** Fictional lines, taken from the demonstration report. */
const lines = [
  {
    item: "Cabo H07V-U 2,5\u00a0mm²",
    values: ["420,00\u00a0€", "420,00\u00a0€", "450,00\u00a0€"],
    result: "30,00\u00a0€ acima do preço acordado",
    differs: true,
  },
  {
    item: "Quadro de 12 módulos",
    values: ["10 un", "8 un", "10 un"],
    result: "2 faturados e não recebidos, 29,00\u00a0€",
    differs: true,
  },
  {
    item: "Disco de corte 125\u00a0mm",
    values: ["60 un", "60 un", "60 un"],
    result: "Os três coincidem",
    differs: false,
  },
];
const documents = ["Encomenda", "Guia", "Fatura"];

export function InvoiceExample() {
  return (
    <div className="rounded-panel bg-band p-[clamp(14px,2.6vw,32px)]">
      <ul className="flex flex-col gap-3">
        {lines.map((line) => (
          <li key={line.item} className="rounded-card bg-white px-[clamp(14px,2vw,22px)] py-4">
            <p className="font-semibold">{line.item}</p>
            <dl className="my-2 grid grid-cols-3 gap-2">
              {documents.map((name, i) => (
                <div key={name}>
                  <dt className="text-[14px] text-soft">{name}</dt>
                  <dd className="whitespace-nowrap text-[clamp(16px,1.6vw,19px)]">{line.values[i]}</dd>
                </div>
              ))}
            </dl>
            <p className={cn("text-small font-semibold", !line.differs && "text-soft")}>{line.result}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3.5 text-small text-soft">Artigos e valores fictícios.</p>
    </div>
  );
}
