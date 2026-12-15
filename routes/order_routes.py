
from fastapi import APIRouter, status, Depends, Query

from utils.auth import get_current_user, required_role

from models.Order_model import (
    OrderCreate,
    OrderUpdate,
    OrderStatusUpdate,
    OrderResponse
)

from controllers.order_controller import (
    create_order_controller,
    update_order_controller,
    cancel_order_controller,
    get_all_orders_controller,
    update_order_status_controller,
    get_order_controller
)


router = APIRouter(
    prefix="/order",
    tags=["Orders"]
)


# Create Order
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_order_route(
    data: OrderCreate,
    current_user=Depends(get_current_user)
):
    return create_order_controller(data, current_user["id"])


# Get All Orders - Pagination + Search + Filter
@router.get("/")
def get_all_orders_route(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: str = Query(None),
    status_filter: str = Query(None),
    current_user=Depends(get_current_user)
):
    return get_all_orders_controller(
        current_user["id"],
        current_user["role"],
        page,
        limit,
        search,
        status_filter
    )


# Get Order By ID
@router.get("/{order_id}")
def get_order_route(
    order_id: str,
    current_user=Depends(get_current_user)
):
    return get_order_controller(
        order_id,
        current_user["id"],
        current_user["role"]
    )


# Update Order
@router.patch("/{order_id}")
def update_order_route(
    order_id: str,
    update_data: OrderUpdate,
    current_user=Depends(get_current_user)
):
    return update_order_controller(
        order_id,
        update_data,
        current_user["id"],
        current_user["role"]
    )


# Update Order Status - Admin Only
@router.patch("/{order_id}/status")
def update_order_status_route(
    order_id: str,
    data: OrderStatusUpdate,
    current_user=Depends(required_role("admin"))
):
    return update_order_status_controller(order_id, data.status)


# Cancel Order - Admin Only
@router.patch("/{order_id}/cancel")
def cancel_order_route(
    order_id: str,
    current_user=Depends(required_role("admin"))
):
    return cancel_order_controller(order_id)
