# Hospitality Assistant Backend

Welcome to the backend of the **Hospitality Assistant** application. This is a high-performance, asynchronous FastAPI service that powers an AI-driven concierge for hotel room bookings, availability management, and automated data extraction.

## 🚀 Overview

The backend is built around a **LangChain-based Agentic Workflow**. It translates natural language user requests into actionable tool executions (e.g., "Book a deluxe room for tomorrow" or "Cancel my booking ID 12345"). It features streaming responses for a snappy real-time experience.

---

## 🏗️ Architecture & Flow of Execution

The following diagram illustrates how a user request is processed from the moment it hits the API until a response is streamed back.

```mermaid
graph TD
    %% Entry Point
    User[Client / Frontend] -- "POST /chat {message}" --> Router[FastAPI Chat Router]
    
    %% Agent Logic
    Router -- "user_input" --> Agent[Booking Agent (LangChain)]
    Agent -- "History + Prompt" --> LLM[LLM (GPT-4.1 / Azure)]
    
    %% Tool Decision
    LLM -- "Decides to call tool" --> Executor{Tool Executor}
    
    %% Tools Execution
    Executor -- "Tool Name + Args" --> Tools[Booking/Room Tools]
    Tools -- "CRUD Operations" --> Services[Backend Services]
    Services -- "Raw Query" --> DB[(MongoDB / SQL)]
    
    %% Back to User
    DB -- "Data" --> Services
    Services -- "Result" --> Tools
    Tools -- "Execution Success/Fail" --> LLM
    LLM -- "Generates Friendly Response" --> Stream[Streaming Response]
    Stream -- "Chunks" --> User
    
    %% Logic without tool
    Executor -- "Direct Response" --> Stream
    
    %% Secondary Flow
    User -- "POST /user" --> UserRoute[User Route]
    UserRoute -- "UserDetails" --> RoleService[Role Service]
    RoleService -- "Assign/Check Role" --> RoleColl[(Role Collection)]
```

---

## 🛠️ Tech Stack

- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Asynchronous Python)
- **AI Orchestration**: [LangChain](https://www.langchain.com/)
- **LLM**: OpenAI GPT-4 / Azure OpenAI
- **Database**: MongoDB (via `motor`)
- **Web Scraping**: Selenium/Custom extraction logic (via `/login-and-extract`)
- **Server**: Uvicorn

---

## 📂 Project Structure

```text
Backend/
├── app/
│   ├── agents/           # LangChain Agent logic & LLM configuration
│   ├── routes/           # API Endpoints (Chat, User, Login)
│   ├── services/         # Business logic (Booking, Room, Role services)
│   ├── tools/            # LangChain Tools (Wrappers around services)
│   ├── models/           # Pydantic Schemas for Request/Response
│   ├── extractData/      # Selenium/Scraping logic for automated extraction
│   ├── main.py           # Application entry point
│   └── database.py       # DB Connection management
├── requirements.txt      # Dependencies
└── .env                  # Configuration (API Keys, DB URLs)
```

---

## 🔌 API Endpoints

### 1. AI Chat Agent
- **URL**: `/chat`
- **Method**: `POST`
- **Body**: `{"message": "string"}`
- **Response**: `StreamingResponse` (Text/Plain)
- **Description**: The core endpoint where the LLM agent interprets user intent and executes tools.

### 2. User/Role Management
- **URL**: `/user`
- **Method**: `POST`
- **Body**: `UserDetails`
- **Description**: Assigns or retrieves roles for users based on email.

### 3. Data Extraction
- **URL**: `/login-and-extract`
- **Method**: `POST`
- **Body**: `{"login_url": "", "username": "", "password": ""}`
- **Description**: Automates logging into external systems to extract hospitality data.

### 4. Health Check
- **URL**: `/health`
- **Method**: `GET`
- **Description**: Checks the connectivity of the underlying MongoDB database.

---

## 🧰 Integrated AI Tools

The agent has access to the following capabilities:
- **`create_booking_tool`**: Books rooms for specific dates and guest names.
- **`check_booking_tool`**: Retrieves details of an existing booking.
- **`cancel_booking_tool`**: Removes a booking from the system.
- **`update_booking_tool`**: Modifies booking details (e.g., date change).
- **`check_room_availability_tool`**: Checks counts of available rooms by type.
- **`create_room_tool`**: (Admin) Initialize or add new room types.

---

## ⚙️ Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd Backend
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables**:
   Create a `.env` file from `.env.example` and add:
   - `OPENAI_API_KEY` / `AZURE_OPENAI_API_KEY`
   - `MONGO_URI`
   - `OPENAI_BASE_URL` (if using Azure or a Proxy)

4. **Run the Server**:
   ```bash
   uvicorn app.main:app --reload
   ```
