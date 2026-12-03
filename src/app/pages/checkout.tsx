import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '@/app/context/CartContext'
import { CheckoutForm } from '@/app/components/checkout/CheckoutForm'

export function CheckoutPage() {
  const { cartItems, isLoading } = useCart()
  const navigate = useNavigate()

  // Log mount/unmount once - use useRef to capture current values without dependency issues
  const hasLoggedMount = useRef(false)
  useEffect(() => {
    if (!hasLoggedMount.current) {
      console.log('✅ CheckoutPage mounted, cartItems:', cartItems.length, 'isLoading:', isLoading)
      hasLoggedMount.current = true
    }
    return () => {
      console.log('❌ CheckoutPage unmounted')
      hasLoggedMount.current = false
    }
  }, []) // Empty array - this effect runs only once on mount

  // Show loading state while cart is loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background w-full">
        <div className="w-full md:max-w-4xl md:mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-6">💳 Thanh Toán</h1>
          <div className="text-center py-8">
            <p className="text-muted-foreground">⏳ Đang tải giỏ hàng...</p>
          </div>
        </div>
      </div>
    )
  }

  // Show empty cart message if cart is empty
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background w-full">
        <div className="w-full md:max-w-4xl md:mx-auto px-4 py-8">
          <div className="mb-6">
            <button
              onClick={() => navigate('/cart')}
              className="text-primary font-semibold hover:underline mb-4"
            >
              ← Quay Lại Giỏ Hàng
            </button>
            <h1 className="text-3xl font-bold">💳 Thanh Toán</h1>
          </div>

          <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200 text-center">
            <p className="text-yellow-700 font-semibold text-lg">🛒 Giỏ Hàng Trống</p>
            <p className="text-yellow-600 mt-2">Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán</p>
            <button
              onClick={() => navigate('/cart')}
              className="mt-4 px-6 py-2 bg-primary text-white font-semibold rounded-md hover:bg-orange-600"
            >
              Quay Lại Giỏ Hàng
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Render checkout form with cart items
  return (
    <div className="min-h-screen bg-background w-full">
      <div className="w-full md:max-w-4xl md:mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => navigate('/cart')}
            className="text-primary font-semibold hover:underline mb-4"
          >
            ← Quay Lại Giỏ Hàng
          </button>
          <h1 className="text-3xl font-bold">💳 Thanh Toán</h1>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <CheckoutForm
            onClose={() => navigate('/')}
            onShippingFeeChange={() => {}}
            onLoadingChange={() => {}}
          />
        </div>
      </div>
    </div>
  )
}
