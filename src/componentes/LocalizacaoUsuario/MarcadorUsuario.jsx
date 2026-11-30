"use client";

import { useEffect } from "react";
import { Marker, Circle, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import estilos from "./localizacaoUsuario.module.css";

const ZOOM_USUARIO = 17;

const iconeUsuario = L.divIcon({
  className: estilos.pino,
  html: `
    <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">
      <path d="M12 1.5a7.5 7.5 0 0 0-7.5 7.5c0 5.6 7.5 13.5 7.5 13.5s7.5-7.9 7.5-13.5A7.5 7.5 0 0 0 12 1.5z"
        fill="#2F9D53" stroke="#fff" stroke-width="1.5" />
      <circle cx="12" cy="9" r="2.8" fill="#fff" />
    </svg>`,
  iconSize: [44, 44],
  iconAnchor: [22, 41], // ponta do pino
  tooltipAnchor: [0, -40],
});

// Deve ser usado dentro de um MapContainer.
// Apenas mostra a posição: os toques passam direto para o mapa.
export default function MarcadorUsuario({ localizacao, centralizar = true }) {
  const mapa = useMap();

  // O MapContainer só usa center/zoom na montagem; depois é preciso mover o mapa
  useEffect(() => {
    if (!localizacao || !centralizar) return;

    const { latitude, longitude, precisao } = localizacao;
    // Com precisão baixa, afasta o zoom para o círculo inteiro aparecer
    const area = L.latLng(latitude, longitude).toBounds(precisao * 2);
    mapa.fitBounds(area, { maxZoom: ZOOM_USUARIO });
  }, [mapa, localizacao, centralizar]);

  if (!localizacao) return null;

  const posicao = [localizacao.latitude, localizacao.longitude];

  return (
    <>
      <Circle
        center={posicao}
        radius={localizacao.precisao}
        interactive={false}
        pathOptions={{ color: "#2F9D53", weight: 1, fillOpacity: 0.15 }}
      />
      <Marker
        position={posicao}
        icon={iconeUsuario}
        interactive={false}
        keyboard={false}
        zIndexOffset={-1000} // fica atrás do marcador do problema
      >
        <Tooltip permanent direction="top">
          <strong>Você está aqui</strong>
        </Tooltip>
      </Marker>
    </>
  );
}
