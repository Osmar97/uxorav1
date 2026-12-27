/** The words of each notice, and how the email looks. Email programs need tables and styles inside the tags. */
export const notices = {
  enquiry: {
    title: "Novo pedido no site UXORA",
    text: "Alguém preencheu o formulário do site e espera uma resposta.",
    button: "Ver o pedido",
  },
  test: {
    title: "Aviso de teste do site UXORA",
    text: "Está tudo a funcionar. Quando alguém preencher o formulário do site, recebe um aviso como este.",
    button: "Abrir a administração",
  },
};
export type NoticeKind = keyof typeof notices;

const FOOT = "Os dados da pessoa não vêm neste email. Só os vê na página de administração, depois de entrar.";
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const emailText = (kind: NoticeKind, address: string) => {
  const { title, text, button } = notices[kind];
  return `${title}\n\n${text}\n\n${button}:\n${address}\n\n${FOOT}\n`;
};

export function emailHtml(kind: NoticeKind, address: string) {
  const { title, text, button } = notices[kind];
  return `<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${title}</title>
<style>
  :root { color-scheme: light dark; }
  @media (prefers-color-scheme: dark) {
    .page { background: #0e0f11 !important; }
    .card { background: #202327 !important; }
    .title { color: #ffffff !important; }
    .text { color: #d3d6d9 !important; }
    .foot { color: #a9afb6 !important; }
    .button { background: #ffffff !important; }
    .button a { color: #17191c !important; }
  }
</style>
</head>
<body class="page" style="margin:0;padding:0;background:#edeeef">
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" style="background:#edeeef">
<tr><td align="center" style="padding:28px 14px">
  <table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fbfbfa;border-radius:14px;overflow:hidden">
  <tr><td style="background:#17191c;padding:24px 28px">
    <img src="https://uxora.pt/email/logo.png" width="126" height="24" alt="UXORA" style="display:block;border:0;color:#ffffff;${FONT};font-size:22px;font-weight:700">
  </td></tr>
  <tr><td style="padding:32px 28px 30px">
    <h1 class="title" style="margin:0;color:#17191c;${FONT};font-size:27px;line-height:1.15;font-weight:700;letter-spacing:-0.6px">${title}</h1>
    <p class="text" style="margin:12px 0 26px;color:#17191c;${FONT};font-size:17px;line-height:1.5">${text}</p>
    <table role="presentation" cellpadding="0" cellspacing="0"><tr><td class="button" style="background:#17191c;border-radius:12px">
      <a href="${address}" style="display:inline-block;padding:15px 26px;color:#ffffff;${FONT};font-size:17px;line-height:1.2;font-weight:600;text-decoration:none">${button}</a>
    </td></tr></table>
    <p class="foot" style="margin:28px 0 0;color:#4d535b;${FONT};font-size:14px;line-height:1.5">${FOOT}</p>
  </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>
`;
}
