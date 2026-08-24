/**
 * Hostinger x BIGMAN MARKETING Landing Page Scripts
 * Features: Copy coupon, Currency switcher (USD/VND), Countdown timer, FAQ accordion, Sticky bar
 */

const COUPON_CODE = 'BIGMANMARKETING10';
const AFFILIATE_URL = 'https://hostinger.com/BIGMANMARKETING10';
const USD_TO_VND_RATE = 25500;

// Pricing Data
const pricingData = {
  kvm1: {
    name: 'KVM 1',
    originalUsd: 19.49,
    saleUsd: 6.49,
    discountPercent: 67,
    extraDiscountPercent: 10,
    // Extra 10% applied: $6.49 * 0.9 = $5.84
    finalUsd: 5.84,
    renewalUsd: 11.99,
  },
  kvm2: {
    name: 'KVM 2',
    originalUsd: 24.49,
    saleUsd: 8.99,
    discountPercent: 63,
    extraDiscountPercent: 10,
    // Extra 10% applied: $8.99 * 0.9 = $8.09
    finalUsd: 8.09,
    renewalUsd: 14.99,
  },
  kvm4: {
    name: 'KVM 4',
    originalUsd: 42.99,
    saleUsd: 12.99,
    discountPercent: 70,
    extraDiscountPercent: 10,
    // Extra 10% applied: $12.99 * 0.9 = $11.69
    finalUsd: 11.69,
    renewalUsd: 28.99,
  },
  kvm8: {
    name: 'KVM 8',
    originalUsd: 73.99,
    saleUsd: 25.99,
    discountPercent: 65,
    extraDiscountPercent: 10,
    // Extra 10% applied: $25.99 * 0.9 = $23.39
    finalUsd: 23.39,
    renewalUsd: 49.99,
  }
};

let currentCurrency = 'USD'; // 'USD' or 'VND'

// Format Currency
function formatPrice(usdAmount, currency) {
  if (currency === 'VND') {
    const vnd = Math.round((usdAmount * USD_TO_VND_RATE) / 1000) * 1000;
    return new Intl.NumberFormat('vi-VN').format(vnd) + ' ₫';
  }
  return '$' + usdAmount.toFixed(2);
}

// Update Pricing Display
function updatePricingDisplay() {
  document.querySelectorAll('[data-plan]').forEach(card => {
    const planKey = card.getAttribute('data-plan');
    const plan = pricingData[planKey];
    if (!plan) return;

    const originalEl = card.querySelector('.price-original');
    const finalEl = card.querySelector('.price-final');
    const noteEl = card.querySelector('.price-note');

    if (originalEl) originalEl.textContent = formatPrice(plan.originalUsd, currentCurrency);
    if (finalEl) finalEl.textContent = formatPrice(plan.finalUsd, currentCurrency);
    if (noteEl) {
      if (currentCurrency === 'VND') {
        noteEl.textContent = `/tháng (Giá gốc: ${formatPrice(plan.saleUsd, currentCurrency)})`;
      } else {
        noteEl.textContent = `/tháng (Giá gốc: ${formatPrice(plan.saleUsd, 'USD')})`;
      }
    }
  });
}

// Currency Switcher Toggle
function initCurrencySwitcher() {
  const btnUsd = document.getElementById('btn-currency-usd');
  const btnVnd = document.getElementById('btn-currency-vnd');

  if (btnUsd && btnVnd) {
    btnUsd.addEventListener('click', () => {
      currentCurrency = 'USD';
      btnUsd.classList.add('bg-purple-600', 'text-white');
      btnUsd.classList.remove('text-gray-400');
      btnVnd.classList.remove('bg-purple-600', 'text-white');
      btnVnd.classList.add('text-gray-400');
      updatePricingDisplay();
    });

    btnVnd.addEventListener('click', () => {
      currentCurrency = 'VND';
      btnVnd.classList.add('bg-purple-600', 'text-white');
      btnVnd.classList.remove('text-gray-400');
      btnUsd.classList.remove('bg-purple-600', 'text-white');
      btnUsd.classList.add('text-gray-400');
      updatePricingDisplay();
    });
  }
}

