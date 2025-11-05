# SwiftSafaai Design Guidelines

## Design Approach
**System-Based with Custom Flair**: Utility-focused application requiring clear information hierarchy and rapid task completion. Drawing inspiration from modern service apps like Uber, DoorDash, and Swiggy while maintaining unique brand identity.

## Brand Identity
**Visual Theme**: Modern utility service with energy and immediacy
- Core aesthetic: Dark mode with high-contrast lime accents suggesting speed and cleanliness
- Mood: Efficient, trustworthy, accessible, energetic
- Design philosophy: Glassmorphism with functional clarity

## Core Design Elements

### Typography
**Font System**: Inter or Manrope (clean, modern sans-serif via Google Fonts)
- Hero/Headers: 700 weight, 2.5rem to 4rem
- Subheadings: 600 weight, 1.5rem to 2rem  
- Body text: 400 weight, 1rem (16px)
- Small labels/captions: 500 weight, 0.875rem
- Status pills/badges: 600 weight, 0.75rem uppercase

### Layout System
**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-6 to p-8
- Section gaps: gap-4 to gap-6
- Card spacing: space-y-4 internally
- Screen padding: px-4 md:px-8

**Container Strategy**:
- Max width: max-w-7xl for main content
- Tab panels: Full width with internal constraints
- Forms: max-w-md for optimal input width
- Tables: Full width with horizontal scroll on mobile

### Visual Treatment

**Glassmorphism Application**:
- Background: Charcoal (#1f2937 to #111827 range)
- Glass cards: Semi-transparent backgrounds (bg-white/5 to bg-white/10)
- Backdrop blur: backdrop-blur-md to backdrop-blur-lg
- Subtle borders: border border-white/10

**Accent Strategy**:
- Primary lime: Use for CTAs, active states, status indicators (#84cc16 to #a3e635 range)
- Applied to: Buttons, toggle states, active pills, progress indicators
- Contrast: Ensure lime pops against dark backgrounds without overwhelming

**Corner Radius**: rounded-2xl (16px) for major cards and containers, rounded-lg for inputs and smaller elements

### Component Library

**Navigation**:
- Tabbed interface (Customer, Worker, Dispatcher, Tests)
- Horizontal tab bar with lime active indicator underline
- Tab badges showing Online/Offline status with colored dot

**Hero Section** (Customer tab):
- Bold headline: "Cleaning at your door in 20 minutes"
- Subtext explaining service immediacy
- No large hero image - focus on immediate booking form
- Clean, minimalist presentation emphasizing speed

**Forms**:
- Single column layout, max-w-md
- Input fields: Glass effect with border-white/20, focus state with lime border
- Dropdowns: Custom styled with lime chevron icons
- Labels: Above inputs, text-sm font-medium
- Grouped logically with space-y-4

**Buttons**:
- Primary CTA: Solid lime background, charcoal text, hover:brightness-110
- Secondary: Border lime, text lime, glass background
- Icon buttons: Square with rounded-lg, lime on hover
- Size: px-6 py-3 for primary actions, px-4 py-2 for secondary

**Status Pills**:
- Lowercase display (new, assigned, enroute, arrived, in_progress, completed)
- Small rounded-full badges with colored backgrounds
- new: gray, assigned: blue, enroute: orange, arrived: yellow, in_progress: lime, completed: green
- Font: 600 weight, text-xs, px-3 py-1

**Data Tables**:
- Glass card container
- Header row with charcoal background
- Alternating subtle row backgrounds (bg-white/5)
- Responsive: Stack on mobile, scroll horizontally on tablet
- Actions column: Right-aligned icon buttons

**Job Cards** (Worker view):
- Glass containers with rounded-2xl
- Task name + price prominent (text-lg font-semibold)
- Locality and address below in muted text
- Action buttons at bottom (Accept/Progress)
- Visual hierarchy: Task → Details → Actions

**Toggle Switches**:
- Worker online/offline: Custom toggle with lime active state
- Large, tactile design (w-14 h-8)
- Clear visual feedback

**Modal/Overlays**:
- OTP input: Centered modal, glassmorphic backdrop
- Large input fields for 4-digit code
- Demo hint: Subtle text showing "Demo OTP: 2025"

**Test Panel**:
- Monospace log area with scrollable content
- Color-coded results: green for pass, red for fail
- Timestamp on each entry
- Action buttons in grid layout

**Badges/Indicators**:
- Header badge: Rounded-full, lime for online, red for offline
- Shows "Online @ {URL}" or "Offline mock mode"
- Small dot indicator + text

### Animations
**Minimal, purposeful motion**:
- Status pill transitions: Smooth color fade (300ms)
- Tab switching: Subtle slide or fade
- Button states: Quick scale on press
- Loading states: Subtle pulse on glass cards
- No distracting scroll effects or complex animations

### Responsive Behavior
- Mobile-first approach
- Tabs: Scrollable horizontal on mobile
- Forms: Full width with max constraints
- Tables: Convert to cards or horizontal scroll
- Maintain glass effect across all breakpoints

## User Experience Flow

**Customer Journey**:
Clean, linear progression through booking → OTP → tracking with clear status communication at each step

**Worker Interface**:  
Dashboard-style with toggle prominence, clear nearby/active job separation, one-tap action buttons

**Dispatcher Control**:
Dense information display with powerful filtering, batch actions emphasized, administrative feel with data tables

**Consistent Elements Across All Views**:
- Header with tab navigation and connection status
- Glass aesthetic throughout
- Lime accents for primary actions
- Clear hierarchy: Actions > Status > Details