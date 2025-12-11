import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { Icon, LatLngExpression } from 'leaflet';
import { Package, MapPin, Store, Navigation } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = new Icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface DeliveryTrackingData {
  order_id: number;
  delivery_id: number;
  restaurant_name: string;
  restaurant_address: string;
  restaurant_latitude: number;
  restaurant_longitude: number;
  customer_address: string;
  customer_latitude: number | null;
  customer_longitude: number | null;
  courier_latitude: number | null;
  courier_longitude: number | null;
  current_location: string | null;
  route_path: number[][] | null;
  order_status: string;
  estimated_delivery_time: string | null;
}

interface DeliveryTrackingMapProps {
  trackingData: DeliveryTrackingData;
}

function MapBounds({ bounds }: { bounds: LatLngExpression[] }) {
  const map = useMap();

  useEffect(() => {
    if (bounds.length > 0) {
      const leafletBounds = bounds as any;
      map.fitBounds(leafletBounds, { padding: [50, 50] });
    }
  }, [bounds, map]);

  return null;
}

const DeliveryTrackingMap: React.FC<DeliveryTrackingMapProps> = ({ trackingData }) => {
  const [routePolyline, setRoutePolyline] = useState<LatLngExpression[]>([]);

  const restaurantPosition: LatLngExpression = [
    trackingData.restaurant_latitude,
    trackingData.restaurant_longitude,
  ];

  const customerPosition: LatLngExpression | null =
    trackingData.customer_latitude && trackingData.customer_longitude
      ? [trackingData.customer_latitude, trackingData.customer_longitude]
      : null;

  const courierPosition: LatLngExpression | null =
    trackingData.courier_latitude && trackingData.courier_longitude
      ? [trackingData.courier_latitude, trackingData.courier_longitude]
      : null;

  const allPositions: LatLngExpression[] = [
    restaurantPosition,
    ...(customerPosition ? [customerPosition] : []),
    ...(courierPosition ? [courierPosition] : []),
  ];

  const defaultCenter: LatLngExpression = [49.8397, 24.0297];
  const mapCenter = allPositions.length > 0 ? allPositions[0] : defaultCenter;

  useEffect(() => {
    if (trackingData.route_path && trackingData.route_path.length > 0) {
      const route: LatLngExpression[] = trackingData.route_path.map(
        (point) => [point[0], point[1]] as LatLngExpression
      );
      setRoutePolyline(route);
    } else {
      const route: LatLngExpression[] = [];
      route.push(restaurantPosition);

      if (courierPosition) {
        route.push(courierPosition);
      }

      if (customerPosition) {
        route.push(customerPosition);
      }

      setRoutePolyline(route);
    }
  }, [
    trackingData.route_path,
    trackingData.restaurant_latitude,
    trackingData.restaurant_longitude,
    trackingData.courier_latitude,
    trackingData.courier_longitude,
    trackingData.customer_latitude,
    trackingData.customer_longitude,
  ]);

  const restaurantIcon = new Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#e63946" stroke="white" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 8v8m-4-4h8"/>
      </svg>
    `),
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

  const customerIcon = new Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#4361ee" stroke="white" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2v20M2 12h20"/>
      </svg>
    `),
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

  const courierIcon = new Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#06d6a0" stroke="white" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <polygon points="12 2 19 21 12 17 5 21 12 2"/>
      </svg>
    `),
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

  return (
    <div className="relative">
      <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg p-4 max-w-sm">
        <div className="flex items-center gap-2 mb-2">
          <Package className="w-5 h-5 text-primary-600" />
          <h3 className="font-semibold text-gray-900">Order #{trackingData.order_id}</h3>
        </div>
        <div className="text-sm space-y-1">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              trackingData.order_status === 'delivered' ? 'bg-green-100 text-green-800' :
              trackingData.order_status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
              trackingData.order_status === 'preparing' ? 'bg-yellow-100 text-yellow-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {trackingData.order_status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          {trackingData.estimated_delivery_time && (
            <p className="text-gray-600 text-xs mt-2">
              ETA: {new Date(trackingData.estimated_delivery_time).toLocaleTimeString()}
            </p>
          )}
        </div>
      </div>

      <div className="absolute bottom-4 left-4 z-[1000] bg-white rounded-lg shadow-lg p-3">
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-red-600" />
            <span>Restaurant</span>
          </div>
          {courierPosition && (
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-green-600" />
              <span>Courier</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>Delivery Address</span>
          </div>
        </div>
      </div>

      <MapContainer
        center={mapCenter}
        zoom={13}
        style={{ height: '500px', width: '100%', borderRadius: '12px' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <MapBounds bounds={allPositions} />

        <Marker position={restaurantPosition} icon={restaurantIcon}>
          <Popup>
            <div className="text-sm">
              <div className="font-semibold text-gray-900">{trackingData.restaurant_name}</div>
              <div className="text-gray-600 text-xs">{trackingData.restaurant_address}</div>
              <div className="text-xs text-red-600 mt-1">📍 Pickup Location</div>
            </div>
          </Popup>
        </Marker>

        {customerPosition && (
          <Marker position={customerPosition} icon={customerIcon}>
            <Popup>
              <div className="text-sm">
                <div className="font-semibold text-gray-900">Delivery Address</div>
                <div className="text-gray-600 text-xs">{trackingData.customer_address}</div>
                <div className="text-xs text-blue-600 mt-1">🎯 Destination</div>
              </div>
            </Popup>
          </Marker>
        )}

        {courierPosition && (
          <Marker position={courierPosition} icon={courierIcon}>
            <Popup>
              <div className="text-sm">
                <div className="font-semibold text-gray-900">Courier Location</div>
                {trackingData.current_location && (
                  <div className="text-gray-600 text-xs">{trackingData.current_location}</div>
                )}
                <div className="text-xs text-green-600 mt-1">🚗 On the way!</div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Route Polyline */}
        {routePolyline.length > 1 && (
          <Polyline
            positions={routePolyline}
            pathOptions={{
              color: '#4361ee',
              weight: 4,
              opacity: 0.7,
              dashArray: '10, 10',
            }}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default DeliveryTrackingMap;
