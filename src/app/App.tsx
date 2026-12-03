import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useParams, useLocation } from "react-router-dom";
import { CartProvider, useCart } from "@/app/context/CartContext";
import { FavoritesProvider } from "@/app/context/FavoritesContext";
import { ga4Analytics } from "@/services/ga4Analytics";
import { ShopHome } from "@/app/components/shop/ShopHome";
import { CartPage } from "@/app/components/shop/Cart";
import { CheckoutPage } from "@/app/pages/checkout";
import { OrderTrackingPage } from "@/app/components/shop/OrderTracking";
import { FavoritesPage } from "@/app/components/shop/FavoritesPage";
import { ProductDetailPage as ProductDetailPageComponent } from "@/app/components/shop/ProductDetailPage";
import { FloatingContactPanel } from "@/app/components/layout/FloatingContactPanel";
import { LoginModal } from "@/app/components/auth/LoginModal";
import { ShopHeader } from "@/app/components/layout/ShopHeader";
import { ShopFooter } from "@/app/components/layout/ShopFooter";
import { supabase } from "@/services/supabase";

// Product Detail Page Component
function ProductDetailPageRoute() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  if (!productId) {
    return <div>Product not found</div>;
  }

  return (
    <ProductDetailPageComponent 
      productId={productId}
      onBack={() => navigate('/')}
      onNavigate={(page) => {
        if (page === 'checkout') {
          navigate('/cart')
        } else if (page === 'favorites') {
          navigate('/favorites')
        } else if (page === 'cart') {
          navigate('/cart')
        }
      }}
    />
  );
}

/**
 * Get page title for GA4 tracking based on route
 */
function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'Shop Home';
  if (pathname === '/cart') return 'Shopping Cart';
  if (pathname === '/favorites') return 'Favorites';
  if (pathname.startsWith('/products/')) return 'Product Details';
  if (pathname.startsWith('/order/')) return 'Order Tracking';
  return 'E-commerce Store';
}

function AppContent() {
  const [currentPage, setCurrentPage] = useState<"shop" | "cart" | "order" | "favorites">("shop");
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [selectedCategoryName, setSelectedCategoryName] = useState<string>("");
  const [user, setUser] = useState<any>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Track page view on route change (GA4)
  useEffect(() => {
    const pageTitle = getPageTitle(location.pathname);
    ga4Analytics.trackPageView({
      page_path: location.pathname,
      page_title: pageTitle,
      page_location: window.location.href,
    });
  }, [location.pathname]);

  // Check auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      console.log('Session data:', data);
      if (data.session) {
        console.log('User found:', data.session.user);
        setUser(data.session.user);
      } else {
        console.log('No session found');
      }
    };

    checkAuth();

    // Listen to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        if (session) {
          setUser(session.user);
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  const handleLogout = async () => {
    try {
      console.log('🔄 Starting logout...');
      
      // Save cart and favorites before clearing storage
      const cartBackup = localStorage.getItem('shopping_cart');
      const favoritesBackup = localStorage.getItem('favorites');
      // Save GA4 anti-duplicate cache
      const ga4CacheBackup = sessionStorage.getItem('ga4_purchased_orders');
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('❌ Supabase signOut error:', error);
      } else {
        console.log('✅ Supabase signed out successfully');
      }
      
      // Clear auth-related localStorage only (not sessionStorage to preserve GA4 cache across logout)
      localStorage.removeItem('supabase.auth.token');
      localStorage.removeItem('sb-token');
      
      // Restore cart, favorites, and GA4 cache
      if (cartBackup) localStorage.setItem('shopping_cart', cartBackup);
      if (favoritesBackup) localStorage.setItem('favorites', favoritesBackup);
      if (ga4CacheBackup) sessionStorage.setItem('ga4_purchased_orders', ga4CacheBackup);
      
      // Clear local state
      setUser(null);
      setIsProfileOpen(false);
      
      console.log('✅ Auth cleared, cart, favorites & GA4 cache preserved');
      
      // Navigate to home
      navigate('/');
      
    } catch (error) {
      console.error('❌ Logout error:', error);
      window.location.href = '/';
    }
  };

  const handleViewOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setCurrentPage("order");
  };

  const handleSelectCategory = (categoryId: string, categoryName: string) => {
    setSelectedCategoryId(categoryId);
    setSelectedCategoryName(categoryName);
    setCurrentPage("shop");
    navigate('/');
  };

  const handleClearCategory = () => {
    setSelectedCategoryId("");
    setSelectedCategoryName("");
  };

  return (
    <>
      <div
        className="min-h-screen w-full bg-background flex flex-col"
        style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}
      >
        {/* SHOP HEADER WITH INFO */}
        <ShopHeader 
          onNavigate={(page) => {
            if (page === 'shop') {
              setCurrentPage('shop')
              navigate('/')
            }
            else if (page === 'cart') {
              setCurrentPage('cart')
              navigate('/cart')
            }
            else if (page === 'favorites') {
              setCurrentPage('favorites')
              navigate('/favorites')
            }
            else if (page === 'account') setIsLoginOpen(true)
          }}
          onSelectCategory={handleSelectCategory}
        />

        {/* ── PAGE CONTENT ── */}
        <main>
          <Routes>
            <Route path="/" element={
              <ShopHome
                selectedCategoryId={selectedCategoryId}
                selectedCategoryName={selectedCategoryName}
                onClearCategory={handleClearCategory}
              />
            } />
            <Route path="/products/:productId" element={<ProductDetailPageRoute />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/order/:orderId" element={<OrderTrackingPage orderId={selectedOrderId} />} />
          </Routes>
        </main>

        {/* SHOP FOOTER */}
        <ShopFooter />
      </div>

      {/* ── LOGIN MODAL ── */}
      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      {/* ── FLOATING CONTACT PANEL (Zalo + Phone + Cart) ── */}
      <FloatingContactPanel 
        cartCount={cartCount}
        onCartClick={() => {
          setCurrentPage('cart')
          navigate('/cart')
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <FavoritesProvider>
          <AppContent />
        </FavoritesProvider>
      </CartProvider>
    </BrowserRouter>
  );
}
