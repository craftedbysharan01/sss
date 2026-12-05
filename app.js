import {
  PRODUCTS,
  addItem,
  cartItemCount,
  cartSubtotal,
  changeQuantity,
  filterProducts,
  formatPrice,
  getProductFromHash,
} from './store.js';

const grid = document.querySelector('#product-grid');
const resultCount = document.querySelector('#result-count');
const filterButtons = [...document.querySelectorAll('.filter-button')];
const bagDialog = document.querySelector('#bag-dialog');
const bagItems = document.querySelector('#bag-items');
const bagEmpty = document.querySelector('#bag-empty');
const bagSummary = document.querySelector('#bag-summary');
const detailPage = document.querySelector('#product-detail');
const main = document.querySelector('main');
const homeTitle = document.title;
const relatedPhotos = [
  { src: 'assets/campaign-runner.jpg', alt: 'Runner wearing black shoes on a brick running path.' },
  { src: 'assets/running-shoes-bench.jpg', alt: 'Runner adjusting a black and pink shoe on a park bench.' },
  { src: 'assets/pink-jogging-sneakers.jpg', alt: 'Pale pink running shoes worn outdoors.' },
  { src: 'assets/before-running-shoes.jpg', alt: 'Red canvas lace-up sneakers photographed close up.' },
];
let activeCategory = 'all';
let cart = [];

function createImage(source, alt, className, loading = 'lazy') {
  const image = document.createElement('img');
  image.src = source;
  image.alt = alt;
  image.className = className;
  image.loading = loading;
  image.decoding = 'async';
  return image;
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.category = product.category;

  const productLink = document.createElement('a');
  productLink.className = 'product-image-link';
  productLink.href = `#product/${product.id}`;
  productLink.setAttribute('aria-label', `View details for ${product.name}`);
  const visual = document.createElement('figure');
  visual.className = 'product-art';
  const badge = document.createElement('span');
  badge.className = 'product-badge';
  badge.textContent = product.badge;
  const number = document.createElement('span');
  number.className = 'product-number';
  number.textContent = product.number;
  visual.append(badge, createImage(product.image, product.imageAlt, 'product-photo'), number);
  productLink.append(visual);

  const information = document.createElement('div');
  information.className = 'product-information';
  const heading = document.createElement('div');
  const title = document.createElement('h3');
  title.className = 'product-title';
  const titleLink = document.createElement('a');
  titleLink.href = `#product/${product.id}`;
  titleLink.textContent = product.name;
  title.append(titleLink);
  const category = document.createElement('p');
  category.className = 'product-category';
  category.textContent = product.categoryLabel;
  heading.append(title, category);
  const price = document.createElement('p');
  price.className = 'product-price';
  price.textContent = formatPrice(product.price);

  const purchase = document.createElement('div');
  purchase.className = 'product-purchase';
  const label = document.createElement('label');
  label.className = 'visually-hidden';
  label.textContent = `Choose India size for ${product.name}`;
  const size = document.createElement('select');
  size.className = 'size-select';
  size.setAttribute('aria-label', `Choose India size for ${product.name}`);
  const prompt = document.createElement('option');
  prompt.value = '';
  prompt.textContent = 'Select size';
  size.append(prompt, ...product.sizes.map((value) => {
    const option = document.createElement('option');
    option.value = String(value);
    option.textContent = `IN ${value}`;
    return option;
  }));
  label.append(size);
  const addButton = document.createElement('button');
  addButton.className = 'add-button';
  addButton.type = 'button';
  addButton.textContent = 'Add to bag';
  addButton.disabled = true;
  size.addEventListener('change', () => { addButton.disabled = !size.value; });
  addButton.addEventListener('click', () => addToBag(product, size.value));
  purchase.append(label, addButton);
  information.append(heading, price, purchase);
  card.append(productLink, information);
  return card;
}

function renderProducts() {
  const products = filterProducts(PRODUCTS, activeCategory);
  grid.replaceChildren(...products.map(createProductCard));
  resultCount.textContent = `${String(products.length).padStart(2, '0')} ${products.length === 1 ? 'style' : 'styles'}`;
}

