import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '@/app/context/CartContext'
import { CheckoutForm } from '@/app/components/checkout/CheckoutForm'

export function CheckoutPage() {
  const { cartItems, isLoading } = useCart()
  const navigate = useNavigate()

  // Log mount/unmount once
  useEffect(() => {
    console.log('✅ CheckoutPage mounted, cartItems:', cartItems.length)
    return () => console.log('❌ CheckoutPage unmounted')
  }, []) // Empty deps - run only once on mount

  // Handle redirect when cart is empty
  useEffect(() => {
    // Guard: do not redirect while cart is still loading from DB/localStorage
    if (isLoading) return
    
    // If no items in cart, redirect back to cart page
    if (cartItems.length === 0) {
      console.warn('⚠️ No cart items, redirecting to /cart')
      navigate('/cart')
    }
  }, [isLoading, cartItems.length, navigate]) // Only check actual values, not full array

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
