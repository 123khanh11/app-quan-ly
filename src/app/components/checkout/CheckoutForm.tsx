'use client'

import { useState, useEffect, useRef, useMemo, memo, useCallback } from 'react'
import { useCart } from '@/app/context/CartContext'
import { supabase } from '@/services/supabase'
import { promotionService } from '@/services/promotionService'
import { ga4Analytics, GA4Product } from '@/services/ga4Analytics'
import { useShippingFee, formatShippingFee, getShippingFeeBreakdown } from '@/hooks/useShippingFee'
import { PaymentModal } from './PaymentModal'
import { Loader, AlertCircle } from 'lucide-react'

const DEFAULT_SHIPPING_FEE = 50000

interface District {
  district_id: number
  district_name: string
}

interface Ward {
  ward_code: string
  ward_name: string
}

interface Province {
  province_id: number
  province_name: string
}

interface CheckoutFormProps {
  onClose: () => void
  onShippingFeeChange?: (fee: number) => void
  onLoadingChange?: (loading: boolean) => void
  appliedPromotion?: any
}

function CheckoutFormContent({ onClose, onShippingFeeChange, onLoadingChange, appliedPromotion }: CheckoutFormProps) {
  const { cartItems, clearCart } = useCart()
  const { loading: shippingLoading, data: shippingData, error: shippingError, warning: shippingWarning, calculateFee } = useShippingFee()
  
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [renderError, setRenderError] = useState<string | null>(null)
  const [provinces, setProvinces] = useState<Province[]>([])
  const [districts, setDistricts] = useState<District[]>([])
  const [wards, setWards] = useState<Ward[]>([])
  const [loadingProvinces, setLoadingProvinces] = useState(true)
  const [loadingDistricts, setLoadingDistricts] = useState(false)
  const [loadingWards, setLoadingWards] = useState(false)
  const [shippingFee, setShippingFee] = useState<number>(DEFAULT_SHIPPING_FEE)
  const [localAppliedPromotion, setLocalAppliedPromotion] = useState<any>(null)
  const finalAppliedPromotion = useMemo(() => appliedPromotion || localAppliedPromotion, [appliedPromotion, localAppliedPromotion])
  const [userId, setUserId] = useState<string | null>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null)
  const [selectedItems, setSelectedItems] = useState<Set<string>>(
    new Set(cartItems.map((item) => `${item.product_id}-${item.color}-${item.size}`))
  )
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    province: '',
    district: '',
    districtId: 0,
    ward: '',
    wardCode: '',
    detailedAddress: '',
    note: '',
    paymentMethod: 'cod' as 'cod' | 'bank_transfer',
  })

  // Get user ID on mount
  useEffect(() => {
    const getUserId = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user?.id) {
          setUserId(session.user.id)
        }
      } catch (err) {
        console.error('Error getting user ID:', err)
      }
    }
    getUserId()
  }, [])

  // Check for free shipping promotion
  useEffect(() => {
    const checkPromotions = async () => {
      let hasFreeShippingPromo = false

      for (const item of cartItems) {
        const promotions = await promotionService.getProductPromotions(item.product_id)
        const promo = promotionService.calculatePromotion(promotions, item.quantity)
        
        if (promo && promo.promotion_type === 'free_shipping') {
          hasFreeShippingPromo = true
          setLocalAppliedPromotion(promo)
          break
        }
      }

      if (!hasFreeShippingPromo) {
        setLocalAppliedPromotion(null)
      }
    }

    if (cartItems.length > 0) {
      checkPromotions()
    }
  }, [cartItems])

  // Load provinces from mock data or API
  useEffect(() => {
    const loadProvinces = async () => {
      setLoadingProvinces(true)
      try {
        // Try to fetch from API, fallback to mock data
        let provincesData: Province[] = []
        
        try {
          const response = await fetch('/api/ghn-provinces')
          if (response.ok) {
            const result = await response.json() as any
            if (result.success && Array.isArray(result.data)) {
              provincesData = result.data
            }
          }
        } catch (err) {
          console.warn('API not available, using mock data')
        }
        
        // Fallback to mock data if API fails
        if (provincesData.length === 0) {
          provincesData = [
            { province_id: 217, province_name: 'Hà Nội' },
            { province_id: 202, province_name: 'TP. Hồ Chí Minh' },
            { province_id: 241, province_name: 'Đà Nẵng' },
            { province_id: 215, province_name: 'Hải Phòng' },
            { province_id: 203, province_name: 'Hải Dương' },
          ]
        }
        
        setProvinces(provincesData)
        if (provincesData.length > 0) {
          setFormData(prev => ({ ...prev, province: String(provincesData[0].province_id) }))
        }
      } catch (err) {
        console.error('Failed to load provinces:', err)
        // Set minimal mock data to allow form to work
        setProvinces([
          { province_id: 217, province_name: 'Hà Nội' },
        ])
      } finally {
        setLoadingProvinces(false)
      }
    }
    loadProvinces()
  }, [])

  // Load districts with fallback
  useEffect(() => {
    let isMounted = true
    
    const loadDistricts = async () => {
      if (!formData.province) {
        setDistricts([])
        return
      }
      setLoadingDistricts(true)
      try {
        console.log('📍 Loading districts for province:', formData.province)
        
        let districtsData: District[] = []
        
        try {
          const response = await fetch(`/api/ghn-districts?province_id=${formData.province}`)
          if (response.ok) {
            const result = await response.json() as any
            if (result.success && Array.isArray(result.data)) {
              districtsData = result.data.map((d: any) => ({
                district_id: d.DistrictID || d.district_id,
                district_name: d.DistrictName || d.district_name,
              }))
            }
          }
        } catch (err) {
          console.warn('Districts API not available, using mock data')
        }
        
        // Fallback to mock data
        if (districtsData.length === 0) {
          const mockData: Record<string, District[]> = {
            '217': [ // Hà Nội
              { district_id: 1455, district_name: 'Hà Đông' },
              { district_id: 1454, district_name: 'Ba Đình' },
              { district_id: 1453, district_name: 'Hoàn Kiếm' },
            ],
            '202': [ // HCMC
              { district_id: 1442, district_name: 'Quận 1' },
              { district_id: 1443, district_name: 'Quận 3' },
              { district_id: 1444, district_name: 'Quận 5' },
            ],
            '241': [ // Đà Nẵng
              { district_id: 1458, district_name: 'Hải Châu' },
              { district_id: 1459, district_name: 'Thanh Khê' },
            ],
          }
          districtsData = mockData[formData.province] || []
        }
        
        if (!isMounted) return
        
        console.log('✅ Districts loaded:', districtsData.length)
        setDistricts(districtsData)
        
        // Auto-select first district
        if (districtsData.length > 0) {
          setFormData(prev => ({
            ...prev,
            districtId: districtsData[0].district_id,
            district: String(districtsData[0].district_id),
          }))
        }
      } catch (err) {
        if (isMounted) {
          console.error('❌ Error loading districts:', err)
          setError(err instanceof Error ? err.message : 'Failed to load districts')
        }
      } finally {
        if (isMounted) {
          setLoadingDistricts(false)
        }
      }
    }
    loadDistricts()
    
    return () => {
      isMounted = false
      console.log('🧹 Districts effect cleanup')
    }
  }, [formData.province])

  // Load wards with fallback
  useEffect(() => {
    let isMounted = true
    
    const loadWards = async () => {
      if (!formData.districtId) {
        setWards([])
        return
      }
      setLoadingWards(true)
      try {
        let wardsData: Ward[] = []
        
        try {
          const response = await fetch(`/api/ghn-wards?district_id=${formData.districtId}`)
          if (response.ok) {
            const result = await response.json() as any
            if (result.success && Array.isArray(result.data)) {
              wardsData = result.data.map((w: any) => ({
                ward_code: w.WardCode || w.ward_code,
                ward_name: w.WardName || w.ward_name,
              }))
            }
          }
        } catch (err) {
          console.warn('Wards API not available, using mock data')
        }
        
        // Fallback to mock data
        if (wardsData.length === 0) {
          const mockData: Record<number, Ward[]> = {
            1455: [ // Hà Đông
              { ward_code: '21617', ward_name: 'Phường Hà Cầu' },
              { ward_code: '21618', ward_name: 'Phường Hà Đông' },
              { ward_code: '21619', ward_name: 'Phường Yên Mỹ' },
            ],
            1442: [ // Q1 HCMC
              { ward_code: '20101', ward_name: 'Phường Bến Nghé' },
              { ward_code: '20102', ward_name: 'Phường Bến Thành' },
            ],
          }
          wardsData = mockData[formData.districtId] || [
            { ward_code: '21617', ward_name: 'Phường chính' },
          ]
        }
        
        if (!isMounted) return
        
        setWards(wardsData)
        
        // Auto-select first ward
        if (wardsData.length > 0) {
          setFormData(prev => ({
            ...prev,
            wardCode: wardsData[0].ward_code,
            ward: wardsData[0].ward_name,
          }))
        }
      } catch (err) {
        if (isMounted) {
          console.warn('Failed to load wards:', err)
        }
      } finally {
        if (isMounted) {
          setLoadingWards(false)
        }
      }
    }
    loadWards()
    
    return () => {
      isMounted = false
    }
  }, [formData.districtId])

  // Calculate shipping fee with debounce (wait 500ms after user stops changing address)
  useEffect(() => {
    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    if (!formData.districtId || !formData.wardCode) {
      setShippingFee(DEFAULT_SHIPPING_FEE)
      onShippingFeeChange?.(DEFAULT_SHIPPING_FEE)
      onLoadingChange?.(false)
      return
    }

    // Debounce: wait 500ms before calculating
    debounceTimerRef.current = setTimeout(async () => {
      onLoadingChange?.(true)

      // Calculate total weight + dimensions silently (no console spam)
      let totalWeight = 0
      let totalLength = 0
      let totalWidth = 0
      let totalHeight = 0

      cartItems.forEach((item) => {
        if (selectedItems.has(`${item.product_id}-${item.color}-${item.size}`)) {
          const itemQuantity = item.quantity || 1
          const itemWeightPerUnit = (item.weight ?? 500) || 500
          const itemWeight = itemWeightPerUnit * itemQuantity
          const itemLength = (item.length ?? 20) || 20
          const itemWidth = (item.width ?? 20) || 20
          const itemHeight = (item.height ?? 20) || 20

          totalWeight += itemWeight
          totalLength += itemLength * itemQuantity
          totalWidth = Math.max(totalWidth, itemWidth)
          totalHeight = Math.max(totalHeight, itemHeight)
        }
      })

      // Ensure minimum dimensions
      totalWeight = Math.max(totalWeight, 200)
      totalLength = Math.max(totalLength, 10)
      totalWidth = Math.max(totalWidth, 10)
      totalHeight = Math.max(totalHeight, 10)

      // Determine service type (silent logging)
      const serviceType = totalWeight >= 20000 ? 5 : 2

      const result = await calculateFee({
        to_district_id: formData.districtId,
        to_ward_code: formData.wardCode,
        weight: totalWeight,
        length: totalLength,
        width: totalWidth,
        height: totalHeight,
      })

      if (result.success && result.data) {
        setShippingFee(result.data.total || DEFAULT_SHIPPING_FEE)
        onShippingFeeChange?.(result.data.total || DEFAULT_SHIPPING_FEE)
      } else {
        setShippingFee(DEFAULT_SHIPPING_FEE)
        onShippingFeeChange?.(DEFAULT_SHIPPING_FEE)
      }
      
      onLoadingChange?.(false)
    }, 500) // 500ms debounce delay

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [formData.districtId, formData.wardCode, cartItems, selectedItems, calculateFee, onShippingFeeChange, onLoadingChange])

  const handleToggleItem = (itemKey: string) => {
    const updated = new Set(selectedItems)
    if (updated.has(itemKey)) {
      updated.delete(itemKey)
    } else {
      updated.add(itemKey)
    }
    setSelectedItems(updated)
  }

  const handleSelectAll = () => {
    if (selectedItems.size === cartItems.length) {
      setSelectedItems(new Set())
    } else {
      setSelectedItems(new Set(cartItems.map((item) => `${item.product_id}-${item.color}-${item.size}`)))
    }
  }

  const selectedTotal = cartItems
    .filter((item) => selectedItems.has(`${item.product_id}-${item.color}-${item.size}`))
    .reduce((sum, item) => sum + item.price * item.quantity, 0)

  // Apply free shipping promotion if applicable
  const isFreeShipping = appliedPromotion?.promotion_type === 'free_shipping'
  const finalShippingFee = isFreeShipping ? 0 : shippingFee
  const totalWithShipping = selectedTotal + (selectedItems.size > 0 ? finalShippingFee : 0)

  const shippingBreakdown = shippingData ? getShippingFeeBreakdown(shippingData) : []

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    const selectedOrderItems = cartItems.filter(item => 
      selectedItems.has(`${item.product_id}-${item.color}-${item.size}`)
    )
    
    if (selectedOrderItems.length === 0) {
      alert('Vui lòng chọn ít nhất một sản phẩm')
      return
    }

    // Track GA4 begin_checkout event
    const ga4Items: GA4Product[] = selectedOrderItems.map(item => ({
      item_id: item.product_id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
      item_variant: item.size || item.color ? `${item.color || ''}${item.size ? ' - ' + item.size : ''}`.trim() : undefined,
    }))

    ga4Analytics.trackBeginCheckout({
      items: ga4Items,
      value: totalWithShipping,
      currency: 'VND',
    })

    console.log('🏁 [GA4] begin_checkout tracked')
    
    setShowPaymentModal(true)
  }

  const handlePaymentConfirm = async (paymentMethod: 'bank_transfer' | 'cod', transferContent: string, qrUrl: string, fbp?: string, fbc?: string) => {
    console.log('💳 [CheckoutForm] handlePaymentConfirm called with:', { fbp, fbc, paymentMethod })
    setShowPaymentModal(false)
    setLoading(true)
    setError(null)

    try {
      if (!formData.customerName.trim()) {
        throw new Error('Vui lòng nhập họ và tên')
      }
      if (!formData.phone.trim()) {
        throw new Error('Vui lòng nhập số điện thoại')
      }
      if (!formData.detailedAddress.trim()) {
        throw new Error('Vui lòng nhập địa chỉ chi tiết')
      }

      const fullAddress = `${formData.detailedAddress}, ${formData.ward}, ${formData.district}, ${formData.province}`
      const orderItems = cartItems
        .filter((item) => selectedItems.has(`${item.product_id}-${item.color}-${item.size}`))
        .filter((item) => item.product_id && item.variant_id)
        .map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          product_name: item.name || 'Unknown',
          quantity: item.quantity || 1,
          price: item.price || 0,
          color: item.color || '',
          size: item.size || '',
          sku: item.sku || '',
          weight_kg: item.weight ? item.weight / 1000 : null,
          length_cm: item.length || null,
          width_cm: item.width || null,
          height_cm: item.height || null,
        }))

      if (orderItems.length === 0) {
        throw new Error('No valid products selected')
      }

      const orderPayload = {
        order: {
          user_id: userId,
          total: totalWithShipping,
          shipping_fee: finalShippingFee,
          payment_method: paymentMethod,
          payment_status: paymentMethod === 'bank_transfer' ? 'pending' : 'cod',
          order_status: 'pending',
          shipping_address: fullAddress,
          customer_name: formData.customerName,
          customer_email: formData.email || null,
          customer_phone: formData.phone,
          note: formData.note,
          fbp: fbp || null,
          fbc: fbc || null,
        },
        items: orderItems,
      }

      console.log('💳 [CheckoutForm] Sending order payload:', JSON.stringify(orderPayload.order, null, 2))

      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      })

      const orderResult = await orderResponse.json()
      if (!orderResponse.ok) throw new Error(orderResult.error || 'Failed to create order')

      const orderId = orderResult.order.id

      // 🔥 Track GA4 purchase event immediately after order creation succeeds
      // Not dependent on /api/payment-transfers success
      // Build GA4 items from validated orderItems (same list sent to Supabase)
      const ga4Items: GA4Product[] = orderItems.map(item => ({
        item_id: item.product_id,
        item_name: item.product_name,
        price: item.price,
        quantity: item.quantity,
        item_variant: item.color || item.size ? `${item.color || ''}${item.size ? ' - ' + item.size : ''}`.trim() : undefined,
      }))

      // Calculate product subtotal (without shipping)
      const productSubtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

      ga4Analytics.trackPurchase({
        transaction_id: orderId, // Use actual Supabase order ID
        value: productSubtotal, // Only product value (excluding shipping)
        shipping: finalShippingFee, // Separate shipping fee per GA4 Ecommerce spec
        currency: 'VND',
        items: ga4Items,
      })

      console.log('✅ [GA4] purchase event sent with transaction_id:', orderId, {
        productSubtotal,
        shipping: finalShippingFee,
        total: totalWithShipping,
      })

      // After GA4 tracked, attempt payment transfer
      // If payment-transfers fails, purchase event is already recorded
      const bankAccount = '0865816910'
      const bankName = 'MB Bank'

      let paymentTransferId: string | null = null

      try {
        const transferResponse = await fetch('/api/payment-transfers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order_id: orderId,
            user_id: userId || null,
            transfer_content: transferContent,
            qr_code_url: qrUrl,
            bank_account: bankAccount,
            bank_name: bankName,
            amount: totalWithShipping,
            payment_method: paymentMethod,
          }),
        })

        const transferResult = await transferResponse.json()
        if (!transferResponse.ok) {
          console.warn('⚠️ [CheckoutForm] Payment transfer creation failed, but order already created:', transferResult.error)
          // Don't throw - order and purchase event already recorded
        } else {
          paymentTransferId = transferResult.payment_transfer_id
        }
      } catch (transferError) {
        console.warn('⚠️ [CheckoutForm] Payment transfer error (order and GA4 purchase already recorded):', transferError)
        // Don't throw - order and purchase event already recorded
      }

      setCreatedOrderId(orderId)
      clearCart()
      
      let message = `✅ Đơn hàng được tạo!\nMã Đơn: ${orderId}\nTổng Tiền: ${(totalWithShipping || 0).toLocaleString()} VND`
      
      if (paymentMethod === 'bank_transfer') {
        if (paymentTransferId) {
          message += `\n\n💳 Mã Giao Dịch:\n${paymentTransferId}`
        }
        message += `\n\n📱 Quý khách vui lòng chuyển khoản theo thông tin QR`
      } else if (paymentMethod === 'cod') {
        message += `\n\n📦 Quý khách sẽ trả tiền khi nhận hàng`
      }
      
      alert(message)
      window.location.href = '/'
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {!cartItems || cartItems.length === 0 ? (
        <div className="p-4 text-center bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-yellow-700 font-semibold">🛒 Giỏ hàng trống</p>
          <p className="text-sm text-yellow-600 mt-1">Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 border-t border-border pt-4">
          <div className="bg-muted p-3 rounded-md">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold">Sản Phẩm ({selectedItems.size}/{cartItems.length})</p>
              <button type="button" onClick={handleSelectAll} className="text-sm text-primary hover:underline">
                {selectedItems.size === cartItems.length ? 'Bỏ chọn' : 'Chọn tất cả'}
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {cartItems.map((item) => {
                const itemKey = `${item.product_id}-${item.color}-${item.size}`
                return (
                  <div key={itemKey} className={`flex items-center gap-3 p-2 rounded-lg border-2 ${selectedItems.has(itemKey) ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.color}{item.size && ` x ${item.size}`}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-primary text-sm">{((item.price || 0) * item.quantity).toLocaleString()} VND</p>
                      <p className="text-xs">x{item.quantity}</p>
                    </div>
                    <input type="checkbox" checked={selectedItems.has(itemKey)} onChange={() => handleToggleItem(itemKey)} className="w-5 h-5 cursor-pointer" />
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">Thông Tin Khách Hàng</p>
            <input type="text" placeholder="Họ và tên (bắt buộc)" value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} className="w-full px-3 py-2 border border-border rounded-md text-sm mb-2" required />
            <input type="email" placeholder="Email (tùy chọn)" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-border rounded-md text-sm mb-2" />
            <input type="tel" placeholder="Số điện thoại (bắt buộc)" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 border border-border rounded-md text-sm" required />
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">Địa Chỉ Giao Hàng</p>
            <select value={formData.province} onChange={(e) => setFormData({ ...formData, province: e.target.value, district: '', districtId: 0, ward: '', wardCode: '' })} className="w-full px-3 py-2 border border-border rounded-md text-sm mb-2" required>
              <option value="">Chọn Tỉnh/Thành Phố</option>
              {provinces && provinces.map((p) => <option key={p.province_id} value={p.province_id}>{p.province_name}</option>)}
            </select>

            <select value={formData.districtId} onChange={(e) => { const id = parseInt(e.target.value); const d = districts.find((x) => x.district_id === id); setFormData({ ...formData, districtId: id, district: d?.district_name || '', ward: '', wardCode: '' }); }} disabled={loadingDistricts || !districts || districts.length === 0} className="w-full px-3 py-2 border border-border rounded-md text-sm mb-2" required>
              <option value="">
                {loadingDistricts ? '⏳ Đang tải Huyện...' : 'Chọn Quận/Huyện'}
              </option>
              {districts && districts.map((d) => <option key={d.district_id} value={d.district_id}>{d.district_name}</option>)}
            </select>

            <select value={formData.wardCode} onChange={(e) => { const w = wards.find((x) => x.ward_code === e.target.value); setFormData({ ...formData, wardCode: e.target.value, ward: w?.ward_name || '' }); }} disabled={loadingWards || !wards || wards.length === 0} className="w-full px-3 py-2 border border-border rounded-md text-sm mb-2" required>
              <option value="">
                {loadingWards ? '⏳ Đang tải Phường/Xã...' : 'Chọn Phường/Xã'}
              </option>
              {wards && wards.map((w) => <option key={w.ward_code} value={w.ward_code}>{w.ward_name}</option>)}
            </select>

            <textarea placeholder="Địa chỉ chi tiết" value={formData.detailedAddress} onChange={(e) => setFormData({ ...formData, detailedAddress: e.target.value })} className="w-full px-3 py-2 border border-border rounded-md text-sm resize-none" rows={2} required />
          </div>

          <textarea placeholder="Ghi chú (tùy chọn)" value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })} className="w-full px-3 py-2 border border-border rounded-md text-sm resize-none" rows={2} />

          {/* Chi tiết phí vận chuyển */}
          {shippingBreakdown && shippingBreakdown.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 p-3 rounded-md space-y-1">
              <p className="text-xs font-semibold text-blue-900">Chi tiết phí vận chuyển:</p>
              {shippingBreakdown.map((item) => (
                <div key={item.label} className="flex justify-between text-xs text-blue-700">
                  <span>{item.label}</span>
                  <span className="font-semibold">{formatShippingFee(item.amount)}</span>
                </div>
              ))}
            </div>
          )}

          {shippingWarning && (
            <div className="bg-yellow-50 border border-yellow-200 p-2 rounded-md text-xs text-yellow-700">
              ⚠️ {shippingWarning}
            </div>
          )}

          {shippingError && (
            <div className="bg-red-50 border border-red-200 p-2 rounded-md text-xs text-red-700">
              ❌ {shippingError}
            </div>
          )}

          {/* Tóm tắt đơn hàng */}
          <div className="bg-muted p-3 rounded-md space-y-2">
            <div className="flex justify-between text-sm">
              <span>Tạm Tính:</span>
              <span className="font-semibold">{(selectedTotal || 0).toLocaleString('vi-VN')}đ</span>
            </div>

            {/* Only show shipping if user selected address */}
            {formData.districtId && formData.wardCode && (
              <div className="flex justify-between text-sm border-t border-border pt-2">
                <span>Vận Chuyển:</span>
                <span className="font-semibold">
                  {shippingLoading ? '⏳ Đang tính...' : (isFreeShipping ? 'Miễn phí 📦' : `${shippingFee.toLocaleString('vi-VN')}đ`)}
                </span>
              </div>
            )}

            {/* Info when no address selected */}
            {(!formData.districtId || !formData.wardCode) && (
              <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs text-blue-700 mt-2">
                💡 Chọn địa chỉ gửi hàng để tính phí vận chuyển
              </div>
            )}

            <div className="flex justify-between text-base font-bold border-t border-border pt-2">
              <span>Tổng Cộng:</span>
              <span className="text-primary">{totalWithShipping.toLocaleString('vi-VN')}đ</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={loading || shippingLoading || selectedItems.size === 0} className="flex-1 bg-primary text-white font-bold py-2 rounded-md hover:bg-orange-600 disabled:opacity-50">
              {loading ? 'Đang xử lý...' : `Thanh Toán (${selectedItems.size})`}
            </button>
            <button type="button" onClick={onClose} className="flex-1 border border-border font-semibold py-2 rounded-md hover:bg-muted">
              Hủy
            </button>
          </div>

          {error && <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">{error}</div>}
        </form>
      )}

      {showPaymentModal && (
        <PaymentModal 
          orderTotal={totalWithShipping}
          onClose={() => setShowPaymentModal(false)} 
          onConfirmPayment={handlePaymentConfirm}
        />
      )}
    </>
  )
}

// Memoize to prevent unnecessary re-renders from parent
export const CheckoutForm = memo(CheckoutFormContent)
