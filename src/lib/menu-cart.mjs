export const menuCartKey = "eistaxi-menu-preview-cart-v1";

export function readMenuCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(menuCartKey) ?? "[]");
    if (Array.isArray(saved)) {
      return saved.filter(item => item?.selection && Number.isInteger(item.quantity) &&
        item.quantity > 0 && item.quantity <= 99).slice(0, 20);
    }
  } catch {
    // The cart is still usable in memory when browser storage is unavailable.
  }
  return [];
}

export function menuCartQuantity(cart) {
  return cart.reduce((total, item) => total + item.quantity, 0);
}
