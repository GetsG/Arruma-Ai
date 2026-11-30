import { API_URLS } from "../constants/apiUrls";
import { limparSessao } from "./authService";

export function adaptarNotificacao(n) {
  return {
    id: n.notificacaoid,
    statusId: Number(n.statusid),
    mensagem: n.mensagem || "",
    dataEnvio: n.data_envio || "",
  };
}

function obterTimestamp(data) {
  return new Date(data).getTime() || 0;
}

export async function listarNotificacoes(token) {
  const res = await fetch(API_URLS.NOTIFICATION, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  if (res.status === 401 || res.status === 403) {
    limparSessao();
    throw new Error("UNAUTHORIZED");
  }

  if (!res.ok) throw new Error("Erro ao buscar notificações");

  const body = await res.json();

  if (!body.success || !Array.isArray(body.notifications)) {
    throw new Error("Resposta inesperada ao buscar notificações");
  }

  // Mais recentes primeiro
  return body.notifications
    .map(adaptarNotificacao)
    .sort(
      (a, b) =>
        obterTimestamp(b.dataEnvio) - obterTimestamp(a.dataEnvio) || b.id - a.id
    );
}
