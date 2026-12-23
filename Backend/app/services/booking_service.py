from app.database import booking_collection
from datetime import datetime
from app.database import room_collection
from app.services.room_service import reduce_room_available, increase_room_available
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
import os
from langchain.messages import HumanMessage, AIMessage
from app.models import booking_model
chat_history = []

prompt = ChatPromptTemplate.from_messages([
    ("system",f"You are an ai agent whose work is to book , update , check rooms, that summarizes the answer from provided data, if any of the required data is missing from model {booking_model}"),
    ("human","data is {data}")
])

api_key = os.getenv("OPENAI_API_KEY")
base_url = os.getenv("OPENAI_BASE_URL")
llm = ChatOpenAI(
    model="gpt-4o",
    api_key=api_key,
    base_url=base_url,
    temperature=0
)

chain = prompt | llm

counter: int = 1234

def generate_booking_id():
    global counter
    counter += 1
    return f"bk-{counter}"

async def create_booking(
    guest_name: str,
    room_type: str,
    check_in: str,
    check_out: str
):

    room_updated = await reduce_room_available(room_type)

    bookingId = generate_booking_id()
    # if room_updated = 0:
    #     return{"error":f"No available rooms for {room_type}"}
    print("############################ Room Updated ###########################", room_updated)
    booking = {
        "booking_id": bookingId,
        "guest_name": guest_name,
        "room_type": room_type,
        "check_in": check_in,
        "check_out": check_out,
        "status": "confirmed",
        "created_at": datetime.utcnow()
    }

    await booking_collection.insert_one(booking)
    chat_history.append(AIMessage(content=str(booking)))
    data = f"Booking Created details are {booking}"
    result = chain.invoke({"data":data})
    return result.content
    # return {
    #     "message": "Booking created successfully",
    #     "booking_id": booking_id
    # }
async def check_booking(booking_id:str):
    booking = await booking_collection.find_one(
        {"booking_id":booking_id},
        {"_id":0}
    )

    chat_history.append(AIMessage(content=str(booking)))
    bookingDetails = str(f"Booking details are : {booking}")
    # result = chain.invoke({"data":booking})
    # return result.content
    return bookingDetails

async def cancel_booking(booking_id:str, room_type: str):
    booking = await booking_collection.find_one({"booking_id":booking_id})
    if not booking:
        return {"error":"Booking not found"}
    
    room_updated = await increase_room_available(room_type)

    if room_updated == 0:
        return {"error":f"no room available for room type {room_type}"}
    
    result = await booking_collection.update_one(
        {"booking_id":booking_id},
        {"$set":{"status":"cancelled"}}
    )

    chat_history.append(AIMessage(content=str(result)))

    await increase_room_available(booking["room_type"])
    data = f"Booking Cancelled for {booking_id}"
    result = chain.invoke({"data":data})
    return result.content

    # return {"updated":result.modified_count, "message": f"Booking Cancelled for {booking_id}"}

async def update_booking(booking_id: str, field: str, value: str):
    booking = await booking_collection.find_one(
        {"booking_id":booking_id})
    
    if not booking:
        return {"error":f"no booking found for {booking_id} "}
    chat_history.append(AIMessage(content=str(booking)))
    result = await booking_collection.update_one(
        {"booking_id": booking_id},
        {"$set": {field: value}}
    )
    chat_history.append(AIMessage(content=str(result)))
    data = f"Booking updated for {booking_id}, and {field} is set to {value}"
    result = chain.invoke({"data":data})
    return result.content
    # return {"updated": result.modified_count, "message": f"Booking updated for {booking_id}, and {field} is set to {value}"}


async def check_room_availability(room_type: str):
    result = []
    async for room in room_collection.find(
        {
            # "room_type": room_type,
            "room_type": room_type,        
        },
        {"_id": 0}
    ):
        result.append(room)

    # results = []
    # async for doc in cursor:
    #     results.append(doc)
    if not result:
        return {"error":f"No rooms found for {room_type}"}
    chat_history.append(AIMessage(content=str(result)))
    data = f"room availability status for {room_type}: {result}"
    result = chain.invoke({"data":data})
    return result.content

    # return results