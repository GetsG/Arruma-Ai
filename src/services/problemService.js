import { API_URLS } from "../constants/apiUrls";
import { limparSessao } from "./authService";

export function adaptarProblema(p) {
  return {
    id: p.problemaid,
    data: p.data,
    descricao: p.descricao || "",
    categoria: p.categoria || "",
    rua: p.endereco?.rua || "",
    pontoReferencia: p.endereco?.ponto_referencia || "",
    status: p.status || "",
    imagem: p.imagem?.[0] || null,
  };
}

async function buscarPaginaProblemas(token, page) {
  const res = await fetch(`${API_URLS.PROBLEM}?page=${page}`, {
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

  const body = await res.json();

  if (body.success && Array.isArray(body.data)) {
    return { itens: body.data, totalPages: Number(body.pagination?.totalPages) || 1 };
  }
  return { itens: [], totalPages: 1 };
}

export async function listarProblemas(token) {
  // A API é paginada: busca a primeira página e depois as restantes
  const primeira = await buscarPaginaProblemas(token, 1);

  const restantes = await Promise.all(
    Array.from({ length: primeira.totalPages - 1 }, (_, i) =>
      buscarPaginaProblemas(token, i + 2)
    )
  );

  const vistos = new Set();
  return [primeira, ...restantes]
    .flatMap((p) => p.itens)
    .filter((p) => !vistos.has(p.problemaid) && vistos.add(p.problemaid))
    .map(adaptarProblema)
    .sort((a, b) => b.id - a.id);
}

export async function criarProblema(payload, token) {
  const res = await fetch(API_URLS.PROBLEM, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (res.status === 401 || res.status === 403) {
    limparSessao();
    throw new Error("UNAUTHORIZED");
  }

  let body = null;
  try {
    body = await res.json();
  } catch {}

  if (!res.ok) {
    const msg =
      res.status >= 500
        ? "O servidor encontrou um problema ao salvar sua solicitação. Tente novamente em alguns minutos."
        : body?.message || "Não foi possível enviar sua solicitação. Tente novamente.";
    throw new Error(msg);
  }
}
