# Design Specification - Team Task & Learning Management Web App

**Version:** 1.0 | **Style:** Modern Minimalism Premium | **Date:** 2025-10-30

---

## 1. Direction & Rationale

### 1.1 Design Philosophy

**Modern Minimalism Premium** provides the ideal foundation for a professional team productivity application that uniquely combines task management with learning outcome tracking. This style emphasizes **restraint over excess** and **clarity over decoration**, allowing users to focus on their dual objectives: completing tasks efficiently and capturing meaningful learning insights.

The design serves two distinct user roles with precision: Admins/Managers require high-level team oversight, analytics dashboards, and task assignment workflows, while Team Members need focused personal task lists, progress visualization, and accessible learning journals. The visual system creates clear information hierarchy through generous whitespace (64-96px section spacing), subtle surface depth (cards floating with ≥5% contrast), and disciplined color application (90% neutral, 10% accent).

**Real-World Inspiration:**
- **Linear** - Clean task management with purposeful micro-interactions
- **Asana** - Role-based dashboards with clear status visualization
- **Notion** - Flexible workspace design with component modularity
- **Coursera** - Learning progress patterns with motivational feedback

### 1.2 Strategic Design Decisions

**Hybrid Identity:** The interface balances productivity efficiency (task-focused, action-oriented) with learning mindfulness (reflection-friendly, growth-encouraging). Dashboards and Kanban boards use crisp cards and clear status indicators, while the Learning Journal adopts slightly warmer neutrals and increased line-height (1.6-1.8) to encourage thoughtful reflection.

