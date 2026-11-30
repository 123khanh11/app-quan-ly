/**
 * Google Analytics 4 Service
 * Handles GA4 event tracking for e-commerce
 * Measurement ID: G-TQM6PBWMVR
 */

/**
 * Type definitions for GA4 events
 */
export interface GA4Product {
  item_id: string
  item_name: string
  price?: number
  quantity?: number
  item_category?: string
  item_category2?: string
  item_category3?: string
  item_category4?: string
  item_category5?: string
  item_brand?: string
  item_variant?: string
}

export interface GA4PageViewParams {
  page_path: string
  page_title?: string
  page_location?: string
}

export interface GA4ViewItemParams {
  items: GA4Product[]
  value?: number
  currency?: string
}

export interface GA4AddToCartParams {
  items: GA4Product[]
  value: number
  currency: string
}

export interface GA4ViewCartParams {
  items: GA4Product[]
  value: number
  currency: string
}

export interface GA4BeginCheckoutParams {
  items: GA4Product[]
  value: number
  currency: string
  coupon?: string
}

export interface GA4PurchaseParams {
  transaction_id: string
  affiliation?: string
  value: number // Product subtotal (excluding shipping)
  currency: string
  tax?: number
  shipping?: number // Shipping fee (sent separately per GA4 Ecommerce spec)
  items: GA4Product[]
  coupon?: string
}

/**
 * GA4 Analytics Service
 */
