"use client";

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Next.js Leaflet default marker icon resolution issue
const fixLeafletIcons = () => {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  });
};

export interface LeafletMapProps {
  latitude: number;
  longitude: number;
  title: string;
}

export default function LeafletMap({ latitude, longitude, title }: LeafletMapProps) {
  useEffect(() => {
    fixLeafletIcons();
  }, []);

  return (
    <div className="w-full h-full min-h-[300px] z-0 rounded-lg overflow-hidden relative">
      <MapContainer 
        center={[latitude, longitude]} 
        zoom={14} 
        scrollWheelZoom={false}
        className="w-full h-full absolute inset-0 z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <Marker position={[latitude, longitude]}>
          <Popup>
            <span className="font-semibold text-nordic">{title}</span>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
