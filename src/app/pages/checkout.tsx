import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '@/app/context/CartContext'
import { CheckoutForm } from '@/app/components/checkout/CheckoutForm'

export function CheckoutPage() {
  const { cartItems } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    // If no items in cart, redirect back
    if (cartItems.length === 0) {
      navigate('/cart')
    }
  }, [cartItems, navigate])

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

        <CheckoutForm
          onClose={() => navigate('/')}
          onShippingFeeChange={() => {}}
          onLoadingChange={() => {}}
        />
      </div>
    </div>
  )
}
