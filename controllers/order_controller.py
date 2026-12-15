
from services.Order_service import (
    create_order_service,
    update_order_service,
    get_all_orders_service,
    get_order_service,
    update_order_status_service,
    cancel_order_service
)


# Create Order Controller
def create_order_controller(data, user_id):
    created = data.model_dump()
    return create_order_service(created, user_id)


# Get All Orders Controller - Pagination
def get_all_orders_controller(
    user_id,
    role,
    page=1,
    limit=20,
    search=None,
    status_filter=None
):
    return get_all_orders_service(
        user_id=user_id,
        role=role,
        page=page,
        limit=limit,
        search=search,
        status_filter=status_filter
    )


# Get Order Controller
def get_order_controller(order_id, user_id, role):
    return get_order_service(order_id, user_id, role)


# Update Order Controller
def update_order_controller(order_id, data, user_id, role):
    updated = data.model_dump(exclude_unset=True)
    return update_order_service(order_id, updated, user_id, role)


# Update Order Status Controller
def update_order_status_controller(order_id, new_status):
    return update_order_status_service(order_id, new_status)


# Cancel Order Controller
def cancel_order_controller(order_id):
    return cancel_order_service(order_id)
