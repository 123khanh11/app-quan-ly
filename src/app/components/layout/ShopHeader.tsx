'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/services/supabase'
import { CategoryMenu } from '../shop/CategoryMenu'
import { useFavorites } from '@/app/context/FavoritesContext'
import { useCart } from '@/app/context/CartContext'
import { Menu, X } from 'lucide-react'

interface ShopInfo {
  id: string
  shop_name: string
  phone: string
  zalo: string
  address: string
  city: string
  district: string
  ward: string
  email?: string
  facebook_url?: string
  logo_url?: string
  description?: string
}

interface UserProfile {
  user_id: string
  full_name?: string
  avatar_url?: string
  email: string
}

export function ShopHeader({ onNavigate, onSelectCategory }: { onNavigate?: (page: string) => void; onSelectCategory?: (categoryId: string, categoryName: string) => void }) {
  const [shopInfo, setShopInfo] = useState<ShopInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const { favorites } = useFavorites()
  const { cartCount } = useCart()

  // Get user and profile on mount
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUser(session.user)
      }
    }

    checkAuth()

    // Listen to auth changes
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user)
      } else {
        setUser(null)
        setUserProfile(null)
      }
    })

    return () => {
      subscription?.subscription.unsubscribe()
    }
  }, [])

  // Load shop info
  useEffect(() => {
    const loadShopInfo = async () => {
      try {
        const { data, error } = await supabase
          .from('shop_info')
          .select('*')
          .limit(1)
          .single()

        if (error) throw error
        setShopInfo(data)
      } catch (err) {
        console.error('Error loading shop info:', err)
      } finally {
        setLoading(false)
      }
    }

    loadShopInfo()
  }, [])

  if (loading) return null

  return (
    <div className="w-full">
      {/* Mobile: Header Row 1 - Logo + Hamburger + Icons */}
      <div className="flex bg-blue-950 text-white py-2 px-2 w-full md:hidden">
        <div className="flex items-center justify-between gap-2 w-full">
          {/* Left: Logo */}
          <a href="/" className="flex items-center flex-shrink-0">
            {shopInfo?.logo_url ? (
              <img src={shopInfo.logo_url} alt={shopInfo?.shop_name} className="h-12 w-auto object-contain" />
            ) : (
              <div className="text-white font-bold text-sm">
                {shopInfo?.shop_name || 'Shop'}
              </div>
            )}
          </a>

          {/* Center: Icons - Distributed Evenly */}
          <div className="flex items-center justify-center flex-1 gap-6 px-2">
            {/* Favorites */}
            <button onClick={() => onNavigate?.('favorites')} className="relative flex flex-col items-center gap-0.5 hover:opacity-80 cursor-pointer">
              <span className="text-2xl">❤️</span>
              {favorites.length > 0 && (
                <span className="absolute -top-3 -right-3 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button onClick={() => onNavigate?.('cart')} className="relative flex flex-col items-center gap-0.5 hover:opacity-80 cursor-pointer">
              <span className="text-2xl">🛒</span>
              {cartCount > 0 && (
                <span className="absolute -top-3 -right-3 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account */}
            {user ? (
              <button onClick={() => onNavigate?.('account')} className="flex flex-col items-center gap-0.5 hover:opacity-80 cursor-pointer">
                {user.user_metadata?.avatar_url ? (
                  <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-7 h-7 rounded-full" />
                ) : (
                  <span className="text-2xl">👤</span>
                )}
              </button>
            ) : (
              <button onClick={() => onNavigate?.('account')} className="flex flex-col items-center gap-0.5 hover:opacity-80 cursor-pointer">
                <span className="text-2xl">👤</span>
              </button>
            )}
          </div>

          {/* Right: Hamburger Menu */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-blue-800 rounded transition-colors flex-shrink-0"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile: Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-blue-900 text-white px-2 py-3 space-y-2 border-t border-blue-800">
          <a href="/" className="block py-2 px-2 hover:bg-blue-800 rounded text-sm font-semibold">
            Sản phẩm mới
          </a>
          <a href="/" className="block py-2 px-2 hover:bg-blue-800 rounded text-sm font-semibold">
            Hàng Bán Chạy
          </a>
          <a href="/" className="block py-2 px-2 hover:bg-blue-800 rounded text-sm font-semibold">
            Liên hệ
          </a>
          <div className="py-2 px-2 border-t border-blue-800">
            <CategoryMenu onSelectCategory={(id, name) => {
              onSelectCategory?.(id, name)
              setMobileMenuOpen(false)
            }} />
          </div>
        </div>
      )}

      {/* Mobile: Search Bar */}
      <div className="md:hidden bg-blue-950 text-white px-2 py-3 w-full">
        <div className="flex items-center bg-white rounded-md overflow-hidden">
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm..."
            className="flex-1 px-3 py-2 text-sm text-gray-800 outline-none"
          />
          <button className="px-3 py-2 bg-orange-500 text-white font-semibold text-sm hover:bg-orange-600">
            Tìm
          </button>
        </div>
      </div>

      {/* Desktop: Full Header */}
      <div className="hidden md:block bg-blue-950 text-white py-3 px-4 w-full">
        <div className="flex items-center justify-between gap-6 min-w-0">
          {/* Logo - Desktop */}
          <a href="/" className="flex items-center gap-2 flex-shrink-0 min-w-0">
            {shopInfo?.logo_url ? (
              <img src={shopInfo.logo_url} alt={shopInfo?.shop_name} className="h-20 w-auto object-contain" />
            ) : (
              <div className="text-white font-bold text-lg">
                {shopInfo?.shop_name || 'Shop'}
              </div>
            )}
          </a>

          {/* Search Bar + Nav - CENTER */}
          <div className="flex-1 flex flex-col items-center gap-2 min-w-0">
            {/* Search Bar */}
            <div className="w-full max-w-md">
              <div className="flex items-center bg-white rounded-md overflow-hidden">
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm..."
                  className="flex-1 px-3 py-2 text-sm text-gray-800 outline-none"
                />
                <button className="px-4 py-2 bg-blue-700 text-white font-semibold text-sm hover:bg-blue-800">
                  Tìm
                </button>
              </div>
            </div>

            {/* Navigation Bar - Dynamic Categories */}
            <nav className="flex gap-6 text-xs font-semibold whitespace-nowrap">
              <a href="/" className="hover:opacity-90">Sản Phẩm Mới</a>
              <a href="/" className="hover:opacity-90">Hàng Bán Chạy</a>
              <CategoryMenu onSelectCategory={onSelectCategory || (() => {})} />
              <a href="/" className="hover:opacity-90">Liên Hệ</a>
            </nav>
          </div>

          {/* Icons - RIGHT (Desktop) */}
          <div className="flex items-center gap-6 flex-shrink-0 min-w-0">
            {/* Favorites */}
            <button onClick={() => onNavigate?.('favorites')} className="relative flex flex-col items-center gap-1 hover:opacity-80 text-xs cursor-pointer">
              <span className="text-xl">❤️</span>
              <span>Yêu thích</span>
              {favorites.length > 0 && (
                <span className="absolute -top-2 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button onClick={() => onNavigate?.('cart')} className="relative flex flex-col items-center gap-1 hover:opacity-80 text-xs cursor-pointer">
              <span className="text-xl">🛒</span>
              <span>Giỏ Hàng</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account */}
            {user ? (
              <button onClick={() => onNavigate?.('account')} className="relative flex flex-col items-center gap-1 hover:opacity-80 text-xs cursor-pointer">
                {user.user_metadata?.avatar_url ? (
                  <>
                    <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-8 h-8 rounded-full" />
                    <span className="text-xs">Tài khoản</span>
                  </>
                ) : (
                  <>
                    <span className="text-xl">👤</span>
                    <span>Tài khoản</span>
                  </>
                )}
              </button>
            ) : (
              <button onClick={() => onNavigate?.('account')} className="flex flex-col items-center gap-1 hover:opacity-80 text-xs cursor-pointer">
                <span className="text-xl">👤</span>
                <span>Tài khoản</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Orange Banner */}
      <div className="bg-orange-500 text-white py-2 px-2 md:px-4 w-full">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Text */}
          <div className="text-xs md:text-sm font-semibold text-center md:text-left flex-1">
            KHÁM PHÁ CÁC GIẢI PHÁP PHỤ TÙNG XE MÁY & NÔNG NGHIỆP CỦA CHÚNG TÔI
          </div>

          {/* Contact Buttons */}
          <div className="flex gap-2 justify-center md:justify-end flex-shrink-0">
            {/* Zalo Button */}
            <button
              onClick={() => window.open('https://zalo.me/0398298889', '_blank')}
              className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-full font-semibold transition-all shadow-md text-xs md:text-sm"
              title="Chat Zalo"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2c5.514 0 10 4.486 10 10s-4.486 10-10 10S2 17.514 2 12 6.486 2 12 2zm3.5 7c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2zm-5 0c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2zm-5 0c-.276 0-.5.224-.5.5v4.5c0 .276.224.5.5.5h2c.276 0 .5-.224.5-.5V9.5c0-.276-.224-.5-.5-.5h-2z"/>
              </svg>
              <span className="hidden sm:inline">Zalo</span>
            </button>

            {/* Phone Button */}
            <button
              onClick={() => window.location.href = 'tel:0398298889'}
              className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-full font-semibold transition-all shadow-md text-xs md:text-sm"
              title="Gọi điện thoại"
            >
              <span>📞</span>
              <span className="hidden sm:inline">039 829 8889</span>
              <span className="sm:hidden">Gọi</span>
            </button>

            {/* Messenger Button */}
            <button
              onClick={() => window.open('https://m.me/khanhtradevn', '_blank')}
              className="flex items-center gap-1 bg-blue-700 hover:bg-blue-800 text-white px-3 py-1.5 rounded-full font-semibold transition-all shadow-md text-xs md:text-sm"
              title="Chat Messenger"
            >
              <span>💬</span>
              <span className="hidden sm:inline">Tin nhắn</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
