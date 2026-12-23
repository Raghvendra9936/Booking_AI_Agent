import json, os

from langchain_openai import ChatOpenAI, AzureChatOpenAI
from fastapi.responses import StreamingResponse
from langchain.messages import HumanMessage, AIMessage


from app.tools.booking_tools import (
    check_booking_tool,
    cancel_booking_tool,
    update_booking_tool,
    check_room_availability_tool,
    create_booking_tool,
    
)
from app.tools.room_tool import create_room_tool, get_room_tool

tools = [
    check_booking_tool,
    cancel_booking_tool,
    update_booking_tool,
    check_room_availability_tool,
    create_booking_tool,
    create_room_tool,
    get_room_tool
]

tool_map = {tool.name: tool for tool in tools}
#api_key = os.getenv("AZURE_OPENAI_API_KEY")
api_key = os.getenv("OPENAI_API_KEY")
base_url = os.getenv("OPENAI_BASE_URL")

llm = ChatOpenAI(
    model="gpt-4.1",
    api_key=api_key,
    base_url=base_url,
    temperature=0,
    streaming=True,
    
).bind_tools(tools)

# llm = AzureChatOpenAI(
#     api_key=api_key,
#     azure_endpoint=base_url,
#     api_version="2024-12-01-preview",
# ).bind_tools(tools)

# llm = AzureChatOpenAI(
#     api_key=api_key,
#     api_version="2024-12-01-preview",
#     azure_deployment="gpt-4.1", 
#     temperature=0
# ).bind_tools(tools)

chatHistory = []
 
 

# Define tool groups for RBAC
user_tools = [
    check_booking_tool,
    create_booking_tool,
    check_room_availability_tool,
    get_room_tool
]

admin_tools = tools  # Admins have access to all tools

async def run_agent(user_input: str, role: str = "user"):
    chatHistory.append(HumanMessage(content=user_input))
    history = str(chatHistory)
    
    # Select tools based on role
    allowed_tools = admin_tools if role.lower() == "admin" else user_tools
    
    # Configure LLM with allowed tools for this request
    llm_with_tools = ChatOpenAI(
        model="gpt-4.1",
        api_key=api_key,
        base_url=base_url,
        temperature=0,
        streaming=True,
    ).bind_tools(allowed_tools)

    message = None
    # Add role context to the prompt
    system_context = f"System: User Role is {role.upper()}. If query is not related to the service provided like creating , showing, updating tickets or anything about rooms then say that please ask arout these specifics. "
    if role.lower() != "admin":
        system_context += "You only have access to booking creation, checking availability, and checking booking status. You CANNOT cancel or update bookings."
    else:
        system_context += "You have full administrative access to all tools including update and cancellation."

    full_prompt = f"{system_context}\nHistory: {history}\nUser: {user_input}"

    async for chunk in llm_with_tools.astream(full_prompt):
        if message is None:
            message = chunk
        else:
            message += chunk
            
        if chunk.content and not message.tool_call_chunks:
            yield chunk.content

    print(f"############### Response (Role: {role}): ", message)

    if message.tool_calls:
        tool_call = message.tool_calls[0]
        tool_name = tool_call["name"]
        args = tool_call["args"]
        
        # Security check: verify if the tool is actually allowed for this role
        allowed_tool_names = [t.name for t in allowed_tools]
        if tool_name not in allowed_tool_names:
            print("################### Dont Have Access ###################")
            yield f"Error: You do not have permission to use the tool '{tool_name}'."
            return

        tool = tool_map[tool_name]
        result = await tool.ainvoke(args)
        chatHistory.append(AIMessage(content=f"Tool result: {result}"))
        print("############### tool call response ################", result)

        llm_plain = ChatOpenAI(
            model="gpt-4.1",
            api_key=api_key,
            base_url=base_url,
            temperature=0,
            streaming=True
        )
        prompt = f"User Role: {role.upper()}. The user asked: '{user_input}'. Tool '{tool_name}' executed with result: '{result}'. Provide a friendly response.  "
        
        final_msg = ""
        async for chunk_plain in llm_plain.astream(prompt):
            final_msg += chunk_plain.content
            if chunk_plain.content:
                yield chunk_plain.content
                
        chatHistory.append(AIMessage(content=final_msg))
    else:
        chatHistory.append(AIMessage(content=message.content))