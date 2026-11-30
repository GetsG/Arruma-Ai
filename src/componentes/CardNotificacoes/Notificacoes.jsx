import Image from "next/image";
import atualizada from "./Icones/solicitação_atualizada.png";
import resolvido from "./Icones/problema_resolvido.png";
import cancelada from "./Icones/solicitacao_recusada.png";
import { formatarDataHora } from "../../utils/formatarData";
import estilos from "./cardNotificacoes.module.css";

// As chaves são os statusid da API
const STATUS_CONFIG = {
  1: { titulo: "Solicitação pendente", icone: atualizada },
  2: { titulo: "Solicitação em andamento", icone: atualizada },
  3: { titulo: "Problema resolvido!", icone: resolvido },
  4: { titulo: "Solicitação em análise", icone: atualizada },
  5: { titulo: "Responsável definido", icone: atualizada },
  6: { titulo: "Solicitação cancelada", icone: cancelada },
};

const STATUS_PADRAO = {
  titulo: "Sua solicitação foi atualizada!",
  icone: atualizada,
};

export default function Notificacoes({ statusId, mensagem, dataEnvio }) {
  const { titulo, icone } = STATUS_CONFIG[statusId] || STATUS_PADRAO;
  const data = formatarDataHora(dataEnvio);

  return (
    <div className={estilos.container}>
      <Image className={estilos.icone} src={icone} alt="" />

      <div className={estilos.container_main}>
        <h1>{titulo}</h1>
        {mensagem && <p>{mensagem}</p>}
        {data && <p className={estilos.data}>{data}</p>}
      </div>
    </div>
  );
}
