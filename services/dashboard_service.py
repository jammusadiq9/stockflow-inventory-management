
from database import products_collection, orders_collection
from fastapi import HTTPException


def get_dashboard_stats_service():
    try:
        # Total products
        total_products = products_collection.count_documents({})

        # Low stock products (quantity <= 3)
        low_stock_products = products_collection.count_documents({
            "quantity": {"$lte": 3}
        })

        # Total orders
        total_orders = orders_collection.count_documents({})

        # Orders by status
        pending_orders = orders_collection.count_documents({
            "status": "Pending"
        })

        confirmed_orders = orders_collection.count_documents({
            "status": "Confirmed"
        })

        shipped_orders = orders_collection.count_documents({
            "status": "Shipped"
        })

        delivered_orders = orders_collection.count_documents({
            "status": "Delivered"
        })

        cancelled_orders = orders_collection.count_documents({
            "status": "Cancelled"
        })

        # Total sales (excluding cancelled orders)
        sales_result = list(orders_collection.aggregate([
            {
                "$match": {
                    "status": {"$ne": "Cancelled"}
                }
            },
            {
                "$group": {
                    "_id": None,
                    "total_sales": {"$sum": "$total_amount"}
                }
            }
        ]))

        total_sales = sales_result[0]["total_sales"] if sales_result else 0

        return {
            "total_products": total_products,
            "low_stock_products": low_stock_products,
            "total_orders": total_orders,
            "pending_orders": pending_orders,
            "confirmed_orders": confirmed_orders,
            "shipped_orders": shipped_orders,
            "delivered_orders": delivered_orders,
            "cancelled_orders": cancelled_orders,
            "total_sales": total_sales
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Dashboard stats error: {str(e)}"
        )
