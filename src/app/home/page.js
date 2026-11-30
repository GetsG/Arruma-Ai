"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import iconeMais from "/public/home/+.png";
import estilos from "./home.module.css";
import Nav from "../../componentes/Nav/Nav.jsx";
import Carregando from "../../componentes/Carregando/Carregando.jsx";
import LocalizacaoUsuario from "../../componentes/LocalizacaoUsuario/LocalizacaoUsuario.jsx";
import { useRequireAuth } from "../../hooks/useRequireAuth";
import { getNome } from "../../services/authService";

export default function Home() {
  const router = useRouter();
  const { carregando } = useRequireAuth();
  const [nome, setNome] = useState("");

  useEffect(() => {
    setNome(getNome());
  }, []);

  if (carregando) {
    return <Carregando />;
  }

  return (
    <>
      <div className={estilos.container}>
        <div className={estilos.container_topo}>
          <div className={estilos.mensagem_inicio}>
            <h1>Oi, {nome || "..."}!</h1>
            <p>Que tal ajudar a melhorar sua cidade agora?</p>
          </div>
          <button onClick={() => router.push("/cadastrar_ocorrencia")}>
            <Image
              src={iconeMais}
              alt="Icone mais para criar uma solicitação"
            />
            Criar nova solicitação
          </button>
        </div>

        <div className={estilos.container_main}>
          <LocalizacaoUsuario />
        </div>
      </div>

      <Nav />
    </>
  );
}
