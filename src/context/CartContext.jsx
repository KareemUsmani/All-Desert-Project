import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'all-desert-cart'

const CartContext = createContext(null)

const sanitizeItems = (value) => {
  if (!Array.isArray(value)) return []

  return value
    .map((item) => {
      const price = Number(item?.price)
      const quantity = Math.max(1, Math.floor(Number(item?.quantity) || 1))
      const stock = Number(item?.stock)

      if (!item?.id || !item?.name || !Number.isFinite(price)) return null

      return {
        id: String(item.id),
        name: String(item.name),
        price,
        image: item.image || '',
        stock: Number.isFinite(stock) ? stock : null,
        quantity,
      }
    })
    .filter(Boolean)
}

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return sanitizeItems(JSON.parse(raw))
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage can be unavailable in private mode; the cart still works in memory.
    }
  }, [items])

  const addItem = useCallback((product, quantity = 1) => {
    const stock = Number(product?.stock)
    const maxQuantity = Number.isFinite(stock) ? stock : Infinity

    if (maxQuantity <= 0) {
      return { ok: false, message: 'This product is out of stock.' }
    }

    const requested = Math.max(1, Math.floor(Number(quantity) || 1))

    setItems((current) => {
      const existing = current.find((item) => item.id === String(product.id))
      const nextQuantity = Math.min(
        maxQuantity,
        (existing?.quantity || 0) + requested
      )

      if (existing) {
        return current.map((item) =>
          item.id === existing.id ? { ...item, quantity: nextQuantity } : item
        )
      }

      return [
        ...current,
        {
          id: String(product.id),
          name: String(product.name),
          price: Number(product.price) || 0,
          image: product.image || '',
          stock: Number.isFinite(stock) ? stock : null,
          quantity: nextQuantity,
        },
      ]
    })

    return { ok: true, message: 'Added to cart.' }
  }, [])

  const updateQuantity = useCallback((id, quantity) => {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== String(id)) return item

        const requested = Math.floor(Number(quantity) || 1)
        const max = item.stock === null ? Infinity : item.stock
        return { ...item, quantity: Math.min(Math.max(1, requested), max) }
      })
    )
  }, [])

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== String(id)))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items]
  )

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items]
  )

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, itemCount, subtotal, addItem, updateQuantity, removeItem, clearCart]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used inside a CartProvider')
  }

  return context
}
