import sys
from sqlalchemy import create_engine, MetaData, text
from sqlalchemy.orm import sessionmaker

# Import Base to access metadata
from app.models.models import Base

LOCAL_URL = "sqlite:///backend/restaurant.db"
CLOUD_URL = "sqlitecloud://cr9g526avz.g3.sqlite.cloud:8860/restaurant?apikey=k5xija3JYSghtpq2YDd6ZzncsX8GqWzQHmoJcibjJc4"

def migrate():
    local_engine = create_engine(LOCAL_URL)
    cloud_engine = create_engine(CLOUD_URL)

    # 1. Create all schemas on cloud
    print("Initializing schemas on SQLite Cloud...")
    Base.metadata.create_all(bind=cloud_engine)
    print("Schemas successfully created!")

    # Reflect local tables
    metadata = MetaData()
    metadata.reflect(bind=local_engine)

    # sessions
    LocalSession = sessionmaker(bind=local_engine)
    CloudSession = sessionmaker(bind=cloud_engine)

    local_session = LocalSession()
    cloud_session = CloudSession()

    try:
        # Table dependency order
        tables_order = [
            "users",
            "categories",
            "tables",
            "website_contents",
            "inventory",
            "reservations",
            "customers",
            "menu_items",
            "orders",
            "order_items",
            "invoices",
            "invoice_items"
        ]

        # Clean existing data on SQLite Cloud to prevent conflict
        print("Clearing pre-existing data from SQLite Cloud tables...")
        for table_name in reversed(tables_order):
            if table_name in metadata.tables:
                print(f"  Clearing: {table_name}")
                cloud_session.execute(text(f"DELETE FROM {table_name};"))
        cloud_session.commit()

        # Copy data
        print("Seeding local database records to SQLite Cloud...")
        for table_name in tables_order:
            if table_name not in metadata.tables:
                continue
            table = metadata.tables[table_name]
            
            # Read from local
            rows = local_session.execute(table.select()).fetchall()
            print(f"  Table '{table_name}': read {len(rows)} records.")
            
            if len(rows) == 0:
                continue

            # Prepare insert mapping
            insert_data = []
            for row in rows:
                row_dict = {}
                for column in table.columns:
                    row_dict[column.name] = getattr(row, column.name)
                insert_data.append(row_dict)
            
            # Save to cloud
            cloud_session.execute(table.insert(), insert_data)
            cloud_session.commit()
            print(f"  Table '{table_name}': successfully cloned to cloud.")

        print("\nDATABASE MIGRATION & SEEDING COMPLETED SUCCESSFULLY!")
    except Exception as e:
        print(f"\nERROR: Migration failed: {e}")
        cloud_session.rollback()
        sys.exit(1)
    finally:
        local_session.close()
        cloud_session.close()

if __name__ == "__main__":
    migrate()
