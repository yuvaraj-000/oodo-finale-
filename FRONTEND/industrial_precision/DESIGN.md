---
name: Industrial Precision
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#424754'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#727785'
  outline-variant: '#c2c6d6'
  surface-tint: '#005ac2'
  primary: '#0058be'
  on-primary: '#ffffff'
  primary-container: '#2170e4'
  on-primary-container: '#fefcff'
  inverse-primary: '#adc6ff'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#924700'
  on-tertiary: '#ffffff'
  tertiary-container: '#b75b00'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#ffdcc6'
  tertiary-fixed-dim: '#ffb786'
  on-tertiary-fixed: '#311400'
  on-tertiary-fixed-variant: '#723600'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Hanken Grotesk
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  data-mono:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  sidebar-width: 260px
  max-content-width: 1440px
---

## Brand & Style

The design system is engineered for the high-stakes environment of furniture manufacturing, where clarity, efficiency, and reliability are paramount. The brand personality is **Professional and Systematic**, leaning into a **Corporate Modern** aesthetic that balances the gravity of enterprise resource planning with the approachability of contemporary SaaS.

The visual language emphasizes structure and modularity, mirroring the assembly-line precision of the manufacturing process. By utilizing a high-contrast relationship between a deep organizational sidebar and a sterile, focused workspace, the UI directs the user's attention toward data entry and operational oversight without visual fatigue. The emotional response is one of control, order, and industrial confidence.

## Colors

The palette is anchored by **Navy Night** (#0f172a), used exclusively for navigation and structural grounding to signify authority and stability. The primary workspace utilizes a **Pure White** (#ffffff) background to maximize legibility and minimize cognitive load during long sessions.

- **Primary Blue** (#3b82f6) is reserved for the main call-to-action (CTA) and active states, providing a clear path for task completion.
- **Semantic Accents** (Green, Orange, Red) are strictly applied to status indicators and destructive actions to ensure critical manufacturing alerts (like stock-outs or delayed shipments) are instantly recognizable.
- **Neutrals** utilize a slate-gray scale to maintain a professional, de-saturated environment that allows the colored badges to pop.

## Typography

This design system employs a tiered typographic strategy to manage dense information:
1. **Hanken Grotesk** is used for headers and titles, offering a sharp, contemporary edge that feels "engineered."
2. **Inter** serves as the workhorse for body copy and form inputs, chosen for its exceptional legibility in professional software environments.
3. **JetBrains Mono** is introduced specifically for SKU numbers, dimensions, and financial figures in data tables to ensure character alignment and prevent reading errors in manufacturing specs.

For mobile devices, `display-lg` scales down to 28px to maintain hierarchy without breaking the layout containers.

## Layout & Spacing

The system follows a **Fluid Grid** with a 12-column logic for the main content area, while the sidebar remains a fixed anchor at 260px. 

- **Desktop:** 24px margins and gutters to give complex ERP forms room to breathe.
- **Tablet:** 16px gutters, with side-by-side form fields stacking vertically.
- **Mobile:** The sidebar collapses into a hamburger menu; margins reduce to 16px, and all data tables utilize horizontal scrolling or card-view transformations.

The 4px base unit ensures a tight, logical rhythm across all components, allowing for high information density without feeling cluttered.

## Elevation & Depth

To maintain the "Clean White" aesthetic, the design system avoids heavy shadows in favor of **Tonal Layers** and **Low-Contrast Outlines**.

- **Level 0 (Background):** Pure white (#ffffff).
- **Level 1 (Cards):** Thin 1px border (#e2e8f0) with a very soft, subtle ambient shadow (4px blur, 2% opacity) to provide a tactile lift.
- **Level 2 (Modals/Dropdowns):** A more defined shadow (12px blur, 8% opacity) to indicate temporary overlay and focus.
- **Sidebar Depth:** The sidebar uses color rather than shadow to create depth, acting as the "foundation" layer behind the content area.

## Shapes

The design system uses a **Rounded** shape language to soften the industrial nature of the data. 

- **Cards & Sections:** Use `rounded-xl` (1.5rem) to create distinct, modern containers for manufacturing modules.
- **Buttons & Inputs:** Use the standard `rounded-md` (0.5rem) for a professional, clickable appearance.
- **Status Badges:** Use a pill-shape (`rounded-full`) to differentiate them from interactive buttons.

## Components

### Data Tables
Tables are the heart of the ERP. Use zebra-striping with a very light gray (#f8fafc) for readability. Headers must be "Sticky" during scroll, using `label-md` typography with a subtle bottom border.

### Status Badges
Badges use a "soft-fill" approach: a 10% opacity background of the semantic color with 100% opacity text.
- *Success:* Light green bg / Dark green text.
- *Warning:* Light orange bg / Dark orange text.

### Sidebar Navigation
The sidebar uses #0f172a background. Active states should be indicated by a vertical 4px blue line on the left edge and a slight lightening of the background color for the active row.

### Forms & Validation
Input fields use a 1px #cbd5e1 border, turning Primary Blue on focus. Error messages appear immediately below the field in `body-sm` Red, paired with a red border state for the input.

### Permission Matrix
Roles should be presented in a grid with clear toggle switches. Use checkboxes for bulk actions and toggle switches for system-wide "Active/Inactive" status.

### Top Navbar
The navbar should remain white with a subtle bottom border, housing a global search bar with a shortcut hint (e.g., "Ctrl + K") and a notification bell with a red dot indicator for urgent production alerts.