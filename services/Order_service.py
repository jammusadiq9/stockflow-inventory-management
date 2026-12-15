from fastapi import HTTPException, status
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime, timezone
from uuid import uuid4
import re
import math
from database import orders_collection, products_collection


# Serialize single order
def steralize_order(order):
    order["id"] = str(order["_id"])
    del order["_id"]
    return order


# Serialize all orders
def steralize_orders(orders):
    return [steralize_order(order) for order in orders]



# Restore Stock
def restore_stock(stock_updates):
    for product_id, quantity in stock_updates:
        products_collection.update_one(
            {"_id": product_id},
            {"$inc": {"quantity": quantity}}
        )


# Create Order
def create_order_service(data: dict, user_id: str):

    stock_updates = []
    order_items = []
    check_ids = set()

    try:
        for item in data["items"]:

            # Check product ID
            try:
                product_id = ObjectId(item["product_id"])
            except InvalidId:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid ID"
                )

            # Check duplication
            if product_id in check_ids:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Product already exists"
                )

            check_ids.add(product_id)

            # Find product
            product = products_collection.find_one(
                {"_id": product_id}
            )

            if product is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Product not found"
                )

            # Customer requested quantity
            quantity = item["quantity"]

            # Check and reduce stock
            stock_result = products_collection.update_one(
                {
                    "_id": product_id,
                    "quantity": {"$gte": quantity}
                },
                {
                    "$inc": {"quantity": -quantity}
                }
            )

            if stock_result.matched_count == 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for {product['name']}"
                )

            # Save stock update for rollback
            stock_updates.append((product_id, quantity))

            # Calculate price
            unit_price = product["price"]
            subtotal = unit_price * quantity

            # Add product to order items
            order_items.append({
                "product_id": str(product_id),
                "product_name": product["name"],
                "quantity": quantity,
                "unit_price": unit_price,
                "subtotal": subtotal
            })

        # Calculate total amount
        total_amount = sum(
            item["subtotal"] for item in order_items
        )

        # Current timestamp
        current_time = datetime.now(timezone.utc)
        # Prepare order data
        order_data = {
            "order_number": f"ORD-{uuid4().hex[:10].upper()}",
            "customer_name": data["customer_name"],
            "customer_email": data["customer_email"],
            "customer_phone": data["customer_phone"],
            "shipping_address": data["shipping_address"],
            "items": order_items,
            "total_amount": total_amount,
            "status": "Pending",
            "created_by": user_id,
            "created_at": current_time,
            "updated_at": current_time
        }

        # Insert order into MongoDB
        result = orders_collection.insert_one(order_data)

        order_data["_id"] = result.inserted_id

        return steralize_order(order_data)

    except HTTPException:
        restore_stock(stock_updates)
        raise

    except Exception:
        restore_stock(stock_updates)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create order"
        )



# Get all orders



# Get Orders with Pagination
def get_all_orders_service(
    user_id=None,
    role=None,
    page=1,
    limit=20,
    search=None,
    status_filter=None
):

    # Admin sees all orders, staff sees own orders
    if role == "admin":
        query = {}
    else:
        query = {"created_by": user_id}

    # Search filter
    if search:
        query["$or"] = [
            {"order_number": {"$regex": re.escape(search), "$options": "i"}},
            {"customer_name": {"$regex": re.escape(search), "$options": "i"}},
            {"customer_email": {"$regex": re.escape(search), "$options": "i"}}
        ]

    # Status filter
    if status_filter:
        query["status"] = status_filter

    # Total matching orders
    total_orders = orders_collection.count_documents(query)

    # Pagination calculation
    skip = (page - 1) * limit

    # Fetch only current page orders
    orders = orders_collection.find(query).sort(
        "created_at", -1
    ).skip(skip).limit(limit)

    serialized_orders = [
        steralize_order(order) for order in orders
    ]

    total_pages = math.ceil(total_orders / limit) if total_orders else 0

    return {
        "orders": serialized_orders,
        "total": total_orders,
        "page": page,
        "limit": limit,
        "total_pages": total_pages
    }


# Get order by ID
def get_order_service(order_id, user_id=None, role=None):
    try:
        object_id = ObjectId(order_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid order ID")

    query = {"_id": object_id}

    if role != "admin":
        query["created_by"] = user_id

    order = orders_collection.find_one(query)

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    return steralize_order(order)


# Update order details

# Update order details
def update_order_service(order_id: str, order_data: dict, user_id: str, role: str):

    if not order_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided"
        )

    try:
        object_id = ObjectId(order_id)
    except InvalidId:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order ID"
        )

    query = {"_id": object_id}

    if role != "admin":
        query["created_by"] = user_id

    result = orders_collection.update_one(
        query,
        {
            "$set": {
                **order_data,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    updated_order = orders_collection.find_one(query)

    return steralize_order(updated_order)



# Update order status
def update_order_status_service(order_id: str, new_status: str):

    allowed_statuses = [
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered"
    ]

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order status"
        )

    try:
        result = orders_collection.update_one(
            {"_id": ObjectId(order_id)},
            {
                "$set": {
                    "status": new_status,
                    "updated_at": datetime.now(timezone.utc)
                }
            }
        )

    except InvalidId:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order ID"
        )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    updated_order = orders_collection.find_one({
        "_id": ObjectId(order_id)
    })

    return steralize_order(updated_order)

# Cancel order
def cancel_order_service(order_id: str):

    try:
        order = orders_collection.find_one({
            "_id": ObjectId(order_id)
        })

    except InvalidId:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order ID"
        )

    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    if order["status"] == "Cancelled":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Order is already cancelled"
        )

    if order["status"] in ["Shipped", "Delivered"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Shipped or delivered orders cannot be cancelled"
        )

    old_status = order["status"]
    current_time = datetime.now(timezone.utc)

    # Change status first to prevent repeated cancellation
    result = orders_collection.update_one(
        {
            "_id": order["_id"],
            "status": old_status
        },
        {
            "$set": {
                "status": "Cancelled",
                "updated_at": current_time
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Order status has changed. Please try again."
        )

    restored_products = []

    try:
        # Restore product stock
        for item in order["items"]:

            product_id = ObjectId(item["product_id"])
            quantity = item["quantity"]

            stock_result = products_collection.update_one(
                {"_id": product_id},
                {"$inc": {"quantity": quantity}}
            )

            if stock_result.matched_count == 0:
                raise Exception("Product not found while restoring stock")

            restored_products.append((product_id, quantity))

    except Exception:
        # Reverse any stock already restored
        for product_id, quantity in restored_products:
            products_collection.update_one(
                {"_id": product_id},
                {"$inc": {"quantity": -quantity}}
            )

        # Restore previous order status
        orders_collection.update_one(
            {"_id": order["_id"], "status": "Cancelled"},
            {
                "$set": {
                    "status": old_status,
                    "updated_at": datetime.now(timezone.utc)
                }
            }
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to restore stock. Order cancellation rolled back."
        )

    updated_order = orders_collection.find_one({
        "_id": order["_id"]
    })

    return steralize_order(updated_order)