---
name: Product stock limits
description: Optional product-level purchaser caps.
---

The product catalog has one category. A product may have an optional stock limit that caps distinct users who buy it; administrator-assigned positions do not consume places. Keep sold-out products visible, but block further purchases.

**Why:** this is the remaining inventory rule after the user replaced the stable/activity split with one product category.

**How to apply:** enforce each product's stock cap on the server within the purchase transaction and count distinct non-admin purchasers.
