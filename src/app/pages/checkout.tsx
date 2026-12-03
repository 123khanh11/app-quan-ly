import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '@/app/context/CartContext'
import { CheckoutForm } from '@/app/components/checkout/CheckoutForm'

export function CheckoutPage() {
  const { cartItems, isLoading } = useCart()
  const navigate = useNavigate()
  const hasRedirectedRef = useRef(false)

  // Log mount/unmount once
  useEffect(() => {
    console.log('✅ CheckoutPage mounted, cartItems:', cartItems.length, 'isLoading:', isLoading)
    return () => console.log('❌ CheckoutPage unmounted')
  }, [])

  // Only check redirect once when loading completes
  useEffect(() => {
    // If still loading, don't check
    if (isLoading) {
      console.log('⏳ Still loading cart...')
      return
    }

    // If already redirected, don't redirect again
    if (hasRedirectedRef.current) {
      console.log('✅ Already checked redirect, staying on page')
      return
    }

    // If cart is empty after loading, redirect once
    if (cartItems.length === 0) {
      console.warn('⚠️ Cart empty, redirecting to /cart')
      hasRedirectedRef.current = true
      navigate('/cart')
    } else {
      console.log('✅ Cart has items, staying on checkout')
    }
  }, [isLoading]) // Only isLoading!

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
