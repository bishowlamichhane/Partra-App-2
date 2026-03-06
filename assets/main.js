document.addEventListener("DOMContentLoaded", function () {

  const headerContainers = document.querySelectorAll(".header-nav-blocks");
  const crossIcons = document.querySelectorAll(".menu-close-icon");
  const mainMenus = document.querySelectorAll(".custom-details-disclosure");
  const bodyClass = document.querySelector(".btn-hover-effect-default");

  crossIcons.forEach((icon) => {
    icon.addEventListener("click", (e) => {
      const button_test = e.target.closest(".menu-close-icon");
      if (!button_test) return;


      headerContainers.forEach((container) => {
        container.classList.remove("megamenu-block");
      });

      mainMenus.forEach((menu) => {
        menu.classList.remove("open");
        menu.removeAttribute("open");
      });

      if (bodyClass) {
        bodyClass.classList.remove("megamenu-open");
      }
    });
  });

  document.addEventListener("click", function (e) {
    const showMoreButton = e.target.closest(".show-more-li");

    if (showMoreButton) {
      const showmorebutton_svgs = showMoreButton.querySelector(".chev-icons");

      const showMoreItems = document.querySelector(".show-more-li-items");
      const isHidden = showMoreItems.classList.contains("hidden");

      // Clear existing content
      showMoreButton.innerHTML = "";

      if (isHidden) {
        showMoreItems.classList.remove("hidden");
        showMoreButton.innerHTML = `
      Show Less
       <span class='chev-icons'>
        <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-chevron-up"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M6 15l6 -6l6 6" /></svg>
        </span>
      `;
      } else {
        showMoreItems.classList.add("hidden");
        showMoreButton.innerHTML = `
      Show More
       <span class='chev-icons'>
        <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-chevron-down"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M6 9l6 6l6 -6" /></svg>
        </span>
      `;
      }
    }
  });

  
  new Swiper(".product-type-swiper", {
    slidesPerView: 4,
    spaceBetween: 8,
    loop: false,
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
    breakpoints: {
      350: {
        slidesPerView: 4,
      },
      768: {
        slidesPerView: 8,
      },
      1024: {
        slidesPerView: 6,
      },
      1399: {
        slidesPerView: 10,
        spaceBetween: 22,
      },
    },
  });

  document.querySelectorAll(".quantity-of-product").forEach(input => {
    input.addEventListener("input", () => {
      const wrapper = input.closest(".product-quantity-with-buy");
      if (!wrapper) return;
      const hiddenInput = wrapper.querySelector(".hidden-quantity-input");
      let val = parseInt(input.value);
      if (isNaN(val) || val < 1) val = 1;
      input.value = val;
      if (hiddenInput) hiddenInput.value = val;
    });
  });

  // Sync quantity just before form submit
    document.querySelectorAll(".product-form").forEach(form => {
      form.addEventListener("submit", (event) => {
        const wrapper = form.closest(".product-quantity-with-buy");
        if (!wrapper) return;
        const visibleInput = wrapper.querySelector(".quantity-of-product");
        const hiddenInput = wrapper.querySelector(".hidden-quantity-input");
        if (visibleInput && hiddenInput) {
          hiddenInput.value = visibleInput.value;
        }
      });
    });

    //  input control 
    document.querySelectorAll('[data-quantity-input]').forEach((input) => {
      const max = parseInt(input.dataset.available);
      const min = parseInt(input.getAttribute('min')) || 1;

      // Find wrapper reliably to locate decrementBtn
      const wrapper = input.closest('.product-quantity-with-buy');
      const decrementBtn = wrapper ? wrapper.querySelector('[data-quantity-decrement]') : null;

      // Enforce limits immediately after every keypress
      input.addEventListener('input', () => {
        let value = parseInt(input.value);

        if (isNaN(value) || value < min) {
          input.value = min;
        } else if (value > max) {
          input.value = max;
        }

        if (max > 1 && decrementBtn) {
          decrementBtn.classList.remove('disabled-minus');
          decrementBtn.removeAttribute('tabindex');
          decrementBtn.removeAttribute('aria-disabled');
        }
      });

      // Prevent typing e, E, +, - if needed
      input.addEventListener('keydown', (e) => {
        if (['e', 'E', '+', '-'].includes(e.key)) {
          e.preventDefault();
        }
      });

      if (max > 1 && decrementBtn) {
        decrementBtn.classList.remove('disabled-minus');
        decrementBtn.removeAttribute('tabindex');
        decrementBtn.removeAttribute('aria-disabled');
      }
    });


  const baseUrl = "https://www.fixra.com/search?type=product%2Ccollection%2Carticle&q=";

  const searchInput = document.querySelectorAll('.search__input');
    searchInput.forEach((search)=>{ 
      search.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          const query = encodeURIComponent(search.value.trim());
          console.log('query checking',query)
          if (query.length > 0) {
            const searchUrl = baseUrl + query;
            console.log('reirecting',searchUrl)
            window.location.href = searchUrl;
          }
        }
      });
    })
 
});


