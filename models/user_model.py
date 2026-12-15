from pydantic import  EmailStr, Field,BaseModel

class CreateUser(BaseModel):
    name:str
    email:EmailStr
    password:str

class LoginUser(BaseModel):
    email:EmailStr
    password:str
class userResponse(BaseModel):
    id: str
    name: str
    role: str
    email: EmailStr
    approval_status: str
    
class loginResponse(BaseModel):
    message:str
    id:str
    name:str
    email:EmailStr
    role:str
    access_token:str
    token_type:str
              