from datetime import datetime
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
from langchain_core.messages import AIMessage, HumanMessage
from app.database import room_collection
import os

prompt = ChatPromptTemplate.from_messages([
    ("system","You are an ai agent whose work is to book , update , check rooms, that summarizes the answer from provided data"),
    ("human","data is {data}")
])

chat_history = []

api_key = os.getenv("OPENAI_API_KEY")
base_url = os.getenv("OPENAI_BASE_URL")

llm = ChatOpenAI(
    model="gpt-4o",
    api_key=api_key,
    base_url=base_url,
    temperature=0
)

chain = prompt | llm

async def create_room(room_type: str, total_rooms: int):
    existing = await room_collection.find_one({"room_type":room_type})
    if existing:
        error: str = "Room Type Already Present, please specify Type of Room you want to create?"
        return error
    if total_rooms == 0:
        error:str = "Total rooms should be greater than 0"
        return error
    room = {
        "room_type": room_type,
        "total_rooms": total_rooms,
        "available_rooms": total_rooms,
        "created_at":datetime.utcnow()
    }

    await room_collection.insert_one(room)
    chat_history.append(AIMessage(content=str()))
    data= f'{room_type} room is created , now total rooms are {total_rooms}'
    result = chain.invoke({"data":data})

    return result.content

# async def available_room():
    res = await room_collection.find_one(
        {},
        {"_id": 0, "room_type":1, "available_rooms":1}
        
        )
    rooms = []

    for room in res:
        rooms.append(room)

    return rooms

async def available_room():
    rooms = []
    async for room in room_collection.find(
        {},
        {"_id": 0, "room_type": 1, "available_rooms": 1}
    ):
        rooms.append(room)
        chat_history.append(AIMessage(content=str(rooms)))
        data = f"available rooms details are: {rooms}"
        result = chain.invoke({"data":data})
    return result.content

async def reduce_room_available(room_type:str):
    result = await room_collection.update_one(
        {
            "room_type":room_type,
            "available_rooms":{"$gt": 0}
        },
        {"$inc":{"available_rooms": -1}}
    )

    print("######### Reduced room availabale ###############", result.modified_count)
    
    return result.modified_count

async def increase_room_available(room_type:str):
    result = await room_collection.update_one(
        {"room_type":room_type},
        {"$inc":{"available_rooms": 1}}
    )
    return result.modified_count