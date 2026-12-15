from pydantic import BaseModel,Field

class ProductCreate(BaseModel):
    name:str
    description:str
    price:float
    quantity:int
    category:str

class ProductUpdate(BaseModel):
    name:str |None=None
    description:str |None=None
    price:float |None=None
    quantity:int |None=None
    category:str    |None=None

class ProductResponse(BaseModel):
    id:str
    name:str
    description:str
    price:float
    quantity:int
    category:str

class StockUpdate(BaseModel):
    quantity: int = Field(ge=0)
