"""
Geocoding service for Lviv addresses.
Provides coordinates for addresses within Lviv city.
Uses OpenStreetMap Nominatim API for accurate geocoding.
"""

from typing import Optional, Tuple
import httpx


class GeocodingService:
    """Service for geocoding Lviv addresses using Nominatim API."""

    NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
    # Valhalla public routing API (GIS•OPS)
    VALHALLA_URL = "https://valhalla1.openstreetmap.de/route"

    @staticmethod
    async def geocode_with_nominatim(
        address: str,
    ) -> Optional[Tuple[float, float]]:
        """
        Geocode address using Nominatim API.

        Args:
            address: Address string

        Returns:
            Tuple of (latitude, longitude) or None if not found
        """
        if not address:
            return None

        # Ensure "Lviv" or "Львів" is in the address
        address_with_city = address
        if "lviv" not in address.lower() and "львів" not in address.lower():
            address_with_city = f"{address}, Lviv, Ukraine"

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    GeocodingService.NOMINATIM_URL,
                    params={
                        "q": address_with_city,
                        "format": "json",
                        "limit": 1,
                        "countrycodes": "ua",
                    },
                    headers={"User-Agent": "FoodDeliveryApp/1.0"},
                )

                if response.status_code == 200:
                    results = response.json()
                    if results and len(results) > 0:
                        result = results[0]
                        lat = float(result["lat"])
                        lon = float(result["lon"])

                        # Verify it's within Lviv bounds
                        if GeocodingService.is_valid_lviv_coordinates(
                            lat, lon
                        ):
                            return (lat, lon)

        except Exception as e:
            print(f"Nominatim geocoding error: {e}")

        return None

    @staticmethod
    async def get_route(
        start_lat: float,
        start_lon: float,
        end_lat: float,
        end_lon: float,
    ) -> Optional[list[Tuple[float, float]]]:
        """
        Get actual road route between two points using Valhalla API.

        Args:
            start_lat: Starting latitude
            start_lon: Starting longitude
            end_lat: Ending latitude
            end_lon: Ending longitude

        Returns:
            List of (latitude, longitude) tuples following actual roads,
            or None if routing fails
        """
        try:
            # Valhalla request format
            request_data = {
                "locations": [
                    {"lat": start_lat, "lon": start_lon},
                    {"lat": end_lat, "lon": end_lon},
                ],
                "costing": "auto",
                "directions_options": {"units": "kilometers"},
            }

            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(
                    GeocodingService.VALHALLA_URL,
                    json=request_data,
                    headers={"Content-Type": "application/json"},
                )

                if response.status_code == 200:
                    data = response.json()
                    if data.get("trip") and data["trip"].get("legs"):
                        # Extract shape (encoded polyline)
                        shape = data["trip"]["legs"][0]["shape"]

                        # Decode Valhalla polyline
                        route_points = (
                            GeocodingService._decode_valhalla_polyline(shape)
                        )
                        return route_points
                else:
                    print(
                        f"Valhalla routing error: "
                        f"Status {response.status_code}, "
                        f"Response: {response.text[:200]}"
                    )

        except Exception as e:
            print(f"Valhalla routing error: {e}")

        return None

    @staticmethod
    def _decode_valhalla_polyline(
        encoded: str, precision: int = 6
    ) -> list[Tuple[float, float]]:
        """Decode Valhalla encoded polyline to list of coordinates."""
        coordinates = []
        index = 0
        lat = 0
        lng = 0
        precision_factor = 10**precision

        while index < len(encoded):
            # Decode latitude
            result = 0
            shift = 0
            while True:
                b = ord(encoded[index]) - 63
                index += 1
                result |= (b & 0x1F) << shift
                shift += 5
                if b < 0x20:
                    break

            lat += ~(result >> 1) if (result & 1) else (result >> 1)

            # Decode longitude
            result = 0
            shift = 0
            while True:
                b = ord(encoded[index]) - 63
                index += 1
                result |= (b & 0x1F) << shift
                shift += 5
                if b < 0x20:
                    break

            lng += ~(result >> 1) if (result & 1) else (result >> 1)

            coordinates.append(
                (lat / precision_factor, lng / precision_factor)
            )

        return coordinates

    @staticmethod
    def is_valid_lviv_coordinates(lat: float, lon: float) -> bool:
        """
        Check if coordinates are within Lviv city bounds.

        Lviv approximate bounds:
        - Latitude: 49.75 to 49.92
        - Longitude: 23.90 to 24.15
        """
        return (49.75 <= lat <= 49.92) and (23.90 <= lon <= 24.15)

    @staticmethod
    def calculate_distance(
        lat1: float, lon1: float, lat2: float, lon2: float
    ) -> float:
        """
        Calculate distance between two coordinates in kilometers.
        Using simple Haversine formula.
        """
        from math import radians, sin, cos, sqrt, atan2

        R = 6371  # Earth's radius in kilometers

        lat1_rad = radians(lat1)
        lat2_rad = radians(lat2)
        delta_lat = radians(lat2 - lat1)
        delta_lon = radians(lon2 - lon1)

        a = (
            sin(delta_lat / 2) ** 2
            + cos(lat1_rad) * cos(lat2_rad) * sin(delta_lon / 2) ** 2
        )
        c = 2 * atan2(sqrt(a), sqrt(1 - a))

        return R * c
