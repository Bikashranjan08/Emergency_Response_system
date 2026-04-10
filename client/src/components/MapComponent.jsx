import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix default marker icons (Leaflet + Vite issue)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom colored markers
const createIcon = (color, emoji = '📍') => {
    return L.divIcon({
        className: 'custom-marker',
        html: `<div style="
      background: ${color};
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      box-shadow: 0 2px 10px ${color}80;
      border: 3px solid white;
    ">${emoji}</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
    });
};

export const ICONS = {
    user: createIcon('#3B82F6', '🆘'),
    police: createIcon('#2563EB', '🚔'),
    ambulance: createIcon('#DC2626', '🚑'),
    fire: createIcon('#D97706', '🚒'),
    provider: createIcon('#059669', '📡'),
    providerOnline: createIcon('#10B981', '✅'),
};

// Component to re-center map when center changes
const RecenterMap = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
        if (center && center[0] && center[1]) {
            map.setView(center, zoom || map.getZoom(), { animate: true });
        }
    }, [center, zoom]);
    return null;
};

const MapComponent = ({
    center = [20.5937, 78.9629], // Default: India center
    zoom = 5,
    markers = [],
    className = '',
    style = {}
}) => {
    return (
        <MapContainer
            center={center}
            zoom={zoom}
            className={`rounded-xl ${className}`}
            style={{ height: '400px', width: '100%', ...style }}
            scrollWheelZoom={true}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <RecenterMap center={center} zoom={zoom} />

            {markers.map((marker, index) => (
                <Marker
                    key={marker.id || index}
                    position={[marker.lat, marker.lng]}
                    icon={marker.icon || ICONS.user}
                >
                    {marker.popup && (
                        <Popup>
                            <div className="text-sm">
                                <p className="font-semibold text-gray-900">{marker.popup.title}</p>
                                {marker.popup.subtitle && (
                                    <p className="text-gray-600">{marker.popup.subtitle}</p>
                                )}
                            </div>
                        </Popup>
                    )}
                </Marker>
            ))}
        </MapContainer>
    );
};

export default MapComponent;
