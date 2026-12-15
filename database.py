
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")

client = MongoClient(MONGO_URL)

db = client["inventory_management_db"]

users_collection = db["users"]
products_collection = db["products"]
orders_collection = db["orders"]

client.admin.command("ping")

print("MongoDB Connected Successfully!")
