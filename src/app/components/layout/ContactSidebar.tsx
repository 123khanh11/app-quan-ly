'use client'

import { useState } from 'react'
import { MessageCircle, Phone, MessageSquare } from 'lucide-react'

export function ContactSidebar() {
  const [isExpanded, setIsExpanded] = useState(false)

  // Contact information
  const phone = '039 829 8889'
  const zaloLink = 'https://zalo.me/0398298889'
  const messengerLink = 'https://m.me/khanhtradevn' // Replace with your page ID

  const handleCall = () => {
    window.location.href = `tel:${phone.replace(/\s/g, '')}`
  }

  const handleZalo = () => {
    window.open(zaloLink, '_blank')
  }

  const handleMessenger = () => {
    window.open(messengerLink, '_blank')
  }

  return (
    <>
      {/* Contact Sidebar - Fixed on left side */}
      <div className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-3 p-3">
        {/* Zalo Button */}
        <button
          onClick={handleZalo}
          className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition-all hover:shadow-xl hover:scale-110"
          title="Chat Zalo"
          aria-label="Liên hệ Zalo"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2c5.514 0 10 4.486 10 10s-4.486 10-10 10S2 17.514 2 12 6.486 2 12 2zm3.5 7c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2zm-5 0c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2zm-5 0c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2z"/>
          </svg>
        </button>

        {/* Phone Button */}
        <button
          onClick={handleCall}
          className="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full shadow-lg transition-all hover:shadow-xl hover:scale-110"
          title={`Gọi ${phone}`}
          aria-label={`Gọi điện thoại`}
        >
          <Phone className="w-6 h-6" />
        </button>

        {/* Messenger Button */}
        <button
          onClick={handleMessenger}
          className="bg-blue-700 hover:bg-blue-800 text-white p-3 rounded-full shadow-lg transition-all hover:shadow-xl hover:scale-110"
          title="Chat Messenger"
          aria-label="Liên hệ Messenger"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Contact Bar - Bottom of screen */}
      <div className="fixed bottom-20 left-0 right-0 lg:hidden z-40 flex justify-center gap-3 pb-4 px-4">
        <button
          onClick={handleZalo}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg transition-all flex items-center gap-2 text-sm font-semibold"
          aria-label="Liên hệ Zalo"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2c5.514 0 10 4.486 10 10s-4.486 10-10 10S2 17.514 2 12 6.486 2 12 2zm3.5 7c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2zm-5 0c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2zm-5 0c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2z"/>
          </svg>
          Zalo
        </button>

        <button
          onClick={handleCall}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full shadow-lg transition-all flex items-center gap-2 text-sm font-semibold"
          aria-label="Gọi điện thoại"
        >
          <Phone className="w-5 h-5" />
          {phone}
        </button>

        <button
          onClick={handleMessenger}
          className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-full shadow-lg transition-all flex items-center gap-2 text-sm font-semibold"
          aria-label="Liên hệ Messenger"
        >
          <MessageCircle className="w-5 h-5" />
          Messenger
        </button>
      </div>
    </>
  )
}
