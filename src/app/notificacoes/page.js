"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import estilos from "./notificacoes.module.css";
import semNotificacao from "../../../public/notificacoes/semNotificacao.png";
import Image from "next/image";
import Nav from "../../componentes/Nav/Nav.jsx";
import CardNotificacoes from "../../componentes/CardNotificacoes/Notificacoes.jsx";
import Carregando from "../../componentes/Carregando/Carregando";
import { useRequireAuth } from "../../hooks/useRequireAuth";
import { listarNotificacoes } from "../../services/notificationService";
import { getToken } from "../../services/authService";

export default function Notificacoes() {
  const router = useRouter();
  const { carregando: authCarregando } = useRequireAuth();

  const [notificacoes, setNotificacoes] = useState([]);
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [erro, setErro] = useState(false);

  const carregarNotificacoes = useCallback(async () => {
    setCarregandoDados(true);
    setErro(false);

    try {
      setNotificacoes(await listarNotificacoes(getToken()));
    } catch (err) {
      if (err.message === "UNAUTHORIZED") {
        router.replace("/logar");
        return;
      }
      console.error("Erro ao buscar notificações:", err);
      setErro(true);
    }

    setCarregandoDados(false);
  }, [router]);

  useEffect(() => {
    if (!authCarregando) carregarNotificacoes();
  }, [authCarregando, carregarNotificacoes]);

  if (authCarregando || carregandoDados) {
    return <Carregando />;
  }

  return (
    <>
      <div>
        <div className={estilos.container_topo}>
          <h1>Notificações</h1>
          <p>Acompanhe aqui as notificações recebidas</p>
        </div>

        <div className={estilos.container_main}>
          <p className={estilos.mensagem_notificacao}>Lista de Notificações:</p>

          {erro ? (
            <div className={estilos.erro} role="alert">
              <h2>Não conseguimos carregar suas notificações</h2>
              <p>Aguarde um pouquinho e tente de novo.</p>
              <button type="button" onClick={carregarNotificacoes}>
                Tentar novamente
              </button>
            </div>
          ) : notificacoes.length === 0 ? (
            <div className={estilos.sem_notificacao}>
              <Image
                className={estilos.imagem_sem_notificacao}
                src={semNotificacao}
                alt="Não possui notificações"
              />
              <h2>Você ainda não recebeu nenhuma notificação</h2>
              <p>Assim que algo acontecer, te avisamos por aqui!</p>
            </div>
          ) : (
            <div>
              {notificacoes.map((n) => (
                <CardNotificacoes
                  key={n.id}
                  statusId={n.statusId}
                  mensagem={n.mensagem}
                  dataEnvio={n.dataEnvio}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <Nav />
    </>
  );
}
