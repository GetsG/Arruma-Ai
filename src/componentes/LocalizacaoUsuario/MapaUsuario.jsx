"use client";

import { MapContainer, TileLayer } from "react-leaflet";
import MarcadorUsuario from "./MarcadorUsuario.jsx";
import estilos from "./localizacaoUsuario.module.css";

const GOIANIA_CENTER = [-16.6869, -49.2648];
const ZOOM_CIDADE = 12;

export default function MapaUsuario({ localizacao }) {
  return (
    <MapContainer
      center={GOIANIA_CENTER}
      zoom={ZOOM_CIDADE}
      scrollWheelZoom={false}
      className={estilos.mapa}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      <MarcadorUsuario localizacao={localizacao} />
    </MapContainer>
  );
}
