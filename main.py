from fastapi import FastAPI
from routes.userRoute import router as user_router
from routes.product_routes import router as product_router
from routes.order_routes import router as order_router
from routes.dashboard_routes import router as dashboard_router

from fastapi.middleware.cors import CORSMiddleware



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(user_router)
app.include_router(product_router)
app.include_router(order_router)
app.include_router(dashboard_router)

@app.get("/")
def root():
    return {"message": "Inventory Management API is running"}