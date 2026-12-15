from services.product_service import (
    create_product_service,
    get_all_products_service,
    get_product_service,
    update_product_service,
    delete_product_service
)
from services.product_service import update_stock_service
# Create Product
def create_product_controller(data):
    result = data.model_dump()
    return create_product_service(result)


# Get All Products
def get_all_products_controller(
    search,
    category,
    page,
    limit,
    sort_by,
    order
):
    return get_all_products_service(
        search,
        category,
        page,
        limit,
        sort_by,
        order
    )


# Get Single Product
def get_id_controller(product_id):
    return get_product_service(product_id)


# Update Product
def update_controller(product_id, user_data):
    result = user_data.model_dump(exclude_unset=True)
    return update_product_service(product_id, result)


# Delete Product
def delete_controller(product_id):
    return delete_product_service(product_id)


def update_stock_controller(product_id, data):
    result = data.model_dump()
    return update_stock_service(product_id, result["quantity"])
