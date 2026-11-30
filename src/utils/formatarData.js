// Ex.: "Hoje, 14:22" | "Ontem, 18:07" | "14/05/2026 às 09:00"
export function formatarDataHora(valor) {
  const data = new Date(valor);
  if (!valor || Number.isNaN(data.getTime())) return "";

  const hora = data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);

  if (data.toDateString() === hoje.toDateString()) return `Hoje, ${hora}`;
  if (data.toDateString() === ontem.toDateString()) return `Ontem, ${hora}`;

  return `${data.toLocaleDateString("pt-BR")} às ${hora}`;
}
