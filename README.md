StockFlow – Inventory Management System
A full-stack inventory management application built with FastAPI, MongoDB, and React. StockFlow helps administrators and staff manage products, stock levels, customer orders, and staff access through a responsive web interface.
Features
Authentication & Staff Management
- User signup and login with JWT authentication.
- Role-based access for administrators and staff.
- New staff accounts require administrator approval.
- Administrators can review, approve, or reject pending staff requests.
- Protected frontend routes based on authentication and role.
Product Management
- Create, view, update, and delete products.
- Track product price, quantity, description, and category.
- Search, filter, sort, and paginate product records.
- Restrict stock updates to administrators.
Stock Management
- View and update available stock.
- Identify low-stock products.
- Validate stock quantities to prevent negative inventory.
Order Management
- Create orders containing one or more products.
- Store customer contact and shipping information.
- Automatically deduct stock when an order is created.
- Restore stock when an order is cancelled.
- Update order details and track order status.
- Staff can view their own orders; administrators can view all orders.
- Search, filter, and paginate orders.
Dashboard
- Inventory and order summary information.
- Low-stock product overview.
- Sales summary for administrators.
Technology Stack
Backend
- Python
- FastAPI
- MongoDB
- PyMongo
- Pydantic
- JWT authentication
Frontend
- React
- Vite
- React Router
- Axios
- Lucide React
- CSS
Project Structure
stockflow-inventory-management/
├── controllers/
├── models/
├── routes/
├── services/
├── utils/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
├── database.py
├── main.py
├── requirements.txt
└── .gitignore
Prerequisites
Install the following before running the project:
- Python 3.11 or later
- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git
Backend Setup
1. Clone the repository:
   git clone https://github.com/jammusadiq9/stockflow-inventory-management.git
   cd stockflow-inventory-management
2. Create and activate a virtual environment:
   Windows
   python -m venv venv
   venv\Scripts\activate
3. Install Python dependencies:
   pip install -r requirements.txt
4. Configure your environment variables.
   Create a .env file in the project root and add the MongoDB connection string and JWT configuration required by the backend.
   Example only — use the exact variable names expected by your backend configuration:
   MONGO_URI=your_mongodb_connection_string
   SECRET_KEY=replace_with_a_long_random_secret
   Important: Never commit your real .env file, database credentials, or secret keys to GitHub.
5. Start the FastAPI server:
   uvicorn main:app --reload
   Backend runs at:
   - API: http://127.0.0.1:8000
   - Swagger documentation: http://127.0.0.1:8000/docs
Frontend Setup
Open a second terminal:
1. Navigate to the frontend folder:
   cd frontend
2. Install dependencies:
   npm install
3. Start the Vite development server:
   npm run dev
Open the local URL printed by Vite in your terminal (usually http://localhost:5173).

Make sure the frontend API base URL in src/services/api.js points to the running backend.
User Roles
Role	Access
Admin	Dashboard, staff approvals, products, stock, and all orders
Staff	Products, stock views/actions permitted by the API, and their own orders
New staff registrations are pending until an administrator approves them.
API Documentation
When the backend is running, interactive API documentation is available through FastAPI Swagger UI:

http://127.0.0.1:8000/docs
Important Notes
- MongoDB must be reachable using the connection string configured for the backend.
- Keep environment variables and credentials private.
- The frontend and backend must both be running during local development.
- Configure the frontend API base URL if the backend is hosted somewhere other than http://127.0.0.1:8000.
Author
Muhammad Musadiq Abbas

GitHub: @jammusadiq9
License
No license has been specified yet. All rights are reserved unless a license is added to this repository.