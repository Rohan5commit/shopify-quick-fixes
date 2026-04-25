/**
 * Shopify Cart Drawer Fix
 *
 * Fixes cart drawer not updating after add-to-cart events.
 * Compatible with Shopify OS 2.0 themes (Dawn, etc.)
 */

(function () {
  'use strict';

  /**
   * Re-render cart drawer after item is added.
   */
  function refreshCartDrawer() {
    fetch('/cart.js')
      .then(function (response) { return response.json(); })
      .then(function (cart) {
        updateCartCount(cart.item_count);
        updateCartDrawerContents();
      })
      .catch(function (err) {
        console.error('Cart refresh failed:', err);
      });
  }

  /**
   * Update cart count badge in header.
   */
  function updateCartCount(count) {
    var badges = document.querySelectorAll(
      '.cart-count-bubble, .cart-count, [data-cart-count]'
    );

    badges.forEach(function (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? '' : 'none';
    });
  }

  /**
   * Fetch and replace cart drawer HTML.
   */
  function updateCartDrawerContents() {
    fetch('/?sections=cart-drawer')
      .then(function (response) { return response.json(); })
      .then(function (data) {
        var html = data['cart-drawer'];
        if (!html) return;

        var parser = new DOMParser();
        var doc = parser.parseFromString(html, 'text/html');
        var newDrawer = doc.querySelector('cart-drawer, .cart-drawer, #cart-drawer');

        if (newDrawer) {
          var currentDrawer = document.querySelector(
            'cart-drawer, .cart-drawer, #cart-drawer'
          );
          if (currentDrawer) {
            currentDrawer.innerHTML = newDrawer.innerHTML;
          }
        }
      });
  }

  /**
   * Intercept add-to-cart form submissions.
   */
  function interceptAddToCart() {
    document.addEventListener('submit', function (e) {
      var form = e.target;
      if (form.action && form.action.indexOf('/cart/add') > -1) {
        e.preventDefault();

        var formData = new FormData(form);

        fetch('/cart/add.js', {
          method: 'POST',
          body: formData,
        })
          .then(function (response) { return response.json(); })
          .then(function () {
            refreshCartDrawer();
            openCartDrawer();
          })
          .catch(function (err) {
            console.error('Add to cart failed:', err);
            form.submit();
          });
      }
    });
  }

  /**
   * Open cart drawer after adding item.
   */
  function openCartDrawer() {
    var drawer = document.querySelector('cart-drawer, .cart-drawer, #cart-drawer');
    if (drawer) {
      if (typeof drawer.open === 'function') {
        drawer.open();
      } else {
        drawer.classList.add('is-open', 'active');
        document.body.classList.add('overflow-hidden');
      }
    }
  }

  // Init
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', interceptAddToCart);
  } else {
    interceptAddToCart();
  }
})();