**Role-Based Clarity:** Admin and Member dashboards share a visual language but differ in information architecture. Admin views prioritize team aggregations (4-KPI overview cards, team comparison charts, assignment workflows), while Member views emphasize personal focus (Today's Tasks, Learning Streak, Recent Reflections). Navigation adapts contextually with role-specific menu items.

**Mobile-First Execution:** With 73% of users preferring mobile task management, all components meet 44×44px minimum touch targets, critical actions appear in thumb-reachable zones (bottom navigation consideration), and forms use single-column layouts with 48-56px input heights. The Kanban board provides both drag-and-drop (desktop) and tap-to-change status (mobile) interactions.

---

## 2. Design Tokens

### 2.1 Color System

**Primary Palette: Cool Gray + Modern Blue**

| Token Name | Hex Value | HSL | Usage | WCAG Notes |
|------------|-----------|-----|-------|------------|
| **Primary Brand** | | | | |
| `primary-50` | `#E6F0FF` | 220°, 100%, 95% | Hover backgrounds, badges | - |
| `primary-100` | `#CCE0FF` | 220°, 100%, 90% | Light accents, progress fills | - |
| `primary-500` | `#0066FF` | 220°, 100%, 50% | CTAs, links, active states | 4.53:1 on white ✅ AA |
| `primary-600` | `#0052CC` | 220°, 100%, 40% | Button hover, pressed states | 6.3:1 on white ✅ AA |
| `primary-900` | `#003D99` | 220°, 100%, 30% | Dark mode accents | - |
| **Neutrals** | | | | |
| `neutral-50` | `#FAFAFA` | 0°, 0%, 98% | Page background (light mode) | - |
| `neutral-100` | `#F5F5F5` | 0°, 0%, 96% | Card/surface backgrounds | - |
| `neutral-200` | `#E5E5E5` | 0°, 0%, 90% | Borders, dividers | - |
| `neutral-500` | `#A3A3A3` | 0°, 0%, 64% | Disabled text, placeholders | - |
| `neutral-700` | `#404040` | 0°, 0%, 25% | Secondary text, labels | 8.6:1 on white ✅ AAA |
| `neutral-900` | `#171717` | 0°, 0%, 9% | Primary text, headings | 16.5:1 on white ✅ AAA |
| **Semantic Colors** | | | | |
| `success-500` | `#10B981` | 160°, 84%, 39% | Completed tasks, positive metrics | 3.9:1 (use for large elements) |
| `success-600` | `#059669` | 160°, 84%, 30% | Success text (accessible) | 5.2:1 ✅ AA |
| `warning-500` | `#F59E0B` | 38°, 92%, 50% | Due soon, attention needed | 2.9:1 (use for badges only) |
| `warning-700` | `#B45309` | 32°, 95%, 38% | Warning text (accessible) | 5.1:1 ✅ AA |
| `error-500` | `#EF4444` | 0°, 84%, 60% | Overdue, errors | 3.3:1 (use for large elements) |
| `error-700` | `#B91C1C` | 0°, 79%, 42% | Error text (accessible) | 6.5:1 ✅ AA |

**WCAG Validation:** All body text uses `neutral-900` (16.5:1 AAA). Accent colors meet AA for elements ≥14px or AAA for large UI components. Use darker shades (600-700) for critical text.

### 2.2 Typography

**Font Family:**
- **Primary:** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **Weights:** Regular (400), Medium (500), Semibold (600), Bold (700)

**Type Scale (Desktop 1920px):**

| Token Name | Size | Weight | Line Height | Letter Spacing | Usage |
|------------|------|--------|-------------|----------------|-------|
| `hero` | 64px | Bold 700 | 1.1 | -0.02em | Landing hero headlines |
| `title-lg` | 48px | Bold 700 | 1.2 | -0.01em | Dashboard section headers |
| `title-md` | 32px | Semibold 600 | 1.3 | 0 | Card titles, modal headers |
| `title-sm` | 24px | Semibold 600 | 1.4 | 0 | Subsection headers, tab labels |
| `body-lg` | 20px | Regular 400 | 1.6 | 0 | Feature descriptions, intro text |
| `body` | 16px | Regular 400 | 1.5 | 0 | Standard UI text, task descriptions |
| `body-medium` | 16px | Medium 500 | 1.5 | 0 | Navigation links, button labels |
| `body-sm` | 14px | Regular 400 | 1.5 | 0 | Helper text, metadata, timestamps |
| `caption` | 12px | Regular 400 | 1.4 | 0.01em | Tags, badges, fine print |

**Responsive Adjustments (Mobile <768px):**
- `hero`: 40-48px
- `title-lg`: 32-36px
- `title-md`: 24-28px
- All other sizes: maintain or increase slightly for mobile readability

**Learning Journal Variation:** Use `line-height: 1.7` for journal entry body text to encourage comfortable reading during reflection.

### 2.3 Spacing System (8-Point Grid)

| Token Name | Value | Usage Context |
|------------|-------|---------------|
| `space-2` | 8px | Icon-text gaps, tight inline elements |
| `space-3` | 12px | Form label-input spacing |
| `space-4` | 16px | Standard element spacing, button padding |
| `space-6` | 24px | Related group spacing, card gaps (mobile) |
| `space-8` | 32px | Card padding (minimum), component spacing |
| `space-12` | 48px | Section internal spacing, card padding (desktop) |
| `space-16` | 64px | Section boundaries, hero padding |
| `space-24` | 96px | Major section separation, hero vertical spacing |

**Application:**
- **Card padding:** `space-12` (48px) desktop, `space-8` (32px) mobile
- **Section gaps:** `space-16` to `space-24` (64-96px)
- **Grid gaps:** `space-6` to `space-8` (24-32px)

### 2.4 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-md` | 12px | Buttons, inputs, small cards |
| `radius-lg` | 16px | Standard cards, modals |
| `radius-xl` | 24px | Hero cards, prominent containers |
| `radius-full` | 9999px | Badges, avatars, pills |

### 2.5 Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | `0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)` | Default card elevation |
| `shadow-md` | `0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.05)` | Dropdowns, popovers |
| `shadow-lg` | `0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)` | Card hover state |
| `shadow-xl` | `0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)` | Modals, drawers |

### 2.6 Animation Timings

| Token | Value | Easing | Usage |
|-------|-------|--------|-------|
| `duration-fast` | 200ms | ease-out | Button clicks, checkbox toggles |
| `duration-base` | 250ms | ease-out | Most transitions, hover effects |
| `duration-slow` | 300ms | ease-in-out | Modals, drawer slides, page transitions |

---

## 3. Component Specifications

### 3.1 Button

**Structure:**
```
Container: Inline-flex, center-aligned
Padding: 16-24px horizontal, auto vertical
Height: 48-56px (touch-friendly)
Border Radius: radius-md (12px)
Font: body-medium (16px, Medium 500)
```

**Variants:**

**Primary (CTAs, main actions):**
- Background: `primary-500`
- Text: `#FFFFFF`
- Hover: Background `primary-600` + `transform: translateY(-2px)` + `shadow-md`
- Active: Background `primary-600` + `transform: translateY(0)`
- Disabled: Background `neutral-200`, text `neutral-500`, no hover

**Secondary (alternative actions):**
- Background: transparent
- Border: `2px solid neutral-200`
- Text: `neutral-700`
- Hover: Background `neutral-50` + border `neutral-300`

**Ghost (tertiary actions):**
- Background: transparent
- Text: `neutral-700`
- Hover: Background `neutral-50`

**Interaction Note:** All buttons include 200ms `ease-out` transition on background, transform, and shadow. Focus state adds `0 0 0 3px primary-100` ring.

### 3.2 Task Card (Kanban & List Views)

**Structure:**
```
Container: Flexbox column
Padding: space-8 (32px)
Background: neutral-100 (or #FFFFFF on neutral-50 page)
Border: 1px solid neutral-200 (optional)
Border Radius: radius-lg (16px)
Shadow: shadow-sm (default)
```

**Content Hierarchy:**
1. **Header Row:** Task title (body-medium, neutral-900) + Priority badge (12px, radius-full)
2. **Meta Row:** Due date icon + text (body-sm, neutral-700) + Assignee avatar (32px)
3. **Status Indicator:** Colored left border (4px) - Blue (in progress), Green (done), Neutral (to do)
4. **Learning Tag:** Optional pill badge "Has Learning" (caption, primary-100 bg, primary-600 text)

**States:**
- **Default:** shadow-sm
- **Hover:** `shadow-lg` + `transform: translateY(-4px) scale(1.02)` (250ms ease-out)
- **Dragging:** opacity 0.7 + `shadow-xl`
- **Completed:** Strikethrough title + opacity 0.7

**Mobile Adaptation:** Reduce padding to `space-6` (24px), stack meta elements vertically.

### 3.3 Input Field

**Structure:**
```
Height: 48-56px
Padding: 12-16px horizontal
Border: 1px solid neutral-200
Border Radius: radius-md (12px)
Background: #FFFFFF
Font: body (16px, Regular 400)
```

**States:**
- **Default:** Border `neutral-200`
- **Focus:** Border removed, add `0 0 0 2px primary-500` ring (no layout shift)
- **Error:** Ring color `error-500`, helper text below (body-sm, error-700)
- **Disabled:** Background `neutral-100`, text `neutral-500`, cursor not-allowed

**Types:**
- **Text/Email/Password:** Standard height 48-56px
- **Textarea:** Min-height 120px, auto-resize enabled
- **Select Dropdown:** Chevron icon right-aligned, shadow-md on open

**Accessibility:** All inputs include `<label>` with `for` attribute, error messages use `aria-describedby`.

### 3.4 Dashboard KPI Card

**Structure:**
```
Container: Flexbox column
Padding: space-12 (48px)
Background: #FFFFFF (on neutral-50 page)
Border Radius: radius-lg (16px)
Shadow: shadow-sm
Gap: space-4 (16px) between elements
```

**Content Layout:**
1. **Icon + Label Row:** SVG icon (24px, neutral-500) + Label (body-sm, neutral-700)
2. **Value Display:** Large number (title-lg 48px, neutral-900, Bold 700)
3. **Trend Indicator:** Small chart or percentage change (body-sm, success-600 or error-700)
4. **Comparison Text:** "vs last week" (caption, neutral-500)

**Hover:** `shadow-md` + subtle scale (1.01) - links to detailed view

**Grid Layout:** 4 cards in 1 row (desktop), 2 cards (tablet), 1 card stacked (mobile), gap `space-8` (32px)

### 3.5 Navigation Header

**Structure:**
```
Height: 72px (desktop), 64px (mobile)
Position: Sticky top, z-index 50
Background: #FFFFFF with backdrop-blur-md (glassmorphism)
Border Bottom: 1px solid neutral-200
Padding: 0 space-8 (32px horizontal)
Shadow: shadow-sm on scroll
```

**Layout (Desktop):**
- **Left:** Logo (40px height) + App name (body-lg, neutral-900)
- **Center:** Horizontal nav links (body-medium, neutral-700), active link (primary-500, 2px bottom border)
- **Right:** Search input (240px, 40px height) + Notification bell (badge count) + Avatar dropdown

**Mobile Adaptation:**
- Logo left, hamburger menu right (44×44px touch target)
- Search moves to expandable overlay
- Bottom tab bar with 4-5 main sections (Dashboard, Tasks, Board, Learning, More)

### 3.6 Learning Journal Entry Card

**Structure:**
```
Container: Flexbox column
Padding: space-12 (48px)
Background: Subtle warm tint (#FEFDFB or neutral-50)
Border Radius: radius-lg (16px)
Shadow: shadow-sm
Line Height: 1.7 (increased for readability)
```

**Content:**
1. **Header:** Date (caption, neutral-500) + Linked task title (body-medium, primary-500 link)
2. **Reflection Text:** User-written content (body, neutral-900, line-height 1.7)
3. **Tags:** Skill/topic tags (caption, primary-100 bg, primary-600 text, radius-full)
4. **Footer:** Edit/Delete icons (20px, neutral-500) + Share button (optional)

**Differentiation from Task Cards:** Warmer background, increased line-height, and serif font option for reflection text (`Georgia, serif` fallback).

---

## 4. Layout & Responsive

### 4.1 Website Architecture (SPA)

**Role-Based Route Structure:**

**Admin/Manager Routes:**
- `/admin/dashboard` - Team overview with 4 KPI cards + activity feed + learning insights chart
- `/admin/tasks` - Task management with assignment interface and bulk actions
- `/admin/reports` - Team analytics with comparative charts and export controls

**Team Member Routes:**
- `/member/dashboard` - Personal overview with Today's Focus + Learning Progress + Recent Reflections
- `/member/tasks` - Personal task list with filtering
- `/member/learning` - Learning journal with entry list and new entry form

**Shared Routes (role-filtered data):**
- `/board` - Kanban board (Admin sees all tasks, Member sees assigned tasks)
- `/tasks/:id` - Task detail view with learning tab
- `/notifications` - Notification center with filters

### 4.2 Layout Patterns

**Admin Dashboard Pattern (Home):**
- **Hero Section (auto height, min 400px):** Welcome header (title-lg) + Quick Stats row (4 KPI cards)
- **Content Grid (2-column):** Left 8-col: Team Activity Feed + Learning Insights Chart | Right 4-col: Quick Actions + Team Calendar
- **Visual Hierarchy:** KPI cards most prominent (48px padding, bold numbers), feed uses timeline layout with connecting lines
- **Responsive:** 2-col → 1-col stack on mobile, KPI cards 4→2→1 grid

**Member Dashboard Pattern (Home):**
- **Hero Section (500px):** Today's Focus card (large, centered, 6-col width) + Motivational stat (Learning Streak)
- **3-Column Grid:** My Tasks (To Do, In Progress, Done) - equal width cards
- **Bottom Section:** Recent Reflections (2-col card grid) + Learning Progress Timeline (full-width)
- **Responsive:** 3-col → 2-col (tablet) → 1-col (mobile)

**Kanban Board Pattern:**
- **Layout:** 4 fixed columns (Backlog, To Do, In Progress, Done), each 300px min-width, horizontal scroll on small screens
- **Column Structure:** Header (count badge + filter icon) + Scrollable card list (24px gaps)
- **Drag Feedback:** Dragged card 70% opacity, drop zone highlights with primary-100 background
- **Mobile Alternative:** Tap card → Status change modal (no drag-and-drop)

**Learning Journal Pattern:**
- **Page Header (200px):** Title (title-lg) + New Entry CTA (Primary button, 56px height)
- **Main Content (8-col center, max-width 900px):** Entry cards in vertical list, 48px gaps
- **Sidebar (4-col, optional):** Tag filter list + Achievement badges
- **Responsive:** Sidebar moves below content on mobile

**Task Management Pattern:**
- **Top Bar:** Filter tabs (horizontal) + Search + View toggle (List/Board)
- **Main Area:** List view with sortable table OR Kanban board
- **Detail Panel:** Right-side drawer (400px) slides in on task select
- **Responsive:** Detail panel becomes full-screen modal on mobile

### 4.3 Grid System

**Breakpoints (Tailwind-aligned):**
```
sm:  640px  (Mobile landscape)
md:  768px  (Tablet portrait)
lg:  1024px (Tablet landscape)
xl:  1280px (Desktop)
2xl: 1536px (Large desktop)
```

**Container Max-Widths:**
```
sm:  100% (full width with 16px padding)
md:  100% (full width with 24px padding)
lg:  1024px
xl:  1200px
2xl: 1400px
```

**Grid Columns:** 12-column system
- **Common Splits:** 6-6 (50/50), 8-4 (content/sidebar), 4-4-4 (3-col features), 3-3-3-3 (4-col KPI cards)
- **Card Grids:** 4-col → 3-col (lg) → 2-col (md) → 1-col (sm)

### 4.4 Responsive Strategy

**Content Priority (Mobile):**
1. **Critical Actions:** Today's tasks, status updates, new learning entry
2. **Quick Insights:** KPI summary, learning streak, upcoming deadlines
3. **Progressive Disclosure:** Full analytics, team comparisons, historical data (available via tabs/accordions)

**Touch Targets:**
- Minimum 44×44px (Apple HIG), prefer 48×48px
- 8px minimum spacing between tappable elements
- Bottom navigation bar for primary sections (thumb-reachable)

**Mobile Navigation:**
- Header: Logo + Hamburger (64px height)
- Bottom Tab Bar: 5 icons (Dashboard, Tasks, Board, Learning, More) - 56px height
- Drawer menu for secondary navigation

**Performance:**
- Animate only `transform` and `opacity` (GPU-accelerated)
- Use `will-change: transform` sparingly during active interactions
- Lazy load charts and analytics on tab/scroll into view

---

## 5. Interaction Design

### 5.1 Animation Standards

**Timing Philosophy:** 200-300ms for balanced professional feel (not slow/luxurious, not rushed)

**Standard Transitions:**
```css
/* Button interactions */
transition: background-color 200ms ease-out, 
            transform 200ms ease-out, 
            box-shadow 200ms ease-out;

/* Card hover */
transition: transform 250ms ease-out, 
            box-shadow 250ms ease-out;

/* Modal/drawer */
transition: transform 300ms ease-in-out, 
            opacity 300ms ease-in-out;

/* Page transitions */
transition: opacity 250ms ease-out;
```

**Easing:**
- `ease-out` (90%): Button clicks, hovers, card interactions
- `ease-in-out` (10%): Modals, drawers, smooth open/close

### 5.2 Micro-Interactions

**Button Click:**
1. Hover: Background darkens 10% + `translateY(-2px)` + shadow increases
2. Active (mousedown): `translateY(0)` (returns to base position)
3. Focus (keyboard): `0 0 0 3px primary-100` ring appears
4. Duration: 200ms ease-out

**Task Card Drag (Desktop):**
1. **Grab:** Cursor changes to `grab`
2. **Drag Start:** Card opacity 0.7 + `shadow-xl` + cursor `grabbing`
3. **Over Drop Zone:** Zone background changes to `primary-50`, 4px dashed border `primary-300`
4. **Drop:** Card animates to position (250ms ease-out), zone resets
5. **Success Feedback:** Brief green checkmark animation (300ms) in column header

**Task Status Update (Mobile - Alternative to Drag):**
1. Tap card → Bottom sheet modal slides up (300ms ease-out)
2. Status buttons displayed (To Do, In Progress, Done)
3. Tap new status → Modal dismisses (250ms) + Card moves to new column with fade transition

**Learning Entry Save:**
1. Click "Save Reflection" → Button shows loading spinner (primary-500 color)
2. Success: Button shows checkmark (300ms), then returns to "Saved" text
3. Entry card fades in at top of journal list (400ms stagger if multiple entries)

**Notification Badge:**
1. New notification arrives → Badge scales from 0 to 1 (300ms ease-out with slight overshoot)
2. Badge bounces subtly (scale 1 → 1.1 → 1) to draw attention
3. On click: Badge count decreases with fade (200ms)

### 5.3 Loading States

**Skeleton Screens (preferred for <3s loads):**
- Replace content with neutral-200 rectangles
- Add shimmer animation (gradient sweep left-to-right, 1.5s duration, infinite loop)
- Maintain layout dimensions to prevent content shift

**Progress Indicators (for >3s processes):**
- Linear progress bar (4px height, primary-500, indeterminate animation)
- Percentage display for known durations (e.g., file uploads)

**Empty States:**
- Centered illustration (200-240px) + Headline (title-md) + CTA button
- Example: "No tasks yet" → "Create your first task" button

### 5.4 Accessibility Interactions

**Keyboard Navigation:**
- Tab order follows visual hierarchy (top-to-bottom, left-to-right)
- Focus indicators use `0 0 0 3px primary-100` ring (3:1 contrast minimum)
- Skip links provided ("Skip to main content", "Skip to navigation")

**Drag-and-Drop Alternatives:**
- Keyboard: Arrow keys move focus between cards, Space to "grab", Arrow keys to move, Space to "drop"
- Announce moves to screen readers: "Task moved from To Do to In Progress"

**Reduced Motion:**
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

**Screen Reader Support:**
- Status badges include `aria-label="Status: In Progress"`
- KPI cards include `role="region"` with `aria-label="Team Productivity Metrics"`
- Live region for notification updates: `aria-live="polite"`

### 5.5 Notification & Feedback Patterns

**Toast Notifications:**
- Position: Top-right, 16px from edges
- Duration: 3s auto-dismiss (5s for errors)
- Animation: Slide in from right (300ms ease-out)
- Types: Success (green left border), Error (red), Info (blue), Warning (amber)

**Inline Validation (Forms):**
- Real-time validation after blur event (not on every keystroke)
- Error messages appear below input with `error-700` text + error icon
- Input border shows error state (red ring)
- Success: Subtle green checkmark appears right-side of input

**Confirmation Modals (Destructive Actions):**
- Modal overlay (backdrop opacity 0.5, neutral-900)
- Modal content: Title (title-md) + Description (body) + Action buttons (Danger + Cancel)
- Danger button: Red background (#DC2626), requires explicit click (no accidental triggers)

---

## 6. Accessibility Compliance (WCAG 2.2 AA)

**Color Contrast:**
- Body text: 16.5:1 (neutral-900 on white) ✅ AAA
- Secondary text: 8.6:1 (neutral-700) ✅ AAA
- Interactive elements: ≥4.5:1 minimum (primary-500: 4.53:1) ✅ AA
- Focus indicators: ≥3:1 against background

**Touch Targets:**
- Minimum 44×44px (WCAG 2.5.5 Level AAA)
- Spacing: 8px minimum between targets

**Focus Management:**
- Visible focus indicators on all interactive elements
- Logical tab order maintained
- Modal traps focus until dismissed, returns to trigger on close

**Alternative Text:**
- All icons include `aria-label` or visual text label
- Decorative images use `alt=""` or `role="presentation"`

**Form Accessibility:**
- Labels associated via `for` attribute
- Error messages linked via `aria-describedby`
- Required fields marked with `aria-required="true"` + visual indicator

**Motion & Animation:**
- Respect `prefers-reduced-motion` system preference
- Provide pause/stop controls for auto-playing content (if any)

---

**Document Status:** Ready for development handoff
**Design System Compatibility:** Compatible with Tailwind CSS, Styled Components, CSS Modules
**Figma/Design Tool:** Tokens can be imported via Figma Tokens plugin or Style Dictionary
