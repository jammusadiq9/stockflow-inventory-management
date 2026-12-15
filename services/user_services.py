
from database import users_collection
from fastapi import HTTPException, status
from datetime import datetime, timezone
from utils.security import hash_password, verify_password
from utils.auth import create_token
from bson import ObjectId
from bson.errors import InvalidId


# Signup - New Staff (Pending Approval)
def create_user_services(user_data: dict):

    existing_user = users_collection.find_one({
        "email": user_data["email"]
    })

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already exists"
        )

    hashed_password = hash_password(user_data["password"])

    user_data.pop("password")

    user_data["hashed_password"] = hashed_password
    user_data["role"] = "staff"
    user_data["approval_status"] = "pending"
    user_data["created_at"] = datetime.now(timezone.utc)

    result = users_collection.insert_one(user_data)

    return {
        "id": str(result.inserted_id),
        "name": user_data["name"],
        "email": user_data["email"],
        "role": user_data["role"],
        "approval_status": user_data["approval_status"]
    }


# Login
def login_service(login_data: dict):

    existing_user = users_collection.find_one({
        "email": login_data["email"]
    })

    if not existing_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    verify_pass = verify_password(
        login_data["password"],
        existing_user["hashed_password"]
    )

    if not verify_pass:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Staff approval check
    if existing_user.get("role") == "staff":
        if existing_user.get("approval_status") != "approved":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your account is waiting for admin approval"
            )

    token = create_token({
        "id": str(existing_user["_id"]),
        "role": existing_user["role"]
    })

    return {
        "message": "Successfully logged in",
        "id": str(existing_user["_id"]),
        "name": existing_user["name"],
        "email": existing_user["email"],
        "role": existing_user["role"],
        "access_token": token,
        "token_type": "bearer"
    }


# My Profile
def my_profile(user_id: str):

    try:
        user = users_collection.find_one({
            "_id": ObjectId(user_id)
        })

    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid ID"
        )

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user["role"]
    }


# Get Pending Staff
def get_pending_staff_service():

    staff = users_collection.find({
        "role": "staff",
        "approval_status": "pending"
    })

    return [
        {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "approval_status": user["approval_status"]
        }
        for user in staff
    ]


# Approve Staff
def approve_staff_service(user_id: str):

    try:
        object_id = ObjectId(user_id)

    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid user ID"
        )

    result = users_collection.update_one(
        {
            "_id": object_id,
            "role": "staff",
            "approval_status": "pending"
        },
        {
            "$set": {
                "approval_status": "approved"
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Pending staff not found"
        )

    return {
        "message": "Staff approved successfully"
    }


# Reject Staff
def reject_staff_service(user_id: str):

    try:
        object_id = ObjectId(user_id)

    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid user ID"
        )

    result = users_collection.delete_one({
        "_id": object_id,
        "role": "staff",
        "approval_status": "pending"
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Pending staff not found"
        )

    return {
        "message": "Staff request rejected successfully"
    }
