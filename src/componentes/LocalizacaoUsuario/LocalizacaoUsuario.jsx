"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useLocalizacao } from "../../hooks/useLocalizacao";
import { buscarEnderecoPorCoordenadas } from "../../services/geocodingService";
import estilos from "./localizacaoUsuario.module.css";

// Leaflet depende de window, então só pode carregar no navegador
const MapaUsuario = dynamic(() => import("./MapaUsuario.jsx"), {
  ssr: false,
  loading: () => <div className={estilos.mapa} />,
});

// Acima desse raio (em metros), o nome da rua provavelmente estaria errado
const PRECISAO_MAXIMA_ENDERECO = 200;

function montarMensagem(status, localizacao, endereco) {
  if (status === "buscando") {
    return {
      titulo: "Procurando onde você está...",
      texto: "Se aparecer um pedido para usar sua localização, é só permitir.",
    };
  }

  if (status === "negada") {
    return {
      titulo: "Quer ver onde você está no mapa?",
      texto:
        "Permita o uso da sua localização nas configurações do aparelho. Se preferir, crie uma solicitação e informe o local do problema no cadastro.",
    };
  }

  if (status === "insegura") {
    return {
      titulo: "Não conseguimos mostrar onde você está",
      texto:
        "Mas você ainda pode ajudar! Crie uma solicitação e informe o local do problema no cadastro.",
    };
  }

  if (status === "erro") {
    return {
      titulo: "Não encontramos sua localização",
      texto:
        "Veja se a localização do aparelho está ligada e tente de novo. Se preferir, crie uma solicitação e informe o local do problema no cadastro.",
    };
  }

  if (endereco?.cidade && endereco.cidade !== "Goiânia") {
    return {
      titulo: `Você está em ${endereco.cidade}`,
      texto:
        "Por enquanto, o Arruma Aí atende apenas Goiânia. Viu algum problema por lá? Crie uma solicitação e informe o local no cadastro.",
    };
  }

  const texto =
    "Viu algo que precisa de melhoria por perto? Crie uma solicitação e ajude a cuidar da sua região.";

  if (localizacao.precisao > PRECISAO_MAXIMA_ENDERECO) {
    return { titulo: "Você está nesta região!", texto };
  }

  return {
    titulo: "Você está aqui!",
    local: [endereco?.logradouro, endereco?.bairro].filter(Boolean).join(", "),
    texto,
  };
}

export default function LocalizacaoUsuario() {
  const { status, localizacao, buscarLocalizacao } = useLocalizacao();
  const [endereco, setEndereco] = useState(null);

  useEffect(() => {
    if (!localizacao) return;

    let ativo = true;
    setEndereco(null);

    buscarEnderecoPorCoordenadas(localizacao.latitude, localizacao.longitude)
      .then((resultado) => {
        if (ativo) setEndereco(resultado);
      })
      // O endereço é um complemento: sem ele, o mapa continua funcionando
      .catch((err) => console.error("Erro ao buscar endereço:", err));

    return () => {
      ativo = false;
    };
  }, [localizacao]);

  const { titulo, local, texto } = montarMensagem(status, localizacao, endereco);
  const falhou = status === "negada" || status === "erro";

  return (
    <section className={estilos.card} aria-label="Sua localização">
      <div className={estilos.mensagem} aria-live="polite">
        <h2>{titulo}</h2>
        {local && <p className={estilos.local}>{local}</p>}
        <p>{texto}</p>

        {falhou && (
          <button
            type="button"
            className={estilos.tentar_novamente}
            onClick={buscarLocalizacao}
          >
            Tentar novamente
          </button>
        )}
      </div>

      <MapaUsuario localizacao={localizacao} />
    </section>
  );
}
