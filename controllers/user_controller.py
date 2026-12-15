
from services.user_services import (
    create_user_services,
    login_service,
    my_profile,
    get_pending_staff_service,
    approve_staff_service,
    reject_staff_service
)


# Signup
def user_controller(user_data):
    data = user_data.model_dump()
    return create_user_services(data)


# Login
def login_controller(login_data):
    data = login_data.model_dump()
    return login_service(data)


# Profile
def profile_controller(user_id):
    return my_profile(user_id)


# Get Pending Staff
def pending_staff_controller():
    return get_pending_staff_service()


# Approve Staff
def approve_staff_controller(user_id):
    return approve_staff_service(user_id)


# Reject Staff
def reject_staff_controller(user_id):
    return reject_staff_service(user_id)
