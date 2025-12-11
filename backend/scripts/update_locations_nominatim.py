"""
Update customer locations using Nominatim API for accurate geocoding.
"""

import asyncio
from sqlalchemy import text
from app.db.base import engine
from app.services.geocoding_service import GeocodingService


async def update_locations():
    """Update customer and courier locations using Nominatim API."""
    geocoding_service = GeocodingService()

    async with engine.begin() as conn:
        # Get all orders
        result = await conn.execute(
            text(
                "SELECT id, customer_id, restaurant_id, delivery_address "
                "FROM orders"
            )
        )
        orders = result.fetchall()

        print(f"Found {len(orders)} orders to process\n")

        for order in orders:
            order_id, customer_id, restaurant_id, delivery_address = order
            print(f"Order #{order_id}: {delivery_address}")

            # Geocode using Nominatim API
            coords = await geocoding_service.geocode_with_nominatim(
                delivery_address
            )

            if coords:
                lat, lon = coords
                print(f"  → Geocoded to: ({lat:.6f}, {lon:.6f})")

                # Update customer location
                await conn.execute(
                    text(
                        """
                        UPDATE users
                        SET address = :address,
                            latitude = :lat,
                            longitude = :lon
                        WHERE id = :user_id
                    """
                    ),
                    {
                        "address": delivery_address,
                        "lat": lat,
                        "lon": lon,
                        "user_id": customer_id,
                    },
                )
                print("  ✓ Updated customer location")

                # Get restaurant location
                rest_result = await conn.execute(
                    text(
                        "SELECT address, latitude, longitude "
                        "FROM restaurants WHERE id = :id"
                    ),
                    {"id": restaurant_id},
                )
                restaurant = rest_result.fetchone()

                if restaurant:
                    rest_address, rest_lat, rest_lon = restaurant

                    # Update courier position to restaurant location
                    await conn.execute(
                        text(
                            """
                            UPDATE deliveries
                            SET current_location = :location,
                                current_latitude = :lat,
                                current_longitude = :lon
                            WHERE order_id = :order_id
                        """
                        ),
                        {
                            "location": rest_address,
                            "lat": rest_lat,
                            "lon": rest_lon,
                            "order_id": order_id,
                        },
                    )
                    print("  ✓ Set courier at restaurant\n")
            else:
                print("  ✗ Could not geocode\n")

    print("✅ All locations updated with Nominatim geocoding!")


if __name__ == "__main__":
    print("Updating customer locations using Nominatim API...\n")
    asyncio.run(update_locations())
