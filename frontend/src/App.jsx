import { useState } from 'react'
import Landing from './Landing/Hospitalityailanding'
import ChatPage from './chat/chatPage'
import LodingPage from './Landing/settingUp'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react'

import './App.css'

const router = createBrowserRouter([
  {
    path:"/",
    element: (
      <>
        <SignedIn>
          <Navigate to="/chat" replace />
        </SignedIn>
        <SignedOut>
          <Landing />
        </SignedOut>
      </>
    )
  },
  {
    path:"/chat",
    element: (
      <>
        <SignedIn>    
          <ChatPage />
        </SignedIn>
        <SignedOut>
          <RedirectToSignIn redirectUrl="/chat" />
        </SignedOut>
      </>
    )
  },
  {
    path:"/loading",
    element:(
      <>
      <LodingPage />
      </>
    )
  }
])

function App() {
  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}

export default App