function createBagItem(item) {
  const product = PRODUCTS.find(({ id }) => id === item.productId);
  const row = document.createElement('li');
  row.className = 'bag-item';

  const thumbnail = createImage(product.image, '', 'bag-thumb-image');
  const details = document.createElement('div');
  details.className = 'bag-item-details';
  const title = document.createElement('h3');
  title.textContent = product.name;
  const size = document.createElement('p');
  size.textContent = `India size ${item.size} · ${product.colorName}`;
  const actions = document.createElement('div');
  actions.className = 'bag-item-actions';
  const quantity = document.createElement('div');
  quantity.className = 'quantity-control';
  quantity.setAttribute('aria-label', `Quantity for ${product.name}, size ${item.size}`);
  const decrease = document.createElement('button');
  decrease.type = 'button';
  decrease.setAttribute('aria-label', `Decrease ${product.name}, size ${item.size}`);
  decrease.textContent = '−';
  decrease.addEventListener('click', () => {
    cart = changeQuantity(cart, item.productId, item.size, -1);
    renderBag();
  });
  const quantityValue = document.createElement('span');
  quantityValue.textContent = String(item.quantity);
  const increase = document.createElement('button');
  increase.type = 'button';
  increase.setAttribute('aria-label', `Increase ${product.name}, size ${item.size}`);
  increase.textContent = '+';
  increase.addEventListener('click', () => {
    cart = changeQuantity(cart, item.productId, item.size, 1);
    renderBag();
  });
  quantity.append(decrease, quantityValue, increase);
  const remove = document.createElement('button');
  remove.className = 'remove-item';
  remove.type = 'button';
  remove.textContent = 'Remove';
  remove.addEventListener('click', () => {
    cart = changeQuantity(cart, item.productId, item.size, -item.quantity);
    renderBag();
  });
  actions.append(quantity, remove);
  details.append(title, size, actions);

  const linePrice = document.createElement('span');
  linePrice.className = 'bag-item-price';
  linePrice.textContent = formatPrice(product.price * item.quantity);
  row.append(thumbnail, details, linePrice);
  return row;
}

function renderBag() {
  const count = cartItemCount(cart);
  const countLabel = `${count} ${count === 1 ? 'item' : 'items'}`;
  document.querySelector('#bag-count').textContent = String(count);
  document.querySelector('#bag-trigger').setAttribute('aria-label', `Open bag, ${countLabel}`);
  document.querySelector('#bag-heading-count').textContent = `(${countLabel})`;
  bagEmpty.hidden = count > 0;
  bagSummary.hidden = count === 0;
  bagItems.hidden = count === 0;
  bagItems.replaceChildren(...cart.map(createBagItem));
  document.querySelector('#bag-subtotal').textContent = formatPrice(cartSubtotal(cart));
}

function addToBag(product, selectedSize) {
  cart = addItem(cart, product.id, Number(selectedSize));
  renderBag();
  bagDialog.showModal();
}

function createSizePicker(product, onAdd) {
  const field = document.createElement('div');
  field.className = 'detail-size-field';
  const label = document.createElement('label');
  label.htmlFor = 'detail-size';
  label.textContent = 'Select India size';
  const select = document.createElement('select');
  select.id = 'detail-size';
  select.className = 'size-select';
  select.setAttribute('aria-label', `Choose India size for ${product.name}`);
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Choose your size';
  select.append(placeholder, ...product.sizes.map((value) => {
    const option = document.createElement('option');
    option.value = String(value);
    option.textContent = `IN ${value}`;
    return option;
  }));
  const addButton = document.createElement('button');
  addButton.className = 'add-button detail-add-button';
  addButton.type = 'button';
  addButton.textContent = 'Add to bag';
  addButton.disabled = true;
  select.addEventListener('change', () => { addButton.disabled = !select.value; });
  addButton.addEventListener('click', () => onAdd(select.value));
  field.append(label, select, addButton);
  return field;
}

