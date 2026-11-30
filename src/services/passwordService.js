import { API_URLS } from "../constants/apiUrls";

async function enviar(url, dados, mensagemPadrao) {
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar. Verifique sua internet e tente novamente."
    );
  }

  let body = null;
  try {
    body = await res.json();
  } catch {}

  if (res.ok && body?.success !== false) return;

  if (res.status >= 500) {
    throw new Error(
      "Tivemos um problema no servidor. Tente novamente em alguns minutos."
    );
  }

  throw new Error(body?.message || mensagemPadrao);
}

export function solicitarCodigoSenha(email) {
  return enviar(
    API_URLS.FORGOT_PASSWORD,
    { email },
    "Não foi possível enviar o código. Confira o e-mail e tente novamente."
  );
}

export async function redefinirSenha({ codigo, novaSenha }) {
  const codigoInvalido =
    "O código está incorreto ou expirou. Confira o código ou peça um novo.";

  try {
    await enviar(
      API_URLS.RESET_PASSWORD,
      { token: codigo, nova_senha: novaSenha },
      codigoInvalido
    );
  } catch (err) {
    // A API chama o código de "token", termo que não aparece para o cidadão
    throw /token/i.test(err.message) ? new Error(codigoInvalido) : err;
  }
}