// Copy Coupon Code with Toast
function copyCoupon(event) {
  if (event) event.preventDefault();

  navigator.clipboard.writeText(COUPON_CODE).then(() => {
    showToast(`Đã sao chép mã [ ${COUPON_CODE} ]! Đang mở Hostinger...`);
    // Visual feedback on copy buttons
    document.querySelectorAll('.btn-copy-code').forEach(btn => {
      const originalHtml = btn.innerHTML;
      btn.innerHTML = `<i data-lucide="check" class="w-4 h-4 inline-block text-green-400 mr-1"></i> Đã Sao Chép!`;
      if (window.lucide) lucide.createIcons();
      setTimeout(() => {
        btn.innerHTML = originalHtml;
        if (window.lucide) lucide.createIcons();
      }, 3000);
    });
  }).catch(() => {
    // Fallback for older browsers
    const tempInput = document.createElement('input');
    tempInput.value = COUPON_CODE;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast(`Đã sao chép mã [ ${COUPON_CODE} ]!`);
  });
}

// Open Affiliate Link with Code Copied
function claimOffer(event) {
  if (event) event.preventDefault();
  copyCoupon();
  setTimeout(() => {
    window.open(AFFILIATE_URL, '_blank', 'noopener,noreferrer');
  }, 400);
}

// Show Toast Notification
let toastTimeout;
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.remove('hide');
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('hide');
  }, 4000);
}

// Countdown Timer (Flash Sale 24h reset / persistent countdown)
function initCountdown() {
  const daysEl = document.getElementById('timer-days');
  const hoursEl = document.getElementById('timer-hours');
  const minsEl = document.getElementById('timer-mins');
  const secsEl = document.getElementById('timer-secs');

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  // Set target date (e.g. 2 days 14 hours ahead from current session or fixed end date)
  let targetTime = localStorage.getItem('hostinger_sale_end');
  if (!targetTime || parseInt(targetTime) < Date.now()) {
    targetTime = Date.now() + (2 * 24 * 60 * 60 * 1000) + (14 * 60 * 60 * 1000) + (35 * 60 * 1000);
    localStorage.setItem('hostinger_sale_end', targetTime);
  } else {
    targetTime = parseInt(targetTime);
  }

  function updateTimer() {
    const now = Date.now();
    let diff = targetTime - now;

    if (diff <= 0) {
      // Reset 3 days
      targetTime = Date.now() + (3 * 24 * 60 * 60 * 1000);
      localStorage.setItem('hostinger_sale_end', targetTime);
      diff = targetTime - now;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(mins).padStart(2, '0');
    secsEl.textContent = String(secs).padStart(2, '0');
  }

  updateTimer();
  setInterval(updateTimer, 1000);
}

// FAQ Accordion
function initFaqAccordion() {
  document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', () => {
      const faqItem = button.parentElement;
      const answer = faqItem.querySelector('.faq-answer');
      const icon = button.querySelector('.faq-icon');
      const isOpen = !answer.classList.contains('hidden');

      // Close all other FAQs
      document.querySelectorAll('.faq-answer').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('.faq-icon').forEach(el => el.classList.remove('rotate-180'));

      if (!isOpen) {
        answer.classList.remove('hidden');
        if (icon) icon.classList.add('rotate-180');
      }
    });
  });
}

// Sticky Bar on Scroll
function initStickyBar() {
  const stickyBar = document.getElementById('sticky-cta-bar');
  if (!stickyBar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 450) {
      stickyBar.classList.remove('translate-y-full');
      stickyBar.classList.add('translate-y-0');
    } else {
      stickyBar.classList.add('translate-y-full');
      stickyBar.classList.remove('translate-y-0');
    }
  });
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    lucide.createIcons();
  }
  initCurrencySwitcher();
  initCountdown();
  initFaqAccordion();
  initStickyBar();
  updatePricingDisplay();
});
