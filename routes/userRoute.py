
from fastapi import APIRouter, status, Depends

from models.user_model import (
    CreateUser,
    userResponse,
    LoginUser,
    loginResponse
)

from controllers.user_controller import (
    user_controller,
    login_controller,
    profile_controller,
    pending_staff_controller,
    approve_staff_controller,
    reject_staff_controller
)

from utils.auth import get_current_user, required_role


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


# Signup
@router.post(
    "/signup",
    response_model=userResponse,
    status_code=status.HTTP_201_CREATED
)
def create_user(data: CreateUser):
    return user_controller(data)


# Login
@router.post("/login", response_model=loginResponse)
def login_user(login_data: LoginUser):
    return login_controller(login_data)


# My Profile
@router.get("/me")
def my_profile(current_user=Depends(get_current_user)):
    return profile_controller(current_user.get("id"))


# Get Pending Staff - Admin Only
@router.get("/pending-staff")
def get_pending_staff(
    current_user=Depends(required_role("admin"))
):
    return pending_staff_controller()


# Approve Staff - Admin Only
@router.patch("/{user_id}/approve")
def approve_staff(
    user_id: str,
    current_user=Depends(required_role("admin"))
):
    return approve_staff_controller(user_id)


# Reject Staff - Admin Only
@router.delete("/{user_id}/reject")
def reject_staff(
    user_id: str,
    current_user=Depends(required_role("admin"))
):
    return reject_staff_controller(user_id)
