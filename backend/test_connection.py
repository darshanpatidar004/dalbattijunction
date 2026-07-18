import sys
from sqlalchemy import create_engine

CLOUD_URL = "sqlitecloud://cr9g526avz.g3.sqlite.cloud:8860/restaurant?apikey=k5xija3JYSghtpq2YDd6ZzncsX8GqWzQHmoJcibjJc4"

try:
    print("Testing connection to SQLite Cloud...")
    engine = create_engine(CLOUD_URL)
    connection = engine.connect()
    print("SUCCESS: Connection to SQLite Cloud is working!")
    connection.close()
except Exception as e:
    print(f"FAILED: Connection error: {e}")
    sys.exit(1)