export const ga4Analytics = {
  /**
   * Check if gtag is available globally
   */
  isAvailable: (): boolean => {
    return typeof window !== 'undefined' && (window as any).gtag !== undefined
  },

  /**
   * Track page view
   * Called when user navigates to a new page (SPA)
   */
  trackPageView: (params: GA4PageViewParams): void => {
    if (!ga4Analytics.isAvailable()) {
      console.warn('⚠️ [GA4] gtag not available for page_view')
      return
    }

    try {
      const gtag = (window as any).gtag
      gtag('event', 'page_view', {
        page_path: params.page_path,
        page_title: params.page_title || document.title,
        page_location: params.page_location || window.location.href,
      })
      console.log('📄 [GA4] page_view tracked:', {
        path: params.page_path,
        title: params.page_title,
      })
    } catch (error) {
      console.error('❌ [GA4] Error tracking page_view:', error)
    }
  },

  /**
   * Track view_item event
   * Called when user opens product detail page
   */
  trackViewItem: (params: GA4ViewItemParams): void => {
    if (!ga4Analytics.isAvailable()) {
      console.warn('⚠️ [GA4] gtag not available for view_item')
      return
    }

    try {
      const gtag = (window as any).gtag
      gtag('event', 'view_item', {
        items: params.items,
        value: params.value,
        currency: params.currency || 'VND',
      })
      console.log('👁️ [GA4] view_item tracked:', {
        items: params.items.length,
        value: params.value,
      })
    } catch (error) {
      console.error('❌ [GA4] Error tracking view_item:', error)
    }
  },

  /**
   * Track add_to_cart event
   * Called when user adds product to cart
   */
  trackAddToCart: (params: GA4AddToCartParams): void => {
    if (!ga4Analytics.isAvailable()) {
      console.warn('⚠️ [GA4] gtag not available for add_to_cart')
      return
    }

    try {
      const gtag = (window as any).gtag
      gtag('event', 'add_to_cart', {
        items: params.items,
        value: params.value,
        currency: params.currency,
      })
      console.log('🛒 [GA4] add_to_cart tracked:', {
        items: params.items.length,
        value: params.value,
        currency: params.currency,
      })
    } catch (error) {
      console.error('❌ [GA4] Error tracking add_to_cart:', error)
    }
  },

  /**
   * Track view_cart event
   * Called when user views cart page
   */
  trackViewCart: (params: GA4ViewCartParams): void => {
    if (!ga4Analytics.isAvailable()) {
      console.warn('⚠️ [GA4] gtag not available for view_cart')
      return
    }

    try {
      const gtag = (window as any).gtag
      gtag('event', 'view_cart', {
        items: params.items,
        value: params.value,
        currency: params.currency,
      })
      console.log('🛒 [GA4] view_cart tracked:', {
        items: params.items.length,
        value: params.value,
      })
    } catch (error) {
      console.error('❌ [GA4] Error tracking view_cart:', error)
    }
  },

  /**
   * Track begin_checkout event
   * Called when user starts checkout process
   */
  trackBeginCheckout: (params: GA4BeginCheckoutParams): void => {
    if (!ga4Analytics.isAvailable()) {
      console.warn('⚠️ [GA4] gtag not available for begin_checkout')
      return
    }

    try {
      const gtag = (window as any).gtag
      gtag('event', 'begin_checkout', {
        items: params.items,
        value: params.value,
        currency: params.currency,
        coupon: params.coupon,
      })
      console.log('🏁 [GA4] begin_checkout tracked:', {
        items: params.items.length,
        value: params.value,
      })
    } catch (error) {
      console.error('❌ [GA4] Error tracking begin_checkout:', error)
    }
  },

  /**
   * Track purchase event
   * Called after order is successfully created in Supabase
   * Uses transaction_id to prevent duplicate tracking
   * Value should be product subtotal (excluding shipping)
   * Shipping should be sent separately
   */
  trackPurchase: (params: GA4PurchaseParams): void => {
    if (!ga4Analytics.isAvailable()) {
      console.warn('⚠️ [GA4] gtag not available for purchase')
      return
    }

    try {
      // Check sessionStorage anti-duplicate layer (browser-level prevention)
      let purchasedOrderIds = new Set<string>()
      
      try {
        const cached = sessionStorage.getItem('ga4_purchased_orders')
        if (cached) {
          const parsed = JSON.parse(cached)
          if (Array.isArray(parsed)) {
            purchasedOrderIds = new Set(parsed)
          }
        }
      } catch (cacheError) {
        console.warn('⚠️ [GA4] Error reading purchase cache:', cacheError)
        // Continue tracking - cache read failure should not block event send
      }

      if (purchasedOrderIds.has(params.transaction_id)) {
        console.log(
          '⚠️ [GA4] Purchase already tracked for transaction_id:',
          params.transaction_id
        )
        return
      }

      const gtag = (window as any).gtag
      
      // Build purchase event with product value only (not including shipping)
      const purchaseEvent: any = {
        transaction_id: params.transaction_id,
        affiliation: params.affiliation,
        value: params.value, // Product subtotal only
        currency: params.currency,
        tax: params.tax,
        shipping: params.shipping, // Shipping sent separately per GA4 Ecommerce spec
        items: params.items,
        coupon: params.coupon,
      }
      
      // Remove undefined/null fields to keep event clean
      Object.keys(purchaseEvent).forEach(key => 
        purchaseEvent[key] === undefined && delete purchaseEvent[key]
      )

      gtag('event', 'purchase', purchaseEvent)

      // Record transaction_id AFTER gtag() call (assume success, not guaranteed)
      // This follows the requirement: không đánh dấu trước khi gửi
      purchasedOrderIds.add(params.transaction_id)
      
      try {
        sessionStorage.setItem(
          'ga4_purchased_orders',
          JSON.stringify(Array.from(purchasedOrderIds))
        )
      } catch (writeError) {
        console.warn('⚠️ [GA4] Error saving purchase cache:', writeError)
        // Failure to save cache should not invalidate the purchase event send
        // User can still re-purchase if sessionStorage unavailable on next attempt
      }

      console.log('✅ [GA4] purchase event sent:', {
        transaction_id: params.transaction_id,
        value: params.value,
        shipping: params.shipping,
        items: params.items.length,
      })
    } catch (error) {
      console.error('❌ [GA4] Error tracking purchase:', error)
    }
  },

  /**
   * Clear sessionStorage anti-duplicate cache
   * Call this when user logs out or starts a new session
   */
  clearPurchaseCache: (): void => {
    try {
      sessionStorage.removeItem('ga4_purchased_orders')
      console.log('🧹 [GA4] Purchase cache cleared')
    } catch (error) {
      console.error('❌ [GA4] Error clearing purchase cache:', error)
    }
  },
}
