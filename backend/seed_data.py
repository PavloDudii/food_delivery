"""Seed script to populate database with restaurants and menus."""

import asyncio
import sys
from pathlib import Path

# Add the backend directory to Python path
sys.path.insert(0, str(Path(__file__).parent))

from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import AsyncSessionLocal, engine, Base
from app.models.user import User, UserRole
from app.models.restaurant import Restaurant
from app.models.dish import Dish
from app.core.security import get_password_hash
from app.services.geocoding_service import GeocodingService


LVIV_SAMPLE_ADDRESSES = [
    "Prospekt Svobody 1, Lviv, Ukraine",
    "Horodotska Street 155, Lviv, Ukraine",
    "Lychakivska Street 45, Lviv, Ukraine",
    "Stryiska Street 30, Lviv, Ukraine",
    "Kyivska Street 9, Lviv, Ukraine",
    "Shevchenka Street 12, Lviv, Ukraine",
    "Rynok Square 1, Lviv, Ukraine",
    "Kopernyka Street 18, Lviv, Ukraine",
]


# Restaurant and dish data organized by cuisine
CUISINES_DATA = {
    "Italian": {
        "restaurants": [
            {
                "name": "Bella Italia",
                "description": "Authentic Italian cuisine with fresh pasta and wood-fired pizzas",
                "address": "123 Main Street, Downtown",
                "phone": "+1234567890",
                "cuisine_type": "Italian",
                "delivery_fee": 3.50,
                "min_order_amount": 15.00,
                "average_delivery_time": 35,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Margherita Pizza",
                        "description": "Classic pizza with tomato, mozzarella, and basil",
                        "price": 12.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Spaghetti Carbonara",
                        "description": "Creamy pasta with bacon and parmesan",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Lasagna Bolognese",
                        "description": "Layered pasta with meat sauce and bechamel",
                        "price": 15.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Caprese Salad",
                        "description": "Fresh mozzarella, tomatoes, and basil",
                        "price": 8.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Bruschetta",
                        "description": "Toasted bread with tomatoes and garlic",
                        "price": 6.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Tiramisu",
                        "description": "Classic Italian coffee-flavored dessert",
                        "price": 6.99,
                        "category": "DESSERT",
                    },
                    {
                        "name": "Panna Cotta",
                        "description": "Creamy vanilla dessert with berry sauce",
                        "price": 5.99,
                        "category": "DESSERT",
                    },
                    {
                        "name": "Italian Lemonade",
                        "description": "Fresh squeezed lemon with sparkling water",
                        "price": 3.99,
                        "category": "BEVERAGE",
                    },
                ],
            },
            {
                "name": "Pasta Paradise",
                "description": "Fresh handmade pasta daily",
                "address": "456 Oak Avenue, City Center",
                "phone": "+1234567891",
                "cuisine_type": "Italian",
                "delivery_fee": 2.99,
                "min_order_amount": 12.00,
                "average_delivery_time": 30,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Fettuccine Alfredo",
                        "description": "Rich cream sauce with parmesan cheese",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Penne Arrabbiata",
                        "description": "Spicy tomato sauce with garlic and chili",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Ravioli Ricotta",
                        "description": "Cheese-filled pasta with sage butter",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Minestrone Soup",
                        "description": "Traditional Italian vegetable soup",
                        "price": 7.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Garlic Bread",
                        "description": "Toasted bread with garlic butter",
                        "price": 4.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Cannoli",
                        "description": "Crispy shell filled with sweet ricotta",
                        "price": 5.99,
                        "category": "DESSERT",
                    },
                ],
            },
        ]
    },
    "Japanese": {
        "restaurants": [
            {
                "name": "Sakura Sushi",
                "description": "Premium sushi and sashimi",
                "address": "789 Cherry Blossom Lane",
                "phone": "+1234567892",
                "cuisine_type": "Japanese",
                "delivery_fee": 4.00,
                "min_order_amount": 20.00,
                "average_delivery_time": 40,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "California Roll",
                        "description": "Crab, avocado, and cucumber",
                        "price": 9.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Salmon Nigiri",
                        "description": "Fresh salmon on seasoned rice (2 pieces)",
                        "price": 6.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Tuna Sashimi",
                        "description": "Sliced raw tuna (6 pieces)",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Dragon Roll",
                        "description": "Eel, avocado, topped with avocado",
                        "price": 15.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Edamame",
                        "description": "Steamed soybeans with sea salt",
                        "price": 4.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Miso Soup",
                        "description": "Traditional soybean soup",
                        "price": 3.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Gyoza",
                        "description": "Pan-fried dumplings (6 pieces)",
                        "price": 7.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Green Tea Ice Cream",
                        "description": "Traditional Japanese dessert",
                        "price": 5.99,
                        "category": "DESSERT",
                    },
                    {
                        "name": "Mochi",
                        "description": "Sweet rice cake (3 pieces)",
                        "price": 6.99,
                        "category": "DESSERT",
                    },
                ],
            },
            {
                "name": "Tokyo Ramen House",
                "description": "Authentic Japanese ramen and noodles",
                "address": "321 Bamboo Street",
                "phone": "+1234567893",
                "cuisine_type": "Japanese",
                "delivery_fee": 3.50,
                "min_order_amount": 15.00,
                "average_delivery_time": 35,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Tonkotsu Ramen",
                        "description": "Rich pork bone broth with noodles",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Miso Ramen",
                        "description": "Miso-based broth with vegetables",
                        "price": 12.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Spicy Ramen",
                        "description": "Spicy broth with chili oil",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Chicken Teriyaki",
                        "description": "Grilled chicken with teriyaki sauce",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Takoyaki",
                        "description": "Octopus balls (6 pieces)",
                        "price": 8.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Tempura Vegetables",
                        "description": "Lightly battered and fried vegetables",
                        "price": 9.99,
                        "category": "APPETIZER",
                    },
                ],
            },
        ]
    },
    "Mexican": {
        "restaurants": [
            {
                "name": "El Mariachi",
                "description": "Traditional Mexican flavors and tacos",
                "address": "555 Fiesta Boulevard",
                "phone": "+1234567894",
                "cuisine_type": "Mexican",
                "delivery_fee": 2.50,
                "min_order_amount": 10.00,
                "average_delivery_time": 25,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Beef Tacos",
                        "description": "Three tacos with seasoned beef (3 pieces)",
                        "price": 9.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Chicken Burrito",
                        "description": "Large tortilla with chicken, rice, and beans",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Quesadilla",
                        "description": "Grilled tortilla with cheese",
                        "price": 8.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Enchiladas",
                        "description": "Rolled tortillas with sauce (3 pieces)",
                        "price": 12.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Guacamole & Chips",
                        "description": "Fresh avocado dip with tortilla chips",
                        "price": 6.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Nachos Supreme",
                        "description": "Chips with cheese, beans, and toppings",
                        "price": 10.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Churros",
                        "description": "Fried dough with cinnamon sugar (4 pieces)",
                        "price": 5.99,
                        "category": "DESSERT",
                    },
                    {
                        "name": "Horchata",
                        "description": "Sweet rice and cinnamon drink",
                        "price": 3.99,
                        "category": "BEVERAGE",
                    },
                ],
            },
            {
                "name": "Taco Loco",
                "description": "Fresh and fast Mexican street food",
                "address": "777 Salsa Street",
                "phone": "+1234567895",
                "cuisine_type": "Mexican",
                "delivery_fee": 2.00,
                "min_order_amount": 8.00,
                "average_delivery_time": 20,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Fish Tacos",
                        "description": "Grilled fish with cabbage slaw (3 pieces)",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Carnitas Bowl",
                        "description": "Pulled pork with rice and beans",
                        "price": 12.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Vegetarian Burrito",
                        "description": "Beans, rice, vegetables, and cheese",
                        "price": 9.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Elote",
                        "description": "Mexican street corn",
                        "price": 4.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Queso Fundido",
                        "description": "Melted cheese with chorizo",
                        "price": 7.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Flan",
                        "description": "Creamy caramel custard",
                        "price": 5.99,
                        "category": "DESSERT",
                    },
                ],
            },
        ]
    },
    "Chinese": {
        "restaurants": [
            {
                "name": "Golden Dragon",
                "description": "Authentic Cantonese and Szechuan cuisine",
                "address": "888 Dynasty Road",
                "phone": "+1234567896",
                "cuisine_type": "Chinese",
                "delivery_fee": 3.00,
                "min_order_amount": 15.00,
                "average_delivery_time": 30,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Sweet & Sour Chicken",
                        "description": "Crispy chicken with tangy sauce",
                        "price": 12.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Kung Pao Beef",
                        "description": "Spicy beef with peanuts",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Fried Rice",
                        "description": "Wok-fried rice with vegetables and egg",
                        "price": 9.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Chow Mein",
                        "description": "Stir-fried noodles with vegetables",
                        "price": 10.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Spring Rolls",
                        "description": "Crispy vegetable rolls (4 pieces)",
                        "price": 5.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Dumplings",
                        "description": "Steamed or fried (6 pieces)",
                        "price": 7.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Hot & Sour Soup",
                        "description": "Spicy and tangy soup",
                        "price": 4.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Fortune Cookies",
                        "description": "Traditional dessert (3 pieces)",
                        "price": 2.99,
                        "category": "DESSERT",
                    },
                ],
            },
            {
                "name": "Panda Express",
                "description": "Fast and delicious Chinese-American food",
                "address": "999 Bamboo Avenue",
                "phone": "+1234567897",
                "cuisine_type": "Chinese",
                "delivery_fee": 2.50,
                "min_order_amount": 12.00,
                "average_delivery_time": 25,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Orange Chicken",
                        "description": "Crispy chicken in orange sauce",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Beijing Beef",
                        "description": "Crispy beef with sweet sauce",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Broccoli Beef",
                        "description": "Tender beef with broccoli",
                        "price": 12.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Egg Rolls",
                        "description": "Crispy rolls with filling (2 pieces)",
                        "price": 4.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Crab Rangoon",
                        "description": "Cream cheese wontons (4 pieces)",
                        "price": 6.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Almond Cookies",
                        "description": "Traditional Chinese cookies (4 pieces)",
                        "price": 3.99,
                        "category": "DESSERT",
                    },
                ],
            },
        ]
    },
    "Indian": {
        "restaurants": [
            {
                "name": "Taj Mahal Palace",
                "description": "Royal Indian cuisine with authentic spices",
                "address": "111 Curry Lane",
                "phone": "+1234567898",
                "cuisine_type": "Indian",
                "delivery_fee": 3.50,
                "min_order_amount": 18.00,
                "average_delivery_time": 40,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Butter Chicken",
                        "description": "Creamy tomato curry with tender chicken",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Chicken Tikka Masala",
                        "description": "Spiced chicken in creamy sauce",
                        "price": 15.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Palak Paneer",
                        "description": "Spinach curry with cottage cheese",
                        "price": 12.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Biryani",
                        "description": "Aromatic rice with spices and meat",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Samosas",
                        "description": "Crispy pastry with potato filling (2 pieces)",
                        "price": 5.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Naan Bread",
                        "description": "Soft flatbread baked in tandoor",
                        "price": 3.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Mango Lassi",
                        "description": "Sweet mango yogurt drink",
                        "price": 4.99,
                        "category": "BEVERAGE",
                    },
                    {
                        "name": "Gulab Jamun",
                        "description": "Sweet milk dumplings in syrup (3 pieces)",
                        "price": 5.99,
                        "category": "DESSERT",
                    },
                ],
            },
            {
                "name": "Spice Route",
                "description": "Modern Indian street food and curries",
                "address": "222 Masala Street",
                "phone": "+1234567899",
                "cuisine_type": "Indian",
                "delivery_fee": 3.00,
                "min_order_amount": 15.00,
                "average_delivery_time": 35,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Chicken Curry",
                        "description": "Traditional curry with aromatic spices",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Lamb Vindaloo",
                        "description": "Spicy lamb curry",
                        "price": 16.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Dal Tadka",
                        "description": "Lentil curry with tempered spices",
                        "price": 10.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Pakoras",
                        "description": "Vegetable fritters (6 pieces)",
                        "price": 6.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Paneer Tikka",
                        "description": "Grilled cottage cheese cubes",
                        "price": 8.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Kheer",
                        "description": "Rice pudding with cardamom",
                        "price": 4.99,
                        "category": "DESSERT",
                    },
                ],
            },
        ]
    },
    "Ukrainian": {
        "restaurants": [
            {
                "name": "Kyiv Kitchen",
                "description": "Traditional Ukrainian home cooking and hearty dishes",
                "cuisine_type": "Ukrainian",
                "delivery_fee": 3.00,
                "min_order_amount": 12.00,
                "average_delivery_time": 35,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Borsch",
                        "description": "Traditional beetroot soup with sour cream",
                        "price": 8.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Varenyky",
                        "description": "Dumplings with potato and cheese (8 pieces)",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Holubtsi",
                        "description": "Cabbage rolls with meat and rice",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Chicken Kyiv",
                        "description": "Breaded chicken with garlic butter",
                        "price": 15.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Salo with Bread",
                        "description": "Cured pork fat with rye bread",
                        "price": 7.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Pickles",
                        "description": "Assorted pickled cucumbers and tomatoes",
                        "price": 6.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Syrniki",
                        "description": "Cottage cheese pancakes with sour cream",
                        "price": 7.99,
                        "category": "DESSERT",
                    },
                    {
                        "name": "Kompot",
                        "description": "Traditional fruit drink",
                        "price": 3.99,
                        "category": "BEVERAGE",
                    },
                ],
            },
            {
                "name": "Lviv Bakery",
                "description": "Fresh Ukrainian baked goods and traditional meals",
                "cuisine_type": "Ukrainian",
                "delivery_fee": 2.50,
                "min_order_amount": 10.00,
                "average_delivery_time": 30,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Deruny",
                        "description": "Potato pancakes with sour cream",
                        "price": 9.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Banosh",
                        "description": "Cornmeal porridge with cheese",
                        "price": 10.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Kutia",
                        "description": "Sweet grain pudding",
                        "price": 6.99,
                        "category": "DESSERT",
                    },
                    {
                        "name": "Pampushky",
                        "description": "Garlic bread rolls (4 pieces)",
                        "price": 5.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Pickled Vegetables",
                        "description": "Assorted pickled vegetables",
                        "price": 6.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Medivnyk",
                        "description": "Honey cake",
                        "price": 7.99,
                        "category": "DESSERT",
                    },
                ],
            },
        ]
    },
    "American": {
        "restaurants": [
            {
                "name": "Route 66 Diner",
                "description": "Classic American comfort food and burgers",
                "cuisine_type": "American",
                "delivery_fee": 3.50,
                "min_order_amount": 15.00,
                "average_delivery_time": 30,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Classic Burger",
                        "description": "Beef patty with lettuce, tomato, and cheese",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "BBQ Ribs",
                        "description": "Slow-cooked pork ribs with BBQ sauce",
                        "price": 18.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Mac & Cheese",
                        "description": "Creamy macaroni and cheese",
                        "price": 9.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Buffalo Wings",
                        "description": "Spicy chicken wings (8 pieces)",
                        "price": 12.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Loaded Fries",
                        "description": "Fries with cheese, bacon, and sour cream",
                        "price": 8.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Onion Rings",
                        "description": "Crispy fried onion rings",
                        "price": 6.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Apple Pie",
                        "description": "Classic American apple pie",
                        "price": 6.99,
                        "category": "DESSERT",
                    },
                    {
                        "name": "Milkshake",
                        "description": "Vanilla, chocolate, or strawberry",
                        "price": 5.99,
                        "category": "BEVERAGE",
                    },
                ],
            },
            {
                "name": "Southern Kitchen",
                "description": "Southern-style cooking and soul food",
                "cuisine_type": "American",
                "delivery_fee": 3.00,
                "min_order_amount": 12.00,
                "average_delivery_time": 35,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Fried Chicken",
                        "description": "Crispy southern fried chicken (3 pieces)",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Pulled Pork Sandwich",
                        "description": "Slow-cooked pork with coleslaw",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Jambalaya",
                        "description": "Spicy rice with sausage and shrimp",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Cornbread",
                        "description": "Sweet southern cornbread",
                        "price": 4.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Collard Greens",
                        "description": "Southern-style greens",
                        "price": 5.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Pecan Pie",
                        "description": "Sweet pecan pie slice",
                        "price": 7.99,
                        "category": "DESSERT",
                    },
                ],
            },
        ]
    },
    "Thai": {
        "restaurants": [
            {
                "name": "Bangkok Street Food",
                "description": "Authentic Thai street food and curries",
                "cuisine_type": "Thai",
                "delivery_fee": 3.50,
                "min_order_amount": 15.00,
                "average_delivery_time": 35,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Pad Thai",
                        "description": "Stir-fried rice noodles with shrimp",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Green Curry",
                        "description": "Spicy green curry with chicken",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Tom Yum Soup",
                        "description": "Spicy and sour soup with shrimp",
                        "price": 11.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Massaman Curry",
                        "description": "Mild curry with peanuts and potatoes",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Spring Rolls",
                        "description": "Fresh vegetable spring rolls (4 pieces)",
                        "price": 7.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Satay Chicken",
                        "description": "Grilled chicken skewers with peanut sauce (4 pieces)",
                        "price": 9.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Mango Sticky Rice",
                        "description": "Sweet sticky rice with fresh mango",
                        "price": 7.99,
                        "category": "DESSERT",
                    },
                    {
                        "name": "Thai Iced Tea",
                        "description": "Sweet and creamy Thai tea",
                        "price": 4.99,
                        "category": "BEVERAGE",
                    },
                ],
            },
            {
                "name": "Chiang Mai Kitchen",
                "description": "Northern Thai specialties and traditional dishes",
                "cuisine_type": "Thai",
                "delivery_fee": 3.00,
                "min_order_amount": 12.00,
                "average_delivery_time": 30,
                "rating": 0.0,
                "dishes": [
                    {
                        "name": "Khao Soi",
                        "description": "Northern Thai curry noodle soup",
                        "price": 13.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Larb Gai",
                        "description": "Spicy chicken salad with herbs",
                        "price": 12.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Som Tam",
                        "description": "Spicy green papaya salad",
                        "price": 9.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Thai Basil Beef",
                        "description": "Stir-fried beef with holy basil",
                        "price": 14.99,
                        "category": "MAIN_COURSE",
                    },
                    {
                        "name": "Fish Cakes",
                        "description": "Thai fish cakes (4 pieces)",
                        "price": 8.99,
                        "category": "APPETIZER",
                    },
                    {
                        "name": "Coconut Ice Cream",
                        "description": "Homemade coconut ice cream",
                        "price": 6.99,
                        "category": "DESSERT",
                    },
                ],
            },
        ]
    },
}


