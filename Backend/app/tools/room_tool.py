from langchain_core.tools import tool
from app.services.room_service import create_room, available_room
from app.services.booking_service import check_room_availability

@tool
async def create_room_tool(room_type: str, total_rooms: int):
    """Create a room type with number of total available rooms"""
    return await create_room(room_type, total_rooms)

@tool
async def get_room_tool(room_type: str = None):
    """
    Show room availability. If room_type is provided, show that specific type.
    Otherwise, show details of all available rooms.
    """
    if room_type:
        return await check_room_availability(room_type)
    else:
        return await available_room()