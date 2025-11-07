# EveryDollar Budget App - Design Guidelines

## Design Approach
**System-Based Approach**: Drawing from productivity and financial apps like EveryDollar, YNAB, and Notion. Focus on clarity, data hierarchy, and efficient task completion. This is a utility-first application where usability trumps visual flourish.

## Core Design Principles
1. **Zero-based clarity**: Every budget line must be immediately scannable
2. **Progress visibility**: Budget vs. actual should be instantly understood
3. **Touch-friendly**: Large tap targets for mobile transaction entry
4. **Data density balance**: Show enough information without overwhelming

## Color System

**Brand Colors**:
- **Primary (Teal)**: #3AA6A0 - Used for primary actions, active states, and key CTAs
- **Background (Cream)**: #FAF7F2 - Main page background for a warm, approachable feel
- **Accent (Gold-beige)**: #DCC6A0 - Secondary highlights, hover states, and subtle accents

**Usage Guidelines**:
- Primary teal: Buttons, links, progress indicators when on track
- Cream background: Main canvas, card backgrounds
- Gold-beige accent: Secondary buttons, borders, subtle highlights
- Success (green): Budget categories under budget, positive indicators
- Warning (amber): Categories approaching limit
- Destructive (red): Over-budget categories, delete actions

**Text Hierarchy**:
- Primary text: Dark gray/charcoal on cream background
- Secondary text: Medium gray for supporting information
- Tertiary text: Light gray for metadata and timestamps

## Typography System

**Font Family**: 
- Primary: Inter or DM Sans (clean, excellent for numbers)
- Numbers: Tabular figures enabled for aligned columns

**Scale**:
- Page titles: text-2xl font-bold (Budget name, Month)
- Section headers: text-lg font-semibold (Income, Expenses, Savings)
- Category names: text-base font-medium
- Transaction details: text-sm
- Numbers/amounts: text-base font-semibold (stand out)
- Helper text: text-xs text-gray-600

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8
- Tight spacing: p-2, gap-2 (within cards)
- Standard spacing: p-4, gap-4 (between items)
- Section spacing: p-6, gap-6 (major sections)
- Page margins: p-8 (desktop containers)

**Container Structure**:
- Max width: max-w-4xl (optimal for budget columns)
- Mobile: Full width with px-4
- Desktop: Centered with breathing room

## Component Library

### Budget Dashboard
- **Monthly selector**: Prominent month/year picker at top
- **Income section**: Single input field with large, green-accented total
- **Category groups**: Collapsible sections (Housing, Food, Transportation, etc.)
- **Progress bars**: Visual indicator for each category (planned vs. spent)
- **Running total**: Sticky footer showing "Left to Budget: $XXX"

### Transaction Entry
- **Quick-add button**: Floating action button (bottom-right on mobile)
- **Modal form**: Date, amount, payee, category dropdown, optional note
- **Transaction splitting**: "+ Split" button reveals multi-category input
- **Transaction list**: Grouped by category with swipe-to-delete on mobile

### Category Line Items
```
[Category Name] [Planned: $XXX] [Spent: $XXX] [Remaining: $XXX]
Progress bar (green when under, yellow when approaching, red when over)
+ Add Transaction link
```

### Sinking Funds/Goals
- Card-based layout with goal name, target amount, current amount
- Visual progress circle or bar
- "Contribute" button for each goal

### Navigation
- **Top nav**: Logo, current month, user menu
- **Side nav (desktop)**: Budget, Transactions, Goals, Debt
- **Bottom nav (mobile)**: Budget, Transactions, Goals, More

### Data Tables
- Zebra striping for transaction lists
- Right-aligned numbers for easy scanning
- Category badges/pills with subtle colors
- Sortable headers for date/amount

### Forms & Inputs
- Large touch targets (min-h-12)
- Clear labels above fields
- Inline validation messages
- Number inputs with $ prefix visible
- Dropdowns with search for categories

## Visual Hierarchy

**Budget Screen Priorities**:
1. "Left to Budget" total (largest, most prominent)
2. Category group totals (medium emphasis)
3. Individual line items (standard size)
4. Transaction details (smallest, gray)

**Amount Display**:
- Positive amounts: Default text color
- Negative/over-budget: Red accent
- Goals achieved: Green accent
- Use commas for thousands, 2 decimal places

## Interaction Patterns

**Budget Creation**:
- Start with "zero-based" template or copy previous month
- Drag-and-drop to reorder categories
- Inline editing for amounts (click to edit)

**Transaction Flow**:
1. Click category → Quick-add transaction
2. Or use global "+ Transaction" button
3. Auto-suggest payees from history
4. One-tap categorization from suggestions

**Mobile Gestures**:
- Swipe left on transaction: Delete
- Swipe right: Edit
- Pull down: Refresh budget totals
- Long-press category: Edit/delete

## Responsive Behavior

**Desktop (lg and up)**:
- Two-column layout: Categories left, transactions right
- Side navigation always visible
- Transaction modal as sidebar

**Tablet (md)**:
- Single column with tabs to switch views
- Collapsible navigation

**Mobile (base)**:
- Stack all content vertically
- Bottom navigation
- Full-screen modals for forms
- Larger touch targets (min 44px)

## Micro-interactions

**Minimal animations** (subtle, purposeful only):
- Category expand/collapse: 200ms ease
- Number updates: Brief highlight flash on change
- Form submission: Success checkmark animation
- Modal entry: Slide-up from bottom (mobile)

**No hover effects on images** (there are no hero images in this app)

## Images

**No large hero images** - This is a utility application focused on data entry and budget management. 

**Icon usage only**:
- Category icons (housing, food, transportation) from Heroicons
- Action icons (plus, edit, delete, calendar) 
- Empty state illustrations (when no transactions exist)

## Accessibility

- All monetary amounts must have aria-labels with full currency values
- Form inputs with clear labels and error states
- Keyboard navigation for all budget editing
- Focus indicators on all interactive elements
- High contrast for over/under budget states

---

**Key Design Constraint**: Every screen should answer "Where does my money go?" within 3 seconds of viewing. Clarity and speed over visual complexity.