async def create_restaurant_owner(
    session: AsyncSession, username: str, email: str
) -> User:
    """Create a restaurant owner user."""
    user = User(
        username=username,
        email=email,
        hashed_password=get_password_hash("password123"),
        role=UserRole.RESTAURANT_OWNER,
        full_name=f"{username.title()} Owner",
        phone="+1234567890",
        is_active=True,
    )
    session.add(user)
    await session.flush()
    return user


async def create_test_customers(session: AsyncSession):
    """Create test customer users with various loyalty points."""
    test_customers = [
        {
            "username": "john_customer",
            "email": "john@customer.com",
            "full_name": "John Customer",
            "loyalty_points": 75.0,  # Enough for 50-point discount, not enough for premium
            "is_premium": False,
        },
        {
            "username": "jane_customer",
            "email": "jane@customer.com",
            "full_name": "Jane Customer",
            "loyalty_points": 150.0,  # Has enough for premium and more
            "is_premium": False,
        },
        {
            "username": "premium_customer",
            "email": "premium@customer.com",
            "full_name": "Premium Customer",
            "loyalty_points": 25.0,
            "is_premium": True,  # Already has premium
        },
    ]

    created_customers = []
    for customer_data in test_customers:
        customer = User(
            username=customer_data["username"],
            email=customer_data["email"],
            hashed_password=get_password_hash("password123"),
            role=UserRole.CUSTOMER,
            full_name=customer_data["full_name"],
            phone="+1234567890",
            loyalty_points=customer_data["loyalty_points"],
            is_premium=customer_data["is_premium"],
            is_active=True,
        )
        session.add(customer)
        await session.flush()
        created_customers.append(customer)
        print(
            f"  👤 Created customer: {customer.username} (Points: {customer.loyalty_points}, Premium: {customer.is_premium})"
        )

    return created_customers


