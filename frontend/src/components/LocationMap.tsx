import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useState } from 'react';

// Fix for default marker icons in Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LocationMapProps {
  latitude: number;
  longitude: number;
  label: string;
  height?: string;
}

const LocationMap = ({ latitude, longitude, label, height = '300px' }: LocationMapProps) => {
  const [hasError, setHasError] = useState(false);

  // Validar coordenadas
  if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
    return (
      <div 
        style={{ height, width: '100%', borderRadius: '0.5rem', overflow: 'hidden' }}
        className="bg-gray-50 flex items-center justify-center border border-gray-200"
      >
        <p className="text-sm text-gray-500">Coordenadas no válidas</p>
      </div>
    );
  }

  if (hasError) {
    return (
      <div 
        style={{ height, width: '100%', borderRadius: '0.5rem', overflow: 'hidden' }}
        className="bg-gray-50 flex items-center justify-center border border-gray-200"
      >
        <p className="text-sm text-gray-500">No se pudo cargar el mapa</p>
      </div>
    );
  }

  try {
    return (
      <div style={{ height, width: '100%', borderRadius: '0.5rem', overflow: 'hidden' }}>
        <MapContainer
          center={[latitude, longitude]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          whenReady={() => {
            // Mapa cargado exitosamente
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileerror: () => {
                setHasError(true);
              },
            }}
          />
          <Marker position={[latitude, longitude]}>
            <Popup>
              <div className="text-sm">
                <p className="font-semibold">{label}</p>
                <p className="text-xs text-gray-600">
                  {latitude.toFixed(6)}, {longitude.toFixed(6)}
                </p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    );
  } catch (error) {
    return (
      <div 
        style={{ height, width: '100%', borderRadius: '0.5rem', overflow: 'hidden' }}
        className="bg-gray-50 flex items-center justify-center border border-gray-200"
      >
        <p className="text-sm text-gray-500">No se pudo cargar el mapa</p>
      </div>
    );
  }
};

export default LocationMap;
