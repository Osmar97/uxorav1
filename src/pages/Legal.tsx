import { Layout, wrap } from "@/components/Layout";
import { company, complaintsBook, contact, hasCompanyDetails, photos, privacy, reportPath } from "@/content/site";

const page = `${wrap} prose-page pt-[clamp(18px,4vw,52px)]`;

export function LegalInformation() {
  const rows = [
    ["Denominação", company.name],
    ["Marca", "UXORA"],
    ["Sede", company.office],
    ["NIPC e matrícula", company.taxNumber],
    ["Conservatória do Registo Comercial", company.registry],
    ["Capital social", company.shareCapital],
    ["Telefone", contact.phone],
    ["Email", contact.email],
  ].filter(([, value]) => value);
  return (
    <Layout>
      <article className={page}>
        <h1>Informação legal</h1>
        <p>Este site apresenta os serviços da UXORA, uma marca usada por {company.name}</p>
        <dl className="facts">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {!(hasCompanyDetails && contact.email) && (
          <p data-incomplete="">
            Este é um endereço provisório. Os dados do registo da empresa e o email são acrescentados em breve.
          </p>
        )}
        <h2>Exemplos fictícios</h2>
        <p>
          As empresas, as pessoas, os pedidos, as faturas e os valores mostrados nos exemplos
          {reportPath && " e no relatório de exemplo"} são fictícios. Não representam clientes nem resultados obtidos.
        </p>
        <h2 id="fotografias">Fotografias</h2>
        <p>
          As fotografias são ilustrativas e não mostram clientes nem a equipa da UXORA. São usadas com a licença{" "}
          <a href="https://creativecommons.org/licenses/by/2.0/deed.pt">CC BY 2.0</a>. Foram recortadas, e os desenhos a
          lápis são as mesmas fotografias com um filtro.
        </p>
        <ul className="max-w-[36em]">
          {Object.values(photos).map((p) => (
            <li key={p.source} className="py-1.5">
              {p.alt}: <a href={p.source}>{p.title}</a>, de {p.author}
            </li>
          ))}
        </ul>
        <h2>Reclamações</h2>
        <p>
          Pode apresentar uma reclamação no <a href={complaintsBook}>Livro de Reclamações eletrónico</a>.
        </p>
      </article>
    </Layout>
  );
}

export function Privacy() {
  return (
    <Layout>
      <article className={page}>
        <h1>Privacidade</h1>
        <p>
          Este site não usa cookies e não faz análise de visitas. Só tratamos os dados que nos enviar por telefone ou
          email.
        </p>
        <h2>Quem trata os dados</h2>
        <p>
          O responsável pelo tratamento é {company.name}
          {contact.email
            ? ` Pode contactar-nos por email: ${contact.email}.`
            : ` Pode contactar-nos por telefone: ${contact.phone}.`}
        </p>
        <h2>Que dados e para quê</h2>
        <p>
          Usamos o seu nome, a empresa, os contactos e o que nos escrever para responder ao seu pedido e, se o quiser,
          preparar uma proposta. Fazemo-lo a seu pedido, antes de um contrato, ou pelo interesse legítimo em responder a
          quem nos contacta.
        </p>
        <h2>Durante quanto tempo</h2>
        <p>
          Guardamos os pedidos de contacto durante: {privacy.retention}. Se houver contrato, aplicam-se os prazos
          nele indicados e os prazos legais.
        </p>
        <h2>Quem mais tem acesso</h2>
        <p>
          Estes prestadores tratam dados por nossa conta: {privacy.providers}. O alojamento regista dados técnicos, como o endereço IP, para entregar as páginas e proteger o serviço. Não
          vendemos dados.
        </p>
        <h2>Os seus direitos</h2>
        <p>
          Pode pedir acesso, correção, apagamento, limitação ou portabilidade dos seus dados e opor-se ao tratamento.
          Também pode apresentar queixa à <a href="https://www.cnpd.pt/">Comissão Nacional de Proteção de Dados</a>.
        </p>
        <p className="text-soft">Última atualização: {privacy.updated}.</p>
      </article>
    </Layout>
  );
}

export function NotFound() {
  return (
    <Layout>
      <article className={page}>
        <h1>Esta página não existe</h1>
        <p>
          O endereço pode ter mudado. <a href="/">Voltar à página inicial</a>.
        </p>
      </article>
    </Layout>
  );
}