async def create_tables():
    """Create all database tables."""
    print("📋 Creating database tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created successfully!")


async def seed_database():
    """Seed the database with restaurants and dishes."""
    print("🌱 Starting database seeding...")

    async with AsyncSessionLocal() as session:
        try:
            # Check if database already has data
            from sqlalchemy import select

            result = await session.execute(select(Restaurant))
            existing_restaurants = result.scalars().all()

            if len(existing_restaurants) > 0:
                print(
                    f"✅ Database already has {len(existing_restaurants)} restaurants. Skipping seed."
                )
                return
            # Create restaurant owners and their restaurants
            restaurant_count = 0
            dish_count = 0
            geocode_cache = {}

            for cuisine_name, cuisine_data in CUISINES_DATA.items():
                print(f"\n📍 Seeding {cuisine_name} restaurants...")

                for idx, restaurant_data in enumerate(
                    cuisine_data["restaurants"]
                ):
                    # Create owner for this restaurant
                    owner_username = f"{restaurant_data['name'].lower().replace(' ', '_')}_owner"
                    owner_email = f"{owner_username}@fooddash.com"

                    owner = await create_restaurant_owner(
                        session, owner_username, owner_email
                    )
                    print(f"  👤 Created owner: {owner.username}")

                    # Create restaurant with geocoded coordinates
                    sample_address = LVIV_SAMPLE_ADDRESSES[
                        restaurant_count % len(LVIV_SAMPLE_ADDRESSES)
                    ]
                    if sample_address not in geocode_cache:
                        geocode_cache[sample_address] = (
                            await GeocodingService.geocode_with_nominatim(
                                sample_address
                            )
                        )
                    coords = geocode_cache[sample_address]
                    if coords:
                        lat, lon = coords
                        print(
                            f"  📍 Geocoded address: ({lat:.6f}, {lon:.6f})"
                        )
                    else:
                        lat, lon = (None, None)
                        print(
                            "  ⚠️ Could not geocode address; "
                            "coordinates will be empty"
                        )

                    restaurant = Restaurant(
                        owner_id=owner.id,
                        name=restaurant_data["name"],
                        description=restaurant_data["description"],
                        cuisine_type=restaurant_data["cuisine_type"],
                        address=sample_address,
                        latitude=lat,
                        longitude=lon,
                        delivery_fee=restaurant_data["delivery_fee"],
                        min_order_amount=restaurant_data["min_order_amount"],
                        average_delivery_time=restaurant_data[
                            "average_delivery_time"
                        ],
                        rating=restaurant_data["rating"],
                        is_active=True,
                        is_accepting_orders=True,
                    )
                    session.add(restaurant)
                    await session.flush()
                    restaurant_count += 1
                    print(
                        f"  🏪 Created restaurant: {restaurant.name} at {sample_address}"
                    )

                    # Create dishes for this restaurant
                    for dish_data in restaurant_data["dishes"]:
                        dish = Dish(
                            restaurant_id=restaurant.id,
                            name=dish_data["name"],
                            description=dish_data["description"],
                            price=dish_data["price"],
                            category=dish_data["category"],
                            is_available=True,
                        )
                        session.add(dish)
                        dish_count += 1

                    print(
                        f"    ✅ Added {len(restaurant_data['dishes'])} dishes"
                    )

            # Commit all changes
            await session.commit()

            print("\n✨ Seeding completed successfully!")
            print("📊 Summary:")
            print(f"   - Cuisines: {len(CUISINES_DATA)}")
            print(f"   - Restaurants: {restaurant_count}")
            print(f"   - Dishes: {dish_count}")
            print(f"   - Restaurant owners: {restaurant_count}")
            print("\n🔐 All restaurant owners have password: password123")

        except Exception as e:
            await session.rollback()
            print(f"\n❌ Error seeding database: {e}")
            raise


async def main():
    """Main function to run seeding."""
    print("=" * 60)
    print("FoodDash Database Seeding Script")
    print("=" * 60)

    try:
        # Create tables first
        await create_tables()

        # Then seed data
        await seed_database()

        print("\n" + "=" * 60)
        print("✅ Seeding process completed!")
        print("=" * 60)
    except Exception as e:
        print(f"\n❌ Fatal error: {e}")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
