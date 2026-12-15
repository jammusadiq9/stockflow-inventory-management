from fastapi import APIRouter, Depends
from utils.auth import get_current_user
from controllers.dashboard_controller import get_dashboard_stats_controller
from utils.auth import required_role
router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/")
def get_dashboard_stats_route(
    current_user=Depends(required_role("admin"))
):
    return get_dashboard_stats_controller()