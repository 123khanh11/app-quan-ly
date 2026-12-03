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
  }, [])

  // Handle redirect when cart is empty - ONLY after loading complete AND cart confirmed empty
  useEffect(() => {
    // Guard 1: Never redirect while loading
    if (isLoading) {
      console.log('⏳ Cart still loading, waiting...')
      return
    }
    
    // Guard 2: If we have items, DON'T redirect
    if (cartItems.length > 0) {
      console.log('✅ Cart has items, stay on checkout')
      return
    }
    
    // Guard 3: Only redirect if loading is complete AND cart is empty
    console.warn('⚠️ Cart empty after loading, redirecting to /cart')
    navigate('/cart')
  }, [isLoading]) // Remove navigate from deps! Only depend on isLoading state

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
