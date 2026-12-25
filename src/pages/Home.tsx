import { InvoiceExample } from "@/components/InvoiceExample";
import { Layout, twoColumns, wrap } from "@/components/Layout";
import { Story } from "@/components/Story";
import { contact, reasons, reportPath, services, steps, team, websiteOffer } from "@/content/site";

const section = "py-[clamp(80px,9vw,136px)]";

export function Home() {
  return (
    <Layout overStory>
      <Story />

      <section id="servicos" className={`${section} bg-mist`}>
        <div className={wrap}>
          <h2>O que fazemos</h2>
          <ul className={`${twoColumns} mt-10 !gap-x-8 gap-y-14 md:mt-14`}>
            {services.map((s) => (
              <li key={s.title}>
                <div className="reveal">
                  <img src={s.photo.drawing} alt="" width={760} height={507} loading="lazy" />
                  <img src={s.photo.src} alt={s.photo.alt} width={1024} height={683} loading="lazy" />
                </div>
                <h3 className="mt-5">{s.title}</h3>
                <p className="max-w-[28em] text-soft">{s.text}</p>
                {s.href ? (
                  <a href={s.href} className="inline-block py-2.5 font-semibold">
                    {s.status}
                  </a>
                ) : (
                  <p className="py-2.5 font-semibold">{s.status}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="site" className={`${section} bg-paper`}>
        <div className={wrap}>
          <div className={`${twoColumns} items-end gap-y-5`}>
            <h2>Comece por um site que não perde pedidos</h2>
            <p className="max-w-[27em] text-lead text-soft">
              Quem o visita escreve-lhe em segundos. A sua empresa vê o que chegou, o que já foi respondido e o que falta.
            </p>
          </div>
          <div className={`${twoColumns} mt-12 gap-y-9`}>
            <div>
              <h3>O que inclui</h3>
              <ul className="mt-4 max-w-[31em]">
                {websiteOffer.included.map((item) => (
                  <li key={item} className="tick">
                    <svg viewBox="0 0 26 24" aria-hidden="true">
                      <path d="M3 13c3 2 5 5 6 8C12 13 17 7 24 3" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>O que não inclui</h3>
              <p className="mt-4 max-w-[31em] text-soft">{websiteOffer.excluded}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="como" className={`${section} bg-ink text-white`}>
        <div className={wrap}>
          <h2>Um passo de cada vez</h2>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span aria-hidden="true">
                  <svg viewBox="0 0 60 60">
                    <path d="M33 5C14 3 4 16 5 31s14 25 29 23 23-15 21-29S42 5 25 7" />
                  </svg>
                  {i + 1}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p className="max-w-[26em] text-band">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="faturas-fornecedores" className={`${section} bg-mist`}>
        <div className={`${wrap} ${twoColumns} items-center gap-y-9`}>
          <div className="flex flex-col items-start gap-5">
            <h2 className="!text-[clamp(33px,3.9vw,54px)]">
              As faturas dos seus fornecedores batem certo com o que encomendou?
            </h2>
            <p className="max-w-[31em] text-soft">
              Para grossistas e distribuidores, a tarefa a automatizar pode ser esta. Comparamos a encomenda, a guia e a
              fatura, linha a linha, e mostramos as diferenças em euros. Se não houver diferenças que o justifiquem,{" "}
              <span className="whitespace-nowrap">dizemo-lo</span>.
            </p>
            {reportPath && (
              <a href={reportPath} className="py-3 font-semibold">
                Ver o relatório de exemplo (PDF)
              </a>
            )}
          </div>
          <InvoiceExample />
        </div>
      </section>

      <section id="sobre" className={`${section} bg-paper`}>
        <div className={wrap}>
          <div className={`${twoColumns} gap-y-6`}>
            <h2>Somos a UXORA</h2>
            <div className="flex max-w-[30em] flex-col gap-4 text-lead text-soft">
              <p>
                Somos uma equipa pequena e fala sempre com quem faz o trabalho. Trabalhamos com empresas da península de
                Setúbal e da Grande Lisboa, e podemos visitá-lo.
              </p>
              <p>Estamos a começar. Por isso mostramos como trabalhamos, e não resultados de clientes.</p>
            </div>
          </div>
          <ul className="mt-12 grid gap-x-8 border-y border-line md:grid-cols-2">
            {team.map((p) => (
              <li key={p.name} className="border-line py-5 max-md:border-b max-md:last:border-0 md:py-7">
                <p className="text-[21px] font-bold leading-tight tracking-[-0.02em]">{p.name}</p>
                <p className="mt-1 text-soft">{p.role}</p>
              </li>
            ))}
          </ul>
          <ul className="mt-12 grid gap-x-8 gap-y-8 md:grid-cols-3">
            {reasons.map((r) => (
              <li key={r.title}>
                <h3>{r.title}</h3>
                <p className="max-w-[28em] text-soft">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contacto" className={`${section} bg-band`}>
        <div className={`${wrap} ${twoColumns} gap-y-10`}>
          <div>
            <h2>O próximo pode ser o seu</h2>
            <p className="mt-5 max-w-[27em] text-lead">
              Conte-nos o que precisa numa conversa de 30 a 45 minutos, gratuita. No fim, dizemos-lhe qual seria o próximo
              passo.
            </p>
          </div>
          <dl className="contact">
            <div>
              <dt>Telefone</dt>
              <dd>
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>
              </dd>
            </div>
            {contact.email && (
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </dd>
              </div>
            )}
            <div>
              <dt>Horário</dt>
              <dd>{contact.hours}</dd>
            </div>
          </dl>
        </div>
      </section>
    </Layout>
  );
}
