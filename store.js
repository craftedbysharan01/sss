export const PRODUCTS = [
  {
    id: 'tempo-01',
    name: 'Tempo 01',
    category: 'running',
    categoryLabel: 'Road running',
    price: 8999,
    badge: 'New arrival',
    colorName: 'Night / chalk',
    image: 'assets/running-shoes-bench.jpg',
    imageAlt: 'A runner adjusting a black and pink shoe on a park bench.',
    description: 'A light, cushioned daily runner for the miles that make a routine feel like your own.',
    features: ['Easy road runs', 'Soft daily cushioning', 'India sizes 6–11'],
    number: '01 / 06',
    sizes: [6, 7, 8, 9, 10, 11],
  },
  {
    id: 'flux-02',
    name: 'Flux 02',
    category: 'running',
    categoryLabel: 'Daily trainer',
    price: 10499,
    badge: 'Lightweight',
    colorName: 'Blush / chalk',
    image: 'assets/pink-jogging-sneakers.jpg',
    imageAlt: 'A pair of pale pink running shoes worn on a wooden bench.',
    description: 'A light everyday trainer with a responsive feel for short runs and long walks.',
    features: ['Daily training', 'Lightweight feel', 'India sizes 6–11'],
    number: '02 / 06',
    sizes: [6, 7, 8, 9, 10, 11],
  },
  {
    id: 'trail-01',
    name: 'Trail 01',
    category: 'running',
    categoryLabel: 'Trail running',
    price: 11499,
    badge: 'All terrain',
    colorName: 'Night / stone',
    image: 'assets/campaign-runner.jpg',
    imageAlt: 'A runner wearing black shoes on a brick path.',
    description: 'A steady, supportive ride for mixed routes, changing surfaces, and unplanned detours.',
    features: ['Mixed terrain', 'Supportive platform', 'India sizes 6–11'],
    number: '03 / 06',
    sizes: [6, 7, 8, 9, 10, 11],
  },
  {
    id: 'shift-02',
    name: 'Shift 02',
    category: 'training',
    categoryLabel: 'Training',
    price: 8499,
    badge: 'Stable base',
    colorName: 'Night / signal',
    image: 'assets/running-shoes-bench.jpg',
    imageAlt: 'A runner adjusting a black and pink shoe on a park bench.',
    description: 'A grounded training shoe designed for circuit days, strength work, and moving freely.',
    features: ['Studio and gym', 'Stable base', 'India sizes 6–11'],
    number: '04 / 06',
    sizes: [6, 7, 8, 9, 10, 11],
  },
  {
    id: 'court-01',
    name: 'Court 01',
    category: 'lifestyle',
    categoryLabel: 'Everyday court',
    price: 7499,
    badge: 'Best seller',
    colorName: 'Signal / chalk',
    image: 'assets/before-running-shoes.jpg',
    imageAlt: 'A close-up of red canvas lace-up sneakers.',
    description: 'A clean low-profile court shape for off-days, on-days, and everything between.',
    features: ['Everyday wear', 'Low-profile shape', 'India sizes 6–11'],
    number: '05 / 06',
    sizes: [6, 7, 8, 9, 10, 11],
  },
  {
    id: 'daily-01',
    name: 'Daily 01',
    category: 'lifestyle',
    categoryLabel: 'Everyday movement',
    price: 6999,
    badge: 'Easy wear',
    colorName: 'Blush / chalk',
    image: 'assets/pink-jogging-sneakers.jpg',
    imageAlt: 'A pair of pale pink running shoes worn on a wooden bench.',
    description: 'An easy-wearing sneaker for everyday movement, with comfort that carries through the day.',
    features: ['Everyday wear', 'Cushioned comfort', 'India sizes 6–11'],
    number: '06 / 06',
    sizes: [6, 7, 8, 9, 10, 11],
  },
];

export function filterProducts(products, category) {
  return category === 'all' ? products : products.filter((product) => product.category === category);
}

export function getProductFromHash(hash, products = PRODUCTS) {
  const match = /^#product\/([a-z0-9-]+)$/.exec(hash);
  return match ? products.find((product) => product.id === match[1]) ?? null : null;
}

export function addItem(cart, productId, size) {
  const existing = cart.find((item) => item.productId === productId && item.size === size);
  if (existing) {
    return cart.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item);
  }
  return [...cart, { productId, size, quantity: 1 }];
}

export function changeQuantity(cart, productId, size, amount) {
  return cart
    .map((item) => item.productId === productId && item.size === size
      ? { ...item, quantity: item.quantity + amount }
      : item)
    .filter((item) => item.quantity > 0);
}

export function cartItemCount(cart) {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

export function cartSubtotal(cart, products = PRODUCTS) {
  return cart.reduce((subtotal, item) => {
    const product = products.find(({ id }) => id === item.productId);
    return subtotal + product.price * item.quantity;
  }, 0);
}

export function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}
