from app.models.booking_model import UserDetails
from app.database import role_collection
from bson import ObjectId


def _serialize_mongo_doc(doc: dict):
    if not doc:
        return doc
    doc = dict(doc)
    if "_id" in doc and isinstance(doc["_id"], ObjectId):
        doc["_id"] = str(doc["_id"])
    return doc


async def assign_role(req: UserDetails):
    details = {
        "email": req.email,
        "userId": req.user_id,
        "role": "user",
    }

    existing_user = await role_collection.find_one({"email": req.email})
    print("####### existing user ##########",existing_user)
    if existing_user:
        role = existing_user.get("role")
        return {"Message": "User Already exist", "role": role}

    insert_result = await role_collection.insert_one(details)
    details["_id"] = str(insert_result.inserted_id)

    return {"user": "role assigned successfully"}