// recommended products 

// Helper function to fetch product with metafields
// async function getProductWithMetafields(handle) {
//   try {
//     const response = await fetch(`/products/${handle}.js`);
//     return await response.json();

//   } catch (error) {
//     console.error('Error fetching product metafields:', error);
//     return null;
//   }
// }
async function getProductWithMetafields(handle) {
  try {
    // Use the custom template instead of .js endpoint
    const response = await fetch(`/products/${handle}?view=metafields`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();

  } catch (error) {
    console.error('Error fetching product metafields:', error);
    return null;
  }
}


// product card
function createProductHtml(product, showdiscountOff = false, cartQty = 0, preorder = false) {
  const currentVariant = product.variants ? product.variants[0] : null;
  const imageRatio = product.featured_media?.preview_image?.aspect_ratio 
    ? (1 / product.featured_media.preview_image.aspect_ratio * 100) + '%' 
    : '100%';
  
  const productImage = product.featured_image || (product.images && product.images.length ? product.images[0] : '');
  const imageBorderClass = window.settings?.image_border ? 'product-border-enabled' : '';
  const inventoryQty = currentVariant?.inventory_quantity ?? 999;
  const availableQty = inventoryQty;

  
// Brand logo or vendor - Fixed to check the actual structure
// Brand logo or vendor - Now it will work!
const brandLogo = product?.metafields?.brand_logo;

const brandSection = brandLogo
  ? `<img src="${brandLogo}" alt="${product.vendor || ''}" height="" width="">` 
  : product.vendor 
    ? `<p class="product-detail-item vendor">${product.vendor}</p>` 
    : '';

  // Price formatting
  const price = currentVariant ? (currentVariant.price / 100).toFixed(2) : '0.00';
  const compareAtPrice = currentVariant?.compare_at_price ? (currentVariant.compare_at_price / 100).toFixed(2) : null;
  
  // Calculate discount percentage if needed
  const discountPercent = compareAtPrice && showdiscountOff 
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100) 
    : 0;

  // Price HTML structure matching your template
  const priceHtml = `
    <div class="product-price ${compareAtPrice ? 'on-sale' : ''}">
      ${preorder ? '<span class="hidden">Preorder</span>' : ''}
      <span class="product-unit-price hidden" data-unit-price=""></span>
      
      ${compareAtPrice ? `
        <span class="price-item compare-price">
          <s>£${compareAtPrice}</s>
        </span>
      ` : ''}
      
      <span class="price-item actual-price">
        £${price}
      </span>
      
      ${discountPercent > 0 ? `
        <span class="discount-badge">
          -${discountPercent}%
        </span>
      ` : ''}
    </div>
  `;

  return `
    <div class="cart-recommandation-product-item">
      <div class="trending-content product-card">
        <a class="trending-product-img ${imageBorderClass}" href="${product.url}">
          <div class="media" style="--imageRatio:${imageRatio}">
            ${productImage 
              ? `<img class="lazyload" 
                   src="${productImage}" 
                   alt="${product.title}" 
                   loading="lazy" 
                   width="${product.featured_media?.preview_image?.width || ''}" 
                   height="${product.featured_media?.preview_image?.height || ''}" />` 
              : `<svg class="placeholder-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 525.5 525.5">
                   <path d="M324.5 212.7H203c-1.6 0-2.8 1.3-2.8 2.8V308c0 1.6 1.3 2.8 2.8 2.8h121.6c1.6 0 2.8-1.3 2.8-2.8v-92.5c0-1.6-1.3-2.8-2.9-2.8zm1.1 95.3c0 .6-.5 1.1-1.1 1.1H203c-.6 0-1.1-.5-1.1-1.1v-92.5c0-.6.5-1.1 1.1-1.1h121.6c.6 0 1.1.5 1.1 1.1V308z"/>
                 </svg>`
            }
          </div>
        </a>
        
        <div class="trending-product-detail">
          ${brandSection}
          
          <a href="${product.url}" class="product-title">${product.title}</a>

          ${priceHtml}
        </div>

        <form method="post" action="/cart/add" class="add-to-cart-form ajax-add-to-cart">

        <div class="product-quantity-inner product-quantity" data-quantity-wrapper>
              <button
                type="button"
                class="quantity-button no-js-hidden"
                data-quantity-decrement
                title="Decrease quantity"
              >
                <span class="hidden">Decrease quantity</span>
                <svg x="0px" y="0px" width="10px" height="10px" viewBox="0 0 14 14">
                  <rect x="6" transform="matrix(6.123234e-17 -1 1 6.123234e-17 0 14)" width="2.1" height="14"></rect>
                </svg>
              </button>

              <input
                type="number"
                name="quantity"  
                class="quantity-input product-quantity quantity-of-product"
                data-cart-qty="${cartQty}"
                data-available="${availableQty}"
                data-min="1"
                min="1"
                max="${inventoryQty}"
                step="1"
                value="1"
                data-quantity-input
                placeholder="1"
              >

              <button
                type="button"
                class="quantity-button no-js-hidden"
                data-quantity-increment
                title="Increase quantity"
              >
                <span class="hidden">Increase quantity</span>
                <svg x="0px" y="0px" width="10px" height="10px" viewBox="0 0 14 14">
                  <polygon points="14,6 8,6 8,0 6,0 6,6 0,6 0,8 6,8 6,14 8,14 8,8 14,8 "></polygon>
                </svg>
              </button>
            </div>

          <input type="hidden" name="id" value="${currentVariant ? currentVariant.id : ''}">
          <button 
            type="submit" 
            class="btn button add-to-cart-button"
            ${(!product.available || (product.inventory_quantity && product.inventory_quantity <= cartQty)) ? 'disabled aria-disabled="true"' : ''}
          >
            ${!product.available 
              ? '<span>Out of Stock</span>' 
              : preorder 
                ? '<span>Preorder</span>' 
                : '<span>Add</span>'
            }
          </button>
        </form>
      </div>
    </div>
  `;
}
// end product card

