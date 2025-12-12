# Kantiku - Campus Canteen Ordering System Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern food delivery platforms (Uber Eats, Gojek) combined with campus-friendly UI patterns. Minimalist modern aesthetic with emphasis on clean layouts, clear hierarchy, and intuitive navigation.

## Core Design Elements

### A. Typography
- **Primary Font**: Inter or Poppins (Google Fonts) - modern, clean sans-serif
- **Headings**: 
  - H1: 2.5rem (40px), font-weight: 700
  - H2: 2rem (32px), font-weight: 600
  - H3: 1.5rem (24px), font-weight: 600
- **Body**: 1rem (16px), font-weight: 400
- **Small text**: 0.875rem (14px) for labels, captions
- **Button text**: 1rem, font-weight: 600

### B. Color System (User-Specified)
- **Primary Orange**: #ff8731 (CTAs, active states, highlights)
- **Cream Background**: #f4ebdc (page backgrounds, card backgrounds)
- **Dark Brown**: #512518 (text, headers, navigation)
- **Neutral Grays**: #F5F5F5 (light gray), #666666 (secondary text)
- **Status Colors**: Green (#10B981) for success, Red (#EF4444) for errors, Yellow (#F59E0B) for pending

### C. Layout System
**Spacing Units**: Use Tailwind spacing - primarily 2, 4, 6, 8, 12, 16, 20, 24 units
- Container max-width: 1280px (max-w-7xl)
- Section padding: py-12 to py-20
- Card padding: p-6
- Element gaps: gap-4 to gap-8

### D. Component Library

**Navigation**
- Horizontal navbar with logo left, menu items center, user profile/cart right
- Sticky navigation on scroll
- Mobile: Hamburger menu with slide-out drawer
- Role-based menu items visibility

**Cards**
- Menu item cards: Image top (3:2 ratio), title, price, category badge, add-to-cart button
- Rounded corners (rounded-lg or rounded-xl)
- Subtle shadow (shadow-md), hover lift effect (shadow-lg)
- Grid layout: 3-4 columns desktop, 2 columns tablet, 1 column mobile

**Buttons**
- Primary: Orange background (#ff8731), white text, rounded-lg, px-6 py-3
- Secondary: Outlined with orange border, orange text
- Danger: Red background for delete/cancel actions
- Icon buttons: Square/circular for cart, profile, notifications

**Forms**
- Input fields: Border with dark brown, rounded corners, p-3
- Labels: Dark brown, font-weight 600, mb-2
- File upload areas: Dashed border, drag-and-drop visual cues
- Dropdowns: Custom styled to match brand

**Dashboards**
- Sidebar navigation (left) with role-specific menu items
- Main content area with breadcrumbs and page title
- Data tables with alternating row colors
- Charts using Chart.js for Master Admin analytics

**Status Badges**
- Rounded-full pills with status-specific colors
- Text size: text-sm, padding: px-3 py-1

**Modal/Pop-ups**
- Centered overlay with backdrop blur
- White background, rounded-xl, shadow-2xl
- Close button top-right
- Max-width: 500px for notifications, 800px for forms

### E. Page-Specific Layouts

**Landing Page**
- Hero section: Full-width image of campus canteen with overlay gradient (dark brown to transparent), centered headline and CTA buttons, min-height: 80vh
- Features section: 3-column grid showcasing key benefits with icons
- How it works: Step-by-step visual guide
- CTA section: Register/login buttons with role selection

**Menu Browsing**
- Filter sidebar (categories, price range, seller)
- Search bar prominent at top
- Grid of menu cards with infinite scroll or pagination
- Shopping cart sticky on right side (desktop) or bottom bar (mobile)

**Checkout Flow**
- Multi-step progress indicator (Cart → Delivery → Payment → Confirm)
- Order summary sidebar always visible
- Clear section separation for delivery options and payment methods
- Upload proof areas with preview thumbnails

**Order Tracking**
- Timeline/stepper component showing order progression
- Estimated time for each stage
- Seller and delivery details card
- Order items list with thumbnails

**Seller Dashboard**
- Menu management table with inline edit capability
- Add menu modal with image upload, form fields
- Order queue with priority sorting
- Sales statistics cards

**Admin Dashboards**
- Overview cards: Total users, transactions, revenue
- Data tables with search, filter, sort
- Verification queue for new sellers
- Master Admin: Line/bar charts for analytics

### F. Images
- **Hero Image**: Wide shot of vibrant campus canteen scene with students, food, modern atmosphere
- **Menu Items**: High-quality food photography (square format, 400x400px minimum)
- **Feature Icons**: Simple line icons for landing page features
- **Empty States**: Friendly illustrations for empty cart, no orders

### G. Responsive Breakpoints
- Mobile: < 768px (single column, bottom navigation)
- Tablet: 768px - 1024px (2 columns, adjusted sidebar)
- Desktop: > 1024px (full multi-column layouts)

## Interaction Patterns
- Shopping cart: Slide-in panel from right
- Notifications: Toast notifications top-right corner
- Loading states: Skeleton screens for cards, spinner for buttons
- Form validation: Inline error messages in red
- Success confirmations: Green checkmark animations

## Accessibility
- Sufficient color contrast (WCAG AA compliant)
- Focus states: 2px orange outline
- Keyboard navigation support
- Alt text for all images
- ARIA labels for interactive elements