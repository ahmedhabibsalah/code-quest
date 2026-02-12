# Cross-Site Compatibility Notes

## Amazon

### What Works

- Product data extraction (title, price)
- Widget injection below product title
- Iframe fallback for CSP restrictions (not needed - script works)
- Email submission and API calls

### Known Issues

- **Initial selector didn't exist** - `#apex_offerDisplay_desktop` doesn't exist on modern Amazon
- **Solution:** Changed to inject after `#productTitle` which always exists
- Widget loads via script injection successfully (no CSP blocking with Tampermonkey)

### Selectors Used

```javascript
name: ["#productTitle", "#title"];
price: [".a-price .a-offscreen", ".a-price-whole", ".priceToPay .a-offscreen"];
insertAfter: ["#productTitle", "#title"]; // Inject right after product title
```

### CSS Issues Fixed

**Problem:** Widget had width: 0, height: 0 on first load
**Root cause:** CSS injection timing issue
**Solution:** Widget CSS is bundled and injects automatically with the script

**Problem:** Ad blockers hiding widget with `display: none !important`
**Solution:** Users need to disable ad blockers or whitelist localhost:3000

---

## eBay

### What Works

- Direct script injection (no CSP blocking)
- Product data extraction
- Visual integration after product title

### Known Issues

- **Initial insertion point was wrong** - `.x-price-section` doesn't exist or is hidden
- **Injected into error container** - Widget ended up inside `<div class="page-notice__main">` error message
- **Solution:** Changed to inject after `.x-item-title__mainTitle` (same element used for name extraction)

### Selectors Used

```javascript
name: [".x-item-title__mainTitle", ".it-ttl"];
price: [".x-price-primary .ux-textspans", "#prcIsum"];
insertAfter: [".x-item-title__mainTitle", ".it-ttl", ".x-buybox"]; // Inject after title
```

### Fallback Strategy

Multiple selectors for each field:

1. Try primary selector (new design)
2. Fallback to legacy selector (old design)
3. Try tertiary option if both fail

---

## General Approach

### @match Patterns Evolution

**Initial patterns didn't match:**

```javascript
// @match        https://www.amazon.*/dp/*  // Too restrictive - https only
// @match        https://www.ebay.*/itm/*   // Missed http and subdomains
```

**Final working patterns:**

```javascript
// Amazon - covers all variations
// @match        *://www.amazon.*/dp/*
// @match        *://www.amazon.*/gp/product/*
// @match        *://www.amazon.*/*dp/*
// @match        *://amazon.*/dp/*
// @match        *://amazon.*/*dp/*
// @match        *://*.amazon.com/*/dp/*
// @match        *://*.amazon.com/gp/product/*

// eBay - covers all variations
// @match        *://www.ebay.*/itm/*
// @match        *://www.ebay.*/*itm/*
// @match        *://*.ebay.com/itm/*
// @match        *://ebay.com/itm/*
```

### Injection Strategy

1. **Detect site** via hostname.includes()
2. **Extract product data** using multiple selector fallbacks
3. **Find insertion point** using `waitForAnyElement()` that tries multiple selectors
4. **Inject widget** via script tag
5. **Fallback to iframe** if script fails (CSP blocked)

### Layout Shift Prevention

```javascript
container.style.cssText = "margin: 20px 0; min-height: 80px;";
```

- Reserve 80px height before widget loads
- Prevents content jump when widget appears

### Subscription State

- Stored in GM_setValue (Tampermonkey storage)
- Keyed by product URL (without query params)
- Prevents widget from showing twice on revisit

---

## Debugging Journey

### Issue 1: Userscript Not Running

**Symptoms:** No console logs, Tampermonkey shows "No scripts running"
**Cause:** @match patterns were too restrictive (https only, missed subdomains)
**Fix:** Added wildcard protocol `*://` and multiple domain variations

### Issue 2: Widget CSS Not Displaying

**Symptoms:** Widget in DOM but width: 0, height: 0
**Cause:** CSS bundled correctly but ad blockers hiding with `display: none !important`
**Fix:** User must disable ad blocker or whitelist localhost:3000

### Issue 3: Wrong Insertion Point

**Symptoms:** Widget injected into error message container on eBay
**Cause:** Selector `.x-price-section` doesn't exist or is in hidden element
**Fix:** Use same selector as product name extraction (`.x-item-title__mainTitle`)

### Issue 4: querySelector Syntax Error

**Symptoms:** `'#' is not a valid selector`
**Cause:** `insertAfter` was string instead of array, accessing `[0]` gave empty string
**Fix:** Changed all `insertAfter` to arrays and use `waitForAnyElement()`

---

## Trade-offs

### 1. Script vs Iframe

**Decision:** Try script first, iframe fallback
**Why:** Script is faster (no extra HTTP request), but iframe bypasses CSP
**Actual result:** Script works fine with Tampermonkey on both sites
**Trade-off:** Extra code complexity for fallback that wasn't needed

### 2. Selector Fallbacks

**Decision:** Multiple selectors per field
**Why:** Sites change HTML frequently (A/B tests, redesigns)
**Result:** Critical for reliability - initial selectors didn't work
**Trade-off:** More code, but necessary

### 3. Injection Point Strategy

**Decision:** Inject after product title instead of price section
**Why:** Title always exists and is visible; price sections vary by layout
**Trade-off:** Widget appears higher on page (actually better UX)

---

## Lessons Learned

1. **Always test @match patterns** - Use `*://` not `https://`
2. **Use same selectors for extraction and injection** - If you can find the title, inject after it
3. **Ad blockers are aggressive** - They hide anything from localhost
4. **eBay has hidden error containers** - Check parent element visibility
5. **Tampermonkey requires explicit @grant** - Must declare GM_setValue, GM_getValue

---

## Production Recommendations

### If Deploying to Real Users

1. **Host widget on proper domain** (not localhost:3000)
2. **Add more e-commerce sites** (Walmart, Target, Best Buy, Newegg)
3. **Better insertion point detection** - Use multiple fallback strategies
4. **Currency parsing** - Handle different formats (USD, EUR, EGP, etc.)
5. **Price history tracking** - Store and compare prices over time
6. **Email actual notifications** - Connect to real email service
7. **A/B test injection points** - Find optimal placement per site
8. **Monitor for site changes** - Set up alerts when selectors break
9. **Add unit tests** - Test selector extraction logic
10. **CSP-friendly alternative** - Provide bookmarklet version for ultra-strict sites

---

## Next Steps

### To Make This Production-Ready

1. Deploy widget to CDN (Cloudflare, Vercel)
2. Set up proper backend with database
3. Add email sending service (SendGrid, AWS SES)
4. Implement price tracking cron jobs
5. Add analytics (how many subscriptions per site)
6. Create Chrome/Firefox extension version
7. Add more sophisticated product URL normalization
8. Handle pagination (multiple products on one page)
9. Add unsubscribe functionality
10. GDPR compliance for email storage
