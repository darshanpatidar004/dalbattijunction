from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

# ---------------- USER SCHEMAS ----------------
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str  # Super Admin, Manager, Cashier
    is_active: bool = True

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None

class UserResponse(UserBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str
    role: str
    name: str
    email: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None


# ---------------- CATEGORY SCHEMAS ----------------
class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class CategoryResponse(CategoryBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------- MENU ITEM SCHEMAS ----------------
class MenuItemBase(BaseModel):
    category_id: int
    name: str
    description: Optional[str] = None
    price: float
    image_url: Optional[str] = None
    is_available: bool = True
    is_veg: bool = True
    is_featured: bool = False
    is_best_seller: bool = False

class MenuItemCreate(MenuItemBase):
    pass

class MenuItemUpdate(BaseModel):
    category_id: Optional[int] = None
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    is_available: Optional[bool] = None
    is_veg: Optional[bool] = None
    is_featured: Optional[bool] = None
    is_best_seller: Optional[bool] = None

class MenuItemResponse(MenuItemBase):
    id: int
    created_at: datetime
    category_name: Optional[str] = None

    model_config = {"from_attributes": True}


# ---------------- TABLE SCHEMAS ----------------
class TableBase(BaseModel):
    number: str
    capacity: int
    status: str = "Available"  # Available, Occupied, Reserved, Cleaning

class TableCreate(TableBase):
    pass

class TableUpdate(BaseModel):
    number: Optional[str] = None
    capacity: Optional[int] = None
    status: Optional[str] = None

class TableResponse(TableBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------- ORDER ITEM SCHEMAS ----------------
class OrderItemBase(BaseModel):
    menu_item_id: int
    quantity: int
    notes: Optional[str] = None

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemResponse(OrderItemBase):
    id: int
    order_id: int
    unit_price: float
    total_price: float
    menu_item_name: Optional[str] = None
    is_veg: Optional[bool] = None

    model_config = {"from_attributes": True}


# ---------------- ORDER SCHEMAS ----------------
class OrderBase(BaseModel):
    table_id: Optional[int] = None
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    customer_email: Optional[str] = None
    payment_method: Optional[str] = None  # Cash, Card, UPI, Online, Split

class OrderCreate(OrderBase):
    items: List[OrderItemCreate]
    discount_amount: float = 0.0

class OrderUpdate(BaseModel):
    table_id: Optional[int] = None
    status: Optional[str] = None  # Pending, Preparing, Ready, Served, Completed, Cancelled
    payment_method: Optional[str] = None
    payment_status: Optional[str] = None  # Unpaid, Paid, Partially Paid
    discount_amount: Optional[float] = None
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    customer_email: Optional[str] = None

class OrderResponse(BaseModel):
    id: int
    table_id: Optional[int] = None
    table_number: Optional[str] = None
    invoice_number: Optional[str] = None
    status: str
    total_amount: float
    tax_amount: float
    discount_amount: float
    service_charge: float
    grand_total: float
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    customer_email: Optional[str] = None
    payment_method: Optional[str] = None
    payment_status: str
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse]

    model_config = {"from_attributes": True}


# ---------------- CUSTOMER SCHEMAS ----------------
class CustomerBase(BaseModel):
    name: str
    phone: str
    email: Optional[EmailStr] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerResponse(CustomerBase):
    id: int
    total_spend: float
    loyalty_points: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------- INVENTORY SCHEMAS ----------------
class InventoryItemBase(BaseModel):
    name: str
    quantity: float
    unit: str
    alert_threshold: float = 5.0
    supplier_name: Optional[str] = None
    supplier_contact: Optional[str] = None

class InventoryItemCreate(InventoryItemBase):
    pass

class InventoryItemResponse(InventoryItemBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}

class InventoryTransactionBase(BaseModel):
    inventory_item_id: int
    transaction_type: str  # Purchase, Consumption, Adjustment
    quantity: float
    cost: float = 0.0
    reference: Optional[str] = None

class InventoryTransactionCreate(InventoryTransactionBase):
    pass

class InventoryTransactionResponse(InventoryTransactionBase):
    id: int
    created_at: datetime
    inventory_item_name: Optional[str] = None

    model_config = {"from_attributes": True}


# ---------------- WEBSITE CONTENT SCHEMAS ----------------
class WebsiteContentBase(BaseModel):
    key: str
    value: str
    description: Optional[str] = None

class WebsiteContentUpdate(BaseModel):
    value: str

class WebsiteContentResponse(WebsiteContentBase):
    id: int

    model_config = {"from_attributes": True}


# ---------------- ANALYTICS SCHEMAS ----------------
class RevenueChartData(BaseModel):
    date: str
    revenue: float
    orders: int

class PopularDishData(BaseModel):
    name: str
    quantity: int
    revenue: float

class AnalyticsSummary(BaseModel):
    today_revenue: float
    today_orders: int
    weekly_revenue: float
    monthly_revenue: float
    popular_dishes: List[PopularDishData]
    revenue_chart: List[RevenueChartData]


# ---------------- RESERVATION SCHEMAS ----------------
class ReservationCreate(BaseModel):
    name: str
    email: str
    phone: str
    subject: str
    message: str
    reservation_time: Optional[str] = None
    members: Optional[int] = 1

class ReservationResponse(ReservationCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}