function renderProductDetail(product) {
  detailPage.replaceChildren();
  document.title = `${product.name} — KAIRO / SPORT`;

  const topLine = document.createElement('div');
  topLine.className = 'detail-topline';
  const back = document.createElement('a');
  back.className = 'detail-back';
  back.href = '#shop';
  const backArrow = document.createElement('span');
  backArrow.setAttribute('aria-hidden', 'true');
  backArrow.textContent = '←';
  back.append(backArrow, document.createTextNode(' All footwear'));
  const productNumber = document.createElement('span');
  productNumber.textContent = `KAIRO / ${product.number}`;
  topLine.append(back, productNumber);

  const layout = document.createElement('div');
  layout.className = 'detail-layout';
  const gallery = document.createElement('div');
  gallery.className = 'detail-gallery';
  const mainPhoto = document.createElement('figure');
  mainPhoto.className = 'detail-main-photo';
  const currentImage = createImage(product.image, product.imageAlt, 'detail-photo', 'eager');
  const photoCaption = document.createElement('figcaption');
  photoCaption.textContent = 'Campaign photography · concept product';
  mainPhoto.append(currentImage, photoCaption);
  const galleryThumbs = document.createElement('div');
  galleryThumbs.className = 'detail-thumbnails';
  const galleryImages = [
    { src: product.image, alt: product.imageAlt },
    ...relatedPhotos.filter(({ src }) => src !== product.image).slice(0, 2),
  ];
  galleryImages.forEach((image, index) => {
    const button = document.createElement('button');
    button.className = `detail-thumbnail${index === 0 ? ' is-selected' : ''}`;
    button.type = 'button';
    button.setAttribute('aria-label', `Show product photo ${index + 1}`);
    button.setAttribute('aria-pressed', String(index === 0));
    button.append(createImage(image.src, '', 'detail-thumbnail-image'));
    button.addEventListener('click', () => {
      currentImage.src = image.src;
      currentImage.alt = image.alt;
      galleryThumbs.querySelectorAll('.detail-thumbnail').forEach((thumbnail) => {
        const selected = thumbnail === button;
        thumbnail.classList.toggle('is-selected', selected);
        thumbnail.setAttribute('aria-pressed', String(selected));
      });
    });
    galleryThumbs.append(button);
  });
  gallery.append(mainPhoto, galleryThumbs);

  const information = document.createElement('div');
  information.className = 'detail-information';
  const category = document.createElement('p');
  category.className = 'section-kicker';
  category.textContent = `${product.categoryLabel} · ${product.number}`;
  const title = document.createElement('h1');
  title.id = 'product-detail-title';
  title.tabIndex = -1;
  title.textContent = product.name;
  const price = document.createElement('p');
  price.className = 'detail-price';
  price.textContent = formatPrice(product.price);
  const description = document.createElement('p');
  description.className = 'detail-description';
  description.textContent = product.description;
  const sizePicker = createSizePicker(product, (size) => addToBag(product, size));
  const delivery = document.createElement('p');
  delivery.className = 'detail-delivery';
  delivery.textContent = 'Complimentary delivery over ₹5,000 · 30-day returns';
  const photoNote = document.createElement('p');
  photoNote.className = 'detail-photo-note';
  photoNote.textContent = 'Photos are open-license editorial references and may not show the exact concept model.';

  const details = document.createElement('details');
  details.className = 'detail-accordion';
  const summary = document.createElement('summary');
  summary.textContent = 'Product details';
  const featureList = document.createElement('ul');
  product.features.forEach((feature) => {
    const item = document.createElement('li');
    item.textContent = feature;
    featureList.append(item);
  });
  details.append(summary, description.cloneNode(true), featureList);
  information.append(category, title, price, description, sizePicker, delivery, photoNote, details);
  layout.append(gallery, information);
  detailPage.append(topLine, layout);
}

function renderRoute(shouldScroll = false) {
  if (location.hash.startsWith('#product/')) {
    const product = getProductFromHash(location.hash);
    main.classList.add('is-product-view');
    detailPage.hidden = false;
    if (product) {
      renderProductDetail(product);
      if (shouldScroll) detailPage.querySelector('h1').focus({ preventScroll: true });
    } else {
      document.title = 'Product not found — KAIRO / SPORT';
      detailPage.replaceChildren();
      const message = document.createElement('div');
      message.className = 'product-not-found';
      const heading = document.createElement('h1');
      heading.textContent = 'That pair isn’t here.';
      const link = document.createElement('a');
      link.href = '#shop';
      link.textContent = 'Back to all footwear';
      message.append(heading, link);
      detailPage.append(message);
    }
    if (shouldScroll) detailPage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  main.classList.remove('is-product-view');
  detailPage.hidden = true;
  document.title = homeTitle;
}

function setCategory(category) {
  activeCategory = category;
  filterButtons.forEach((button) => {
    const selected = button.dataset.category === category;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  renderProducts();
}

filterButtons.forEach((button) => button.addEventListener('click', () => setCategory(button.dataset.category)));
document.querySelectorAll('[data-category-link]').forEach((link) => {
  link.addEventListener('click', () => setCategory(link.dataset.categoryLink));
});
document.querySelector('#bag-trigger').addEventListener('click', () => bagDialog.showModal());
document.querySelector('#bag-close').addEventListener('click', () => bagDialog.close());
document.querySelector('#continue-shopping').addEventListener('click', () => {
  bagDialog.close();
  location.hash = '#shop';
});
document.querySelector('#checkout-button').addEventListener('click', () => {
  document.querySelector('#checkout-note').textContent = 'Demo only — no order or payment has been created.';
});
bagDialog.addEventListener('click', (event) => {
  if (event.target === bagDialog) bagDialog.close();
});
window.addEventListener('hashchange', () => renderRoute(true));

renderProducts();
renderBag();
renderRoute();