async function renderRecommendedForLastViewedProduct() {
  console.log("called")
  const container = document.querySelector('.recommended-products');

  if (!container) {
    console.warn('Recommended products container not found in DOM');
    return;
  }
  if (!container) return;

  const slideHost = document.querySelector('.recommended-swiper .swiper-wrapper') || container;
  slideHost.innerHTML = '<p>Loading...</p>';

  try {
    // 1) Get latest cart item
    const cart = await fetch('/cart.js').then(r => r.ok ? r.json() : null);
    const latestItem = cart?.items?.[0];
    if (!latestItem?.product_id) {
      slideHost.innerHTML = '<p>No recent cart item.</p>';
      return;
    }

    // 2) Fetch Shopify recommendations for that product
    const recUrl = `/recommendations/products.json?product_id=${latestItem.product_id}&limit=4`;
    const rec = await fetch(recUrl).then(r => r.ok ? r.json() : { products: [] });
    const recs = Array.isArray(rec.products) ? rec.products : [];

    if (!recs.length) {
      slideHost.innerHTML = '<p>No recommendations available.</p>';
      return;
    }

    // 3) Fetch full product data with metafields for each product
    const productsWithMetafields = await Promise.all(
      recs.map(async (p) => {
        const fullProduct = await getProductWithMetafields(p.handle);
        return fullProduct || p; // Fallback to original if fetch fails
      })
    );
   

    // 4) Render using your card builder
    slideHost.innerHTML = productsWithMetafields.map(p => createProductHtml(p)).join('');
      const cart_drawer_body= document.querySelector(".cart-drawer-content");
      if(cart_drawer_body){
      cart_drawer_body.classList.remove("add-overlay")
      }

  } catch (e) {
    console.error('renderRecommendedForLastAddedToCart error', e);
    slideHost.innerHTML = '<p>Failed to load recommendations.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderRecommendedForLastViewedProduct();
});

// Also call immediately in case DOM is already loaded
renderRecommendedForLastViewedProduct();



const OUTER_WRAPPER_SELECTOR = '.cart-recommandation-product-item';

document.addEventListener('click', function (e) {
  const incBtn = e.target.closest('[data-quantity-increment]');
  const decBtn = e.target.closest('[data-quantity-decrement]');
  if (!incBtn && !decBtn) return;

  const outer = e.target.closest(OUTER_WRAPPER_SELECTOR);
  if (!outer) return;

  const input = outer.querySelector('[data-quantity-input]');
  if (!input) return;

  const min = parseInt(input.getAttribute('min')) || 1;
  const max =
    parseInt(input.getAttribute('max')) ||
    parseInt(input.dataset.available) ||
    999;

  let value = parseInt(input.value) || min;

  if (incBtn && value < max) value++;
  if (decBtn && value > min) value--;

  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
});


document.addEventListener('input', function (e) {
  const input = e.target.closest('[data-quantity-input]');
  if (!input) return;

  const outer = input.closest(OUTER_WRAPPER_SELECTOR);
  if (!outer) return;

  const min = parseInt(input.getAttribute('min')) || 1;
  const max =
    parseInt(input.getAttribute('max')) ||
    parseInt(input.dataset.available) ||
    999;

  let value = parseInt(input.value);
  if (isNaN(value) || value < min) value = min;
  if (value > max) value = max;

  input.value = value;
});


document.addEventListener('keydown', function (e) {
  const input = e.target.closest('[data-quantity-input]');
  if (!input) return;

  if (['e', 'E', '+', '-', '.'].includes(e.key)) {
    e.preventDefault();
  }
});






// end recommended products



