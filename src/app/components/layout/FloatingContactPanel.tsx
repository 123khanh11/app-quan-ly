'use client'

import { ShoppingCart } from 'lucide-react'

interface FloatingContactPanelProps {
  cartCount?: number
  onCartClick?: () => void
}

export function FloatingContactPanel({ cartCount = 0, onCartClick }: FloatingContactPanelProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-4">
      {/* Cart Button - TOP (Always visible) */}
      <button
        onClick={onCartClick}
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

      {/* Zalo Button - BOTTOM 1 */}
      <button
        onClick={() => window.open('https://zalo.me/0398298889', '_blank')}
        className="flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white w-14 h-14 rounded-full font-bold transition-all shadow-lg hover:shadow-xl"
        title="Chat Zalo"
      >
        <img src="/zalo-logo.svg" alt="Zalo" className="w-10 h-10" />
      </button>

      {/* Phone Button - BOTTOM 2 */}
      <button
        onClick={() => window.location.href = 'tel:0398298889'}
        className="flex items-center justify-center bg-green-500 hover:bg-green-600 text-white w-14 h-14 rounded-full font-bold transition-all shadow-lg hover:shadow-xl"
        title="Gọi điện thoại"
      >
        <span className="text-2xl">📞</span>
      </button>
    </div>
  )
}
