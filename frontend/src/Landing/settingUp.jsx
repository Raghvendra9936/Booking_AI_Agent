import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
const Backend = import.meta.env.VITE_BACKEND_URL;



export default function App (){
    const [input, setInput] = useState("");
    const navigate = useNavigate();
    const {isSignedIn, isLoaded, user} = useUser();

    const query = async()=>{
        const response = await fetch(`${Backend}/user`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({ user_id: user?.id, email: user?.primaryEmailAddress.emailAddress }),
        });
        const data = await response.json();
        console.log(data);
    }

    useEffect(()=>{
        const timer = setTimeout(()=>{
            setInput("please wait ....")

            if(isLoaded && isSignedIn){
                navigate("/chat")
            }
            query();
        }, 5000)
        return ()=> clearTimeout(timer)
    },[isLoaded, isSignedIn, user, query])

    return(
        <>
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex flex-col items-center justify-center relative overflow-hidden">

            {/* Subtle decorative blobs */}
            <div className="absolute top-[-120px] left-[-80px] w-[400px] h-[400px] bg-indigo-200/30 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-100px] right-[-60px] w-[350px] h-[350px] bg-purple-200/30 rounded-full blur-3xl pointer-events-none" />

            {/* Header bar — matches chatPage */}
            <div className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200/50 flex items-center px-6 z-10 shadow-sm">
                <h1 className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    StayAI
                </h1>
            </div>

            {/* Main card */}
            <div className="relative z-[1] flex flex-col items-center text-center px-6 max-w-lg w-full">

                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-8 shadow-xl shadow-indigo-200/50">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="drop-shadow-md">
                        <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" fill="white"/>
                    </svg>
                </div>

                {/* Title */}
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-3">
                    Setting up your <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">environment</span>
                </h1>

                {/* Subtitle */}
                <p className="text-gray-500 text-base mb-10 leading-relaxed max-w-sm">
                    We're preparing everything for you. This will only take a moment.
                </p>

                {/* Progress card */}
                <div className="w-full bg-white/70 backdrop-blur-xl border border-gray-200/60 rounded-2xl p-6 shadow-sm">

                    {/* Animated progress bar */}
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-5">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-progress-bar" />
                    </div>

                    {/* Status steps */}
                    <div className="flex flex-col gap-3 text-left">
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="white"/></svg>
                            </div>
                            <span className="text-sm text-gray-700 font-medium">Authenticating your account</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="white"/></svg>
                            </div>
                            <span className="text-sm text-gray-700 font-medium">Loading workspace modules</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 rounded-full border-2 border-indigo-400 flex items-center justify-center shrink-0 animate-pulse">
                                <div className="w-2 h-2 bg-indigo-400 rounded-full" />
                            </div>
                            <span className="text-sm text-gray-500 font-medium">{input || "Configuring your environment…"}</span>
                        </div>
                    </div>
                </div>

                {/* Subtle footer text */}
                <p className="text-xs text-gray-400 mt-6">Powered by StayAI</p>
            </div>

            <style>
                {`
                @keyframes progress-bar {
                    0% { width: 15%; }
                    50% { width: 70%; }
                    100% { width: 95%; }
                }
                .animate-progress-bar {
                    animation: progress-bar 4s ease-in-out infinite;
                }
                `}
            </style>
        </div>
        </>
    )
}