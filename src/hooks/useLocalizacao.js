"use client";

import { useCallback, useEffect, useState } from "react";

const OPCOES_GPS = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 60000,
};

// status: "buscando" | "sucesso" | "negada" | "insegura" | "erro"
export function useLocalizacao() {
  const [status, setStatus] = useState("buscando");
  const [localizacao, setLocalizacao] = useState(null);

  const buscarLocalizacao = useCallback(() => {
    // Sem HTTPS (exceto em localhost), o navegador bloqueia a localização
    // sem nem pedir permissão
    if (!window.isSecureContext) {
      setStatus("insegura");
      return;
    }

    if (!navigator.geolocation) {
      setStatus("erro");
      return;
    }

    setStatus("buscando");

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocalizacao({
          latitude: coords.latitude,
          longitude: coords.longitude,
          precisao: coords.accuracy, // raio em metros
        });
        setStatus("sucesso");
      },
      (err) => {
        setStatus(err.code === err.PERMISSION_DENIED ? "negada" : "erro");
      },
      OPCOES_GPS
    );
  }, []);

  useEffect(() => {
    buscarLocalizacao();
  }, [buscarLocalizacao]);

  return { status, localizacao, buscarLocalizacao };
}
