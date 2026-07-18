from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import List, Dict, Any

from backend.app.database.connection import get_db
from backend.app.models.models import Order, OrderItem, MenuItem, Customer
from backend.app.api.deps import require_role

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/summary", dependencies=[Depends(require_role(["Super Admin", "Manager"]))])
def get_analytics_summary(db: Session = Depends(get_db)):
    now = datetime.utcnow()
    start_of_today = datetime(now.year, now.month, now.day)
    start_of_week = start_of_today - timedelta(days=7)
    start_of_month = start_of_today - timedelta(days=30)
    
    # 1. Today's Revenue and Orders
    today_stats = db.query(
        func.sum(Order.grand_total),
        func.count(Order.id)
    ).filter(
        Order.status == "Completed",
        Order.created_at >= start_of_today
    ).first()
    
    today_revenue = float(today_stats[0]) if today_stats[0] else 0.0
    today_orders = int(today_stats[1]) if today_stats[1] else 0
    
    # 2. Weekly Revenue
    weekly_revenue = db.query(func.sum(Order.grand_total)).filter(
        Order.status == "Completed",
        Order.created_at >= start_of_week
    ).scalar() or 0.0
    
    # 3. Monthly Revenue
    monthly_revenue = db.query(func.sum(Order.grand_total)).filter(
        Order.status == "Completed",
        Order.created_at >= start_of_month
    ).scalar() or 0.0
    
    # 4. Popular Dishes (Best Sellers)
    popular_query = db.query(
        MenuItem.name,
        func.sum(OrderItem.quantity).label("quantity"),
        func.sum(OrderItem.total_price).label("revenue")
    ).join(OrderItem, MenuItem.id == OrderItem.menu_item_id)\
     .join(Order, Order.id == OrderItem.order_id)\
     .filter(Order.status == "Completed")\
     .group_by(MenuItem.name)\
     .order_by(func.sum(OrderItem.quantity).desc())\
     .limit(5).all()
     
    popular_dishes = [
        {"name": row[0], "quantity": int(row[1]), "revenue": float(row[2])}
        for row in popular_query
    ]
    
    # 5. Last 7 Days Revenue Chart Data
    revenue_chart = []
    for i in range(6, -1, -1):
        day = start_of_today - timedelta(days=i)
        next_day = day + timedelta(days=1)
        
        day_stats = db.query(
            func.sum(Order.grand_total),
            func.count(Order.id)
        ).filter(
            Order.status == "Completed",
            Order.created_at >= day,
            Order.created_at < next_day
        ).first()
        
        revenue_chart.append({
            "date": day.strftime("%b %d"),
            "revenue": float(day_stats[0]) if day_stats[0] else 0.0,
            "orders": int(day_stats[1]) if day_stats[1] else 0
        })
        
    # 6. Peak Hours Analysis (Order volumes grouped by hour of the day)
    peak_hours_query = db.query(
        func.strftime("%H", Order.created_at).label("hour"),
        func.count(Order.id).label("count")
    ).filter(Order.status == "Completed")\
     .group_by("hour")\
     .order_by("hour").all()
     
    # Make sure we have 24 hours represented or only occupied ones
    peak_hours = []
    # sqlite returns string or number for strftime
    for row in peak_hours_query:
        hour_int = int(row[0]) if row[0] is not None else 0
        formatted_hour = f"{hour_int:02d}:00"
        peak_hours.append({
            "hour": formatted_hour,
            "orders": int(row[1])
        })
        
    # 7. Top Customers
    top_customers_query = db.query(
        Customer.name,
        Customer.phone,
        Customer.total_spend,
        Customer.loyalty_points
    ).order_by(Customer.total_spend.desc())\
     .limit(5).all()
     
    top_customers = [
        {"name": row[0], "phone": row[1], "spend": float(row[2]), "points": int(row[3])}
        for row in top_customers_query
    ]
    
    # 8. Order Status Distribution (For pie chart)
    status_distribution = db.query(
        Order.status,
        func.count(Order.id)
    ).group_by(Order.status).all()
    
    order_statuses = [
        {"status": row[0], "count": int(row[1])}
        for row in status_distribution
    ]

    return {
        "today_revenue": float(today_revenue),
        "today_orders": int(today_orders),
        "weekly_revenue": float(weekly_revenue),
        "monthly_revenue": float(monthly_revenue),
        "popular_dishes": popular_dishes,
        "revenue_chart": revenue_chart,
        "peak_hours": peak_hours,
        "top_customers": top_customers,
        "order_statuses": order_statuses
    }
