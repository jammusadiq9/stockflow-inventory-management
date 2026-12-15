from database import products_collection
from fastapi import HTTPException, status
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime, timezone



# steralize id
def steralize_product(product):
    product["id"] = str(product["_id"])
    del product["_id"]
    return product

def steralize_products(products):
    return [steralize_product(product) for product in products]


# create roduct
def create_product_service(data: dict):

    data["created_at"] = datetime.now(timezone.utc)

    result = products_collection.insert_one(data)

    return {
        "id": str(result.inserted_id),
        "name": data["name"],
        "description": data["description"],
        "price": data["price"],
        "quantity": data["quantity"],
        "category": data["category"]
    }

# get all product

def get_all_products_service(
    search=None,
    category=None,
    page=1,
    limit=5,
    sort_by="created_at",
    order="desc"
):
    query = {}

    # Search by product name
    if search:
        query["name"] = {
            "$regex": search,
            "$options": "i"
        }

    # Filter by category
    if category:
        query["category"] = category

    # Sorting
    sort_order = -1 if order == "desc" else 1

    # Pagination
    skip = (page - 1) * limit

    total_products = products_collection.count_documents(query)

    products = products_collection.find(query).sort(
        sort_by,
        sort_order
    ).skip(skip).limit(limit)

    return {
        "total_products": total_products,
        "total_pages": (total_products + limit - 1) // limit,
        "current_page": page,
        "limit": limit,
        "products": steralize_products(products)
    }


# getby id 

def get_product_service(product_id: str):
    try:
        result = products_collection.find_one({
            "_id": ObjectId(product_id)
        })
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid product ID"
        )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return steralize_product(result)

# update data

# Update Product
def update_product_service(product_id: str, user_data: dict):

    try:
        result = products_collection.update_one(
            {"_id": ObjectId(product_id)},
            {"$set": user_data}
        )

    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid product ID"
        )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    updated_product = products_collection.find_one({
        "_id": ObjectId(product_id)
    })

    return steralize_product(updated_product)

# delete produt
def delete_product_service(product_id: str):
    try:
        result=products_collection.delete_one({"_id":ObjectId(product_id)})
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="id is invclaid"
        )    

    if result.deleted_count == 0:
        raise HTTPException(
        status_code=404,
        detail="Product not found"
    )

    return{
        "message":"succesfully deleted"
    }


# uipdate stock 
def update_stock_service(product_id, quantity):
    try:
        obj_id = ObjectId(product_id)
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid product ID"
        )

    product = products_collection.find_one({"_id": obj_id})

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    result = products_collection.update_one(
        {"_id": obj_id},
        {"$set": {"quantity": quantity}}
    )

    if result.modified_count == 0 and product["quantity"] != quantity:
        raise HTTPException(
            status_code=400,
            detail="Stock update failed"
        )

    return {
        "message": "Stock updated successfully",
        "product_id": product_id,
        "old_quantity": product["quantity"],
        "new_quantity": quantity
    }
