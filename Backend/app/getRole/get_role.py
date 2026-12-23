from app.database import role_collection

async def get_role(email:str):
    role = await role_collection.find_one(
        {"email":email},
        {"_id":0}
    )

    if not role:
        return {"error":"no role found"}

    print("###################### Role ########################", role)
    
    return {"role":role.get("role")}