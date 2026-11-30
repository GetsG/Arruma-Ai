"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { solicitarCodigoSenha, redefinirSenha } from "../../services/passwordService";
import logo from "../../../public/logo/Logo.png";
import estilos from "./esqueci_senha.module.css";

const ETAPAS = { EMAIL: "email", CODIGO: "codigo", CONCLUIDO: "concluido" };

function FormEmail({ emailInicial, onEnviado, onJaTenhoCodigo }) {
  const [erro, setErro] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: emailInicial } });

  async function onSubmit({ email }) {
    setErro("");
    const emailLimpo = email.trim();
    try {
      await solicitarCodigoSenha(emailLimpo);
      onEnviado(emailLimpo);
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <>
      <h2 className={estilos.cardTitulo}>Esqueceu a senha?</h2>
      <p className={estilos.cardSubtitulo}>
        Informe o e-mail da sua conta para receber um código e criar uma nova senha
      </p>

      {erro && <div className={estilos.erro} role="alert">{erro}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className={estilos.form} noValidate>
        <div className={estilos.campo}>
          <label className={estilos.label} htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            placeholder="seuemail@exemplo.com"
            className={estilos.input}
            autoComplete="email"
            {...register("email", {
              required: "Informe o e-mail",
              pattern: {
                value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/,
                message: "Digite um e-mail válido",
              },
            })}
          />
          {errors.email && (
            <span className={estilos.erroField}>{errors.email.message}</span>
          )}
        </div>

        <button type="submit" className={estilos.btnPrincipal} disabled={isSubmitting}>
          {isSubmitting ? "Enviando..." : "Enviar código"}
        </button>

        <div className={estilos.links}>
          <Link href="/logar" className={estilos.link}>Voltar ao login</Link>
          <button type="button" className={estilos.link} onClick={onJaTenhoCodigo}>
            Já tenho um código
          </button>
        </div>
      </form>
    </>
  );
}

function FormNovaSenha({ email, onRedefinida, onPedirCodigo }) {
  const [erro, setErro] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit({ codigo, novaSenha }) {
    setErro("");
    try {
      await redefinirSenha({ codigo: codigo.trim(), novaSenha });
      onRedefinida();
    } catch (err) {
      setErro(err.message);
    }
  }

  const tipoSenha = mostrarSenha ? "text" : "password";

  return (
    <>
      <h2 className={estilos.cardTitulo}>Crie uma nova senha</h2>
      <p className={estilos.cardSubtitulo}>
        Digite o código recebido por e-mail e escolha sua nova senha
      </p>

      {email && !erro && (
        <div className={estilos.sucesso} role="status">
          Se houver uma conta com o e-mail <strong>{email}</strong>, você receberá
          um código. Confira também a caixa de spam.
        </div>
      )}
      {erro && <div className={estilos.erro} role="alert">{erro}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className={estilos.form} noValidate>
        <div className={estilos.campo}>
          <label className={estilos.label} htmlFor="codigo">Código</label>
          <input
            id="codigo"
            type="text"
            placeholder="Digite ou cole o código"
            className={estilos.input}
            autoComplete="one-time-code"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            {...register("codigo", {
              validate: (v) => v.trim() !== "" || "Informe o código",
            })}
          />
          {errors.codigo && (
            <span className={estilos.erroField}>{errors.codigo.message}</span>
          )}
        </div>

        <div className={estilos.campo}>
          <label className={estilos.label} htmlFor="novaSenha">Nova senha</label>
          <div className={estilos.campoSenha}>
            <input
              id="novaSenha"
              type={tipoSenha}
              placeholder="Mínimo de 8 caracteres"
              className={estilos.input}
              autoComplete="new-password"
              {...register("novaSenha", {
                required: "Crie uma nova senha",
                minLength: { value: 8, message: "Mínimo de 8 caracteres" },
              })}
            />
            <button
              type="button"
              className={estilos.toggleSenha}
              onClick={() => setMostrarSenha((p) => !p)}
              aria-label="Mostrar ou ocultar senhas"
            >
              {mostrarSenha
                ? <AiOutlineEyeInvisible className={estilos.iconeOlho} />
                : <AiOutlineEye className={estilos.iconeOlho} />}
            </button>
          </div>
          {errors.novaSenha && (
            <span className={estilos.erroField}>{errors.novaSenha.message}</span>
          )}
        </div>

        <div className={estilos.campo}>
          <label className={estilos.label} htmlFor="confirmarSenha">
            Confirmar nova senha
          </label>
          <input
            id="confirmarSenha"
            type={tipoSenha}
            placeholder="Repita a nova senha"
            className={estilos.input}
            autoComplete="new-password"
            {...register("confirmarSenha", {
              required: "Repita a nova senha",
              validate: (v) =>
                v === getValues("novaSenha") || "As senhas não conferem",
            })}
          />
          {errors.confirmarSenha && (
            <span className={estilos.erroField}>{errors.confirmarSenha.message}</span>
          )}
        </div>

        <button type="submit" className={estilos.btnPrincipal} disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar nova senha"}
        </button>

        <div className={estilos.links}>
          <Link href="/logar" className={estilos.link}>Voltar ao login</Link>
          <button
            type="button"
            className={estilos.link}
            onClick={onPedirCodigo}
            disabled={isSubmitting}
          >
            Pedir novo código
          </button>
        </div>
      </form>
    </>
  );
}

export default function EsqueciSenha() {
  const [etapa, setEtapa] = useState(ETAPAS.EMAIL);
  const [email, setEmail] = useState("");

  return (
    <div className={estilos.pagina}>

      {/* TOPO VERDE */}
      <div className={estilos.topo}>
        <div className={estilos.logoWrapper}>
          <Image src={logo} alt="Logo Arruma Aí" width={90} height={90} />
        </div>
        <h1 className={estilos.appNome}>Arruma Aí</h1>
        <p className={estilos.appSlogan}>Relate. Transforme. Melhore.</p>
      </div>

      {/* CARD */}
      <div className={estilos.card}>
        {etapa === ETAPAS.EMAIL && (
          <FormEmail
            emailInicial={email}
            onEnviado={(emailEnviado) => {
              setEmail(emailEnviado);
              setEtapa(ETAPAS.CODIGO);
            }}
            onJaTenhoCodigo={() => {
              setEmail(""); // nenhum código foi enviado agora
              setEtapa(ETAPAS.CODIGO);
            }}
          />
        )}

        {etapa === ETAPAS.CODIGO && (
          <FormNovaSenha
            email={email}
            onRedefinida={() => setEtapa(ETAPAS.CONCLUIDO)}
            onPedirCodigo={() => setEtapa(ETAPAS.EMAIL)}
          />
        )}

        {etapa === ETAPAS.CONCLUIDO && (
          <div role="status">
            <h2 className={estilos.cardTitulo}>Senha alterada!</h2>
            <p className={estilos.cardSubtitulo}>
              Pronto! Agora é só entrar com sua nova senha
            </p>
            <Link href="/logar" className={estilos.btnPrincipal}>
              Ir para o login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
