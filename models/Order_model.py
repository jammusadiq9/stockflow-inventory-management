
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime


# Individual product inside an order
class OrderItemCreate(BaseModel):
    product_id: str
    quantity: int = Field(gt=0)


# Create order
class OrderCreate(BaseModel):
    customer_name: str
    customer_email: EmailStr
    customer_phone: str
    shipping_address: str
    items: list[OrderItemCreate] = Field(min_length=1)


# Update customer/order details
class OrderUpdate(BaseModel):
    customer_name: str | None = None
    customer_email: EmailStr | None = None
    customer_phone: str | None = None
    shipping_address: str | None = None


# Update order status
class OrderStatusUpdate(BaseModel):
    status: str


# Individual product in order response
class OrderItemResponse(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    unit_price: float
    subtotal: float


# Final order response
class OrderResponse(BaseModel):
    id: str
    order_number: str
    customer_name: str
    customer_email: EmailStr
    customer_phone: str
    shipping_address: str
    items: list[OrderItemResponse]
    total_amount: float
    status: str
    created_by: str
    created_at: datetime
    updated_at: datetime
