
from fastapi import APIRouter, status, Depends, Query
from utils.auth import get_current_user,required_role
from models.product_model import (
    ProductCreate,
    ProductUpdate,
    ProductResponse
)
from models.product_model import StockUpdate

from controllers.product_controller import update_stock_controller
from controllers.product_controller import (
    create_product_controller,
    get_all_products_controller,
    get_id_controller,
    update_controller,
    delete_controller
)

router = APIRouter(
    prefix="/products",
    tags=["Products"]
)


# Create product
@router.post(
    "/",
    status_code=status.HTTP_201_CREATED,
    response_model=ProductResponse
)
def create_product_route(data: ProductCreate,current_user = Depends(get_current_user)):
    return create_product_controller(data)


# Get all products

# Get all products
@router.get("/")
def get_product_route(
    search: str | None = None,
    category: str | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(5, ge=1, le=100),
    sort_by: str = "created_at",
    order: str = "desc",
    current_user=Depends(get_current_user)
):
    return get_all_products_controller(
        search,
        category,
        page,
        limit,
        sort_by,
        order
    )



# Get product by ID
@router.get("/{product_id}")
def get_id_product_route(product_id: str,current_user = Depends(get_current_user)):
    return get_id_controller(product_id)


# Update product
@router.patch("/{product_id}")
def update_route(product_id: str, product_data: ProductUpdate,current_user = Depends(get_current_user)):
    return update_controller(product_id, product_data)


# Delete product
@router.delete("/{product_id}")
def delete_product_route(product_id: str,current_user=Depends(required_role("admin"))):
    return delete_controller(product_id)


@router.patch("/{product_id}/stock")
def update_stock_route(
    product_id: str,
    data: StockUpdate,
    current_user=Depends(required_role("admin"))
):
    return update_stock_controller(product_id, data)
