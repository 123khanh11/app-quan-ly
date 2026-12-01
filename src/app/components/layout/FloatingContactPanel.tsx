'use client'

import { useState } from 'react'
import { Phone, MessageCircle, ShoppingCart } from 'lucide-react'

interface FloatingContactPanelProps {
  cartCount?: number
  onCartClick?: () => void
}

export function FloatingContactPanel({ cartCount = 0, onCartClick }: FloatingContactPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Contact Buttons - Show when expanded */}
      {isExpanded && (
        <>
          {/* Zalo */}
          <button
            onClick={() => window.open('https://zalo.me/0398298889', '_blank')}
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2.5 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl animate-fadeIn"
            title="Chat Zalo"
          >
            <span>💬</span>
            <span className="text-sm">Zalo</span>
          </button>

          {/* Phone */}
          <button
            onClick={() => window.location.href = 'tel:0398298889'}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2.5 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl animate-fadeIn"
            title="Gọi điện thoại"
          >
            <span>📞</span>
            <span className="text-sm">039 829 8889</span>
          </button>
        </>
      )}

      {/* Cart Button - Always visible, expandable */}
      <button
        onClick={() => {
          if (isExpanded) {
            onCartClick?.()
          } else {
            setIsExpanded(true)
          }
        }}
        className="relative flex items-center justify-center bg-orange-500 hover:bg-orange-600 text-white w-14 h-14 rounded-full font-bold transition-all shadow-lg hover:shadow-xl"
        title="Giỏ hàng"
      >
        <ShoppingCart size={24} />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
            {cartCount}
          </span>
        )}
      </button>

      {/* Click to expand/collapse (only on mobile, hidden on desktop) */}
      {!isExpanded && (
        <div className="absolute bottom-0 right-0 w-14 h-14 rounded-full md:hidden" onClick={() => setIsExpanded(true)} />
      )}
    </div>
  )
}
