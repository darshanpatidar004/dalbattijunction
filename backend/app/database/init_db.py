from sqlalchemy.orm import Session
from backend.app.database.connection import engine, Base
from backend.app.models.models import User, Category, MenuItem, Table, WebsiteContent, InventoryItem, Reservation
from backend.app.utils.auth import get_password_hash
import json

from sqlalchemy import text

def init_db(db: Session):
    # Create all tables (fallback in case alembic isn't run, SQLite handles this easily)
    Base.metadata.create_all(bind=engine)

    # Migrate: add members column if missing in reservations table
    try:
        db.execute(text("ALTER TABLE reservations ADD COLUMN members INTEGER DEFAULT 1;"))
        db.commit()
    except Exception:
        pass

    # 1. Seed Users
    if db.query(User).count() == 0:
        users = [
            User(
                name="Super Admin",
                email="admin@dalbatti.com",
                password_hash=get_password_hash("admin123"),
                role="Super Admin",
                is_active=True
            ),
            User(
                name="Restaurant Manager",
                email="manager@dalbatti.com",
                password_hash=get_password_hash("manager123"),
                role="Manager",
                is_active=True
            ),
            User(
                name="Cashier Staff",
                email="cashier@dalbatti.com",
                password_hash=get_password_hash("cashier123"),
                role="Cashier",
                is_active=True
            )
        ]
        db.add_all(users)
        db.commit()

    # 2. Seed Tables
    if db.query(Table).count() == 0:
        tables = [
            Table(number="Table 1", capacity=2, status="Available"),
            Table(number="Table 2", capacity=4, status="Available"),
            Table(number="Table 3", capacity=4, status="Available"),
            Table(number="Table 4", capacity=6, status="Available"),
            Table(number="Table 5", capacity=8, status="Available"),
        ]
        db.add_all(tables)
        db.commit()

    # 3. Seed Website Content
    if db.query(WebsiteContent).count() == 0:
        content = [
            WebsiteContent(key="hero_title", value="Welcome to Dal Batti Junction", description="Homepage hero title"),
            WebsiteContent(key="hero_subtitle", value="Authentic Rajasthani Taste & Royal Hospitality", description="Homepage hero subtitle"),
            WebsiteContent(key="restaurant_story", value="Dal Batti Junction was founded to bring the rich, heritage flavors of Rajasthan to your plate. Our chefs use traditional recipes and locally sourced ingredients to create the perfect Dal, Batti, and Churma, cooked with love and served with authentic Desi Ghee.", description="Restaurant story section"),
            WebsiteContent(key="contact_address", value="101, Royal Palace Road, Jaipur, Rajasthan, India", description="Restaurant physical address"),
            WebsiteContent(key="contact_phone", value="+91 98765 43210", description="Restaurant contact phone number"),
            WebsiteContent(key="contact_email", value="info@dalbattijunction.com", description="Restaurant contact email"),
            WebsiteContent(key="opening_hours", value="Mon - Sun: 11:00 AM - 11:00 PM", description="Restaurant opening hours"),
            WebsiteContent(key="social_links", value=json.dumps({
                "facebook": "https://facebook.com/dalbattijunction",
                "instagram": "https://instagram.com/dalbattijunction",
                "twitter": "https://twitter.com/dalbattijunction"
            }), description="Social media links json"),
            WebsiteContent(key="seo_title", value="Dal Batti Junction | Best Rajasthani Restaurant", description="SEO title tag"),
            WebsiteContent(key="seo_description", value="Experience the true taste of Rajasthan at Dal Batti Junction. Serving delicious Dal Batti, Churma, Gatte Ki Sabji, and more.", description="SEO meta description"),
        ]
        db.add_all(content)
        db.commit()

    # 4. Seed Categories
    if db.query(Category).count() == 0:
        starters = Category(name="Starters", description="Appetizers and quick bites")
        mains = Category(name="Main Course", description="Traditional Indian curry and breads")
        specials = Category(name="Rajasthani Specials", description="Authentic local delicacies from Rajasthan")
        beverages = Category(name="Beverages", description="Refreshing drinks and mocktails")
        desserts = Category(name="Desserts", description="Sweet traditional endings")
        
        db.add_all([starters, mains, specials, beverages, desserts])
        db.commit()

        # 5. Seed Menu Items
        menu_items = [
            MenuItem(
                category_id=specials.id,
                name="Dal Batti Churma",
                description="Authentic yellow lentil dal, 2 pieces of baked wheat Batti, and sweet wheat Churma served with Desi Ghee, garlic chutney, and onions.",
                price=250.0,
                image_url="/uploads/dish_1.png",
                is_available=True,
                is_veg=True,
                is_featured=True,
                is_best_seller=True
            ),
            MenuItem(
                category_id=specials.id,
                name="Royal Rajasthani Thali",
                description="A complete feast featuring Dal Batti, Churma, Gatte Ki Sabji, Ker Sangri, Lehsun Ki Chutney, Butter Roti, Rice, Papad, and Butter Milk.",
                price=399.0,
                image_url="/uploads/dish_2.png",
                is_available=True,
                is_veg=True,
                is_featured=True,
                is_best_seller=True
            ),
            MenuItem(
                category_id=starters.id,
                name="Paneer Tikka",
                description="Cottage cheese cubes marinated in spiced yogurt and grilled to perfection in clay-oven tandoor.",
                price=185.0,
                image_url="/uploads/dish_3.png",
                is_available=True,
                is_veg=True,
                is_featured=True,
                is_best_seller=False
            ),
            MenuItem(
                category_id=mains.id,
                name="Shahi Gatte Ki Sabji",
                description="Gram flour dumplings cooked in a rich, spicy, and tangy curd-based gravy, a Rajasthani classic.",
                price=160.0,
                image_url="/uploads/dish_4.png",
                is_available=True,
                is_veg=True,
                is_featured=False,
                is_best_seller=False
            ),
            MenuItem(
                category_id=beverages.id,
                name="Masala Chaas",
                description="Refreshing buttermilk spiced with roasted cumin seeds, mint, coriander, and black salt.",
                price=50.0,
                image_url="/uploads/dish_5.png",
                is_available=True,
                is_veg=True,
                is_featured=False,
                is_best_seller=True
            ),
            MenuItem(
                category_id=desserts.id,
                name="Desi Ghee Moong Dal Halwa",
                description="Rich, warm sweet dish made of yellow lentils slow-cooked in pure Desi Ghee and loaded with dry fruits.",
                price=120.0,
                image_url="/uploads/dish_6.png",
                is_available=True,
                is_veg=True,
                is_featured=False,
                is_best_seller=False
            )
        ]
        db.add_all(menu_items)
        db.commit()

    # 6. Seed Inventory Items
    if db.query(InventoryItem).count() == 0:
        inventory = [
            InventoryItem(name="Wheat Flour (Atta)", quantity=50.0, unit="kg", alert_threshold=10.0, supplier_name="Jaipur Agro Mills", supplier_contact="+91 99999 11111"),
            InventoryItem(name="Desi Ghee", quantity=20.0, unit="ltr", alert_threshold=5.0, supplier_name="Saras Dairy", supplier_contact="+91 99999 22222"),
            InventoryItem(name="Toor Dal", quantity=30.0, unit="kg", alert_threshold=8.0, supplier_name="Jaipur Pulse Traders", supplier_contact="+91 99999 33333"),
            InventoryItem(name="Paneer (Cottage Cheese)", quantity=15.0, unit="kg", alert_threshold=3.0, supplier_name="Saras Dairy", supplier_contact="+91 99999 22222"),
            InventoryItem(name="Sugar", quantity=40.0, unit="kg", alert_threshold=10.0, supplier_name="Jaipur Agro Mills", supplier_contact="+91 99999 11111"),
        ]
        db.add_all(inventory)
        db.commit()

    # 7. Seed Reservations
    if db.query(Reservation).count() == 0:
        reservations = [
            Reservation(
                name="Vikram Singh",
                email="vikram@example.com",
                phone="9876543210",
                subject="Birthday Celebration Booking",
                message="Looking to book a table for 15 people this Friday evening around 7:30 PM. Please call to confirm availability."
            ),
            Reservation(
                name="Ananya Sharma",
                email="ananya@example.com",
                phone="9988776655",
                subject="Family Dinner Reservation",
                message="Would like to reserve a quiet corner table for a family dinner of 6 people tomorrow at 8:00 PM. Prefer veg thali recommendations."
            )
        ]
        db.add_all(reservations)
        db.commit()
