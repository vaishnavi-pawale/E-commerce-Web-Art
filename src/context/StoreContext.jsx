import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured, fetchProductsFromSupabase } from '../lib/supabase'
import { SEED_PRODUCTS } from '../data/products'

const StoreContext = createContext(null)

const CART_KEY = 'ob_cart_v1'
const CURRENCY_KEY = 'ob_currency_v1'

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(SEED_PRODUCTS)
  const [productsSource, setProductsSource] = useState('local')
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })
  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem(CURRENCY_KEY) || 'INR'
    } catch {
      return 'INR'
    }
  })
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, tone = 'default') => {
    setToast({ message, tone, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  // Persist cart & currency
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // ignore storage errors
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency)
    } catch {
      // ignore storage errors
    }
  }, [currency])

  // Load products from Supabase when configured and populated
  useEffect(() => {
    let active = true
    if (!isSupabaseConfigured) return
    fetchProductsFromSupabase()
      .then((rows) => {
        if (active && rows && rows.length > 0) {
          setProducts(rows)
          setProductsSource('supabase')
        }
      })
      .catch(() => {
        // gracefully keep seed data
      })
    return () => {
      active = false
    }
  }, [])

  // Listen to Supabase Auth state
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user ?? null)
      setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => {
      listener?.subscription?.unsubscribe()
    }
  }, [])

  // Sync cart items to Supabase for signed-in users
  useEffect(() => {
    if (!supabase || !user) return
    let cancelled = false
    supabase
      .from('cart_items')
      .select('product_slug, quantity')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (cancelled || !data || data.length === 0) return
        setCart((prev) => {
          const merged = new Map(prev.map((i) => [i.id, i.quantity]))
          for (const row of data) {
            merged.set(row.product_slug, Math.max(merged.get(row.product_slug) || 0, row.quantity))
          }
          return Array.from(merged.entries()).map(([id, quantity]) => ({ id, quantity }))
        })
      })
    return () => {
      cancelled = true
    }
  }, [user])

  const persistCartRow = useCallback(
    async (productId, quantity) => {
      if (!supabase || !user) return
      if (quantity <= 0) {
        await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user.id)
          .eq('product_slug', productId)
      } else {
        await supabase.from('cart_items').upsert(
          { user_id: user.id, product_slug: productId, quantity },
          { onConflict: 'user_id,product_slug' }
        )
      }
    },
    [user]
  )

  const addToCart = useCallback(
    (product, qty = 1, openDrawer = true) => {
      if (!product || !product.inStock) return
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id)
        const nextQty = (existing?.quantity || 0) + qty
        persistCartRow(product.id, nextQty)
        if (existing) {
          return prev.map((i) => (i.id === product.id ? { ...i, quantity: nextQty } : i))
        }
        return [...prev, { id: product.id, quantity: qty }]
      })
      showToast(`Added "${product.title}" to your bag`)
      if (openDrawer) setIsCartOpen(true)
    },
    [persistCartRow, showToast]
  )

  const updateCartQuantity = useCallback(
    (productId, nextQty) => {
      if (nextQty <= 0) {
        setCart((prev) => prev.filter((i) => i.id !== productId))
        persistCartRow(productId, 0)
        return
      }
      setCart((prev) => prev.map((i) => (i.id === productId ? { ...i, quantity: nextQty } : i)))
      persistCartRow(productId, nextQty)
    },
    [persistCartRow]
  )

  const removeFromCart = useCallback(
    (productId) => {
      setCart((prev) => prev.filter((i) => i.id !== productId))
      persistCartRow(productId, 0)
    },
    [persistCartRow]
  )

  const clearCart = useCallback(async () => {
    setCart([])
    if (supabase && user) {
      await supabase.from('cart_items').delete().eq('user_id', user.id)
    }
  }, [user])

  const cartDetails = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.id || p.slug === item.id)
        if (!product) return null
        return { ...item, product, lineTotalInr: product.priceInr * item.quantity }
      })
      .filter(Boolean)
  }, [cart, products])

  const cartCount = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.quantity, 0),
    [cartDetails]
  )

  const cartSubtotalInr = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.lineTotalInr, 0),
    [cartDetails]
  )

  const value = {
    products,
    productsSource,
    cart: cartDetails,
    cartCount,
    cartSubtotalInr,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    currency,
    setCurrency,
    user,
    authLoading,
    isCartOpen,
    setIsCartOpen,
    isAuthOpen,
    setIsAuthOpen,
    isSearchOpen,
    setIsSearchOpen,
    toast,
    showToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
