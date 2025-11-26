# Resume Optimizer - Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern productivity tools like Notion, Linear, and professional SaaS applications with clean, functional interfaces that prioritize clarity and efficiency.

## Core Design Principles
- **Clarity Over Decoration**: Minimal, focused interface emphasizing functionality
- **Professional Yet Approachable**: Trustworthy tool for job seekers
- **Progressive Disclosure**: Show complexity only when needed
- **Transparency**: Clear communication of what the system is doing

## Typography
- **Headings**: Sans-serif, clean font (e.g., Inter, SF Pro)
  - H1: Large, bold for main title
  - H2: Section headers with adequate spacing
  - H3: Subsection labels, medium weight
- **Body Text**: Readable sans-serif for forms and descriptions
- **Code/LaTeX**: Monospace font for code blocks with syntax highlighting

## Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 for consistent rhythm throughout the application.

## Screen-Specific Layouts

### Input Form (Main Screen)
**Desktop Layout**: Two-column grid (equal or 60/40 split)
- Left: LaTeX Resume input with upload/paste functionality
- Right: Job Description textarea
- Bottom: Full-width collapsible section for Additional Projects
- Action buttons: Right-aligned primary button "Optimize", secondary "Clear All"

**Mobile Layout**: Single column, stacked vertically with same component order

**Key Components**:
- Large textareas with character counters
- File upload zone with drag-and-drop support
- Syntax highlighting for LaTeX preview (subtle, not distracting)
- Collapsible "Additional Projects" section (starts collapsed)
- Input validation warnings (inline, non-blocking)

### Processing State
**Centered Modal/Overlay**:
- Vertical step list showing: Parse → Select → Optimize → Generate → Compile
- Animated spinner on current step, checkmarks on completed steps
- Estimated time remaining
- Cancel button (secondary, lower priority)
- Background slightly dimmed to focus attention

### Results Screen
**Single Column, Scrollable Layout** with distinct sections:

**1. Success Banner** (top):
- Prominent success indicator with completion metrics
- Green accent for success state

**2. Optimization Summary**:
- Card-style section with two subsections:
  - Selected Projects: List with brief reasoning
  - Emphasized Keywords: Pill/tag display
- Expandable "Show removed items" link

**3. LaTeX Code Output**:
- Code block with syntax highlighting
- Sticky action bar: "Copy to Clipboard" + "Download .tex" buttons
- Truncated preview (first 20 lines) with "Show full code" toggle
- Line and section count metadata

**4. PDF Preview** (optional enhancement):
- Embedded viewer showing compiled output
- Full-page display with scroll

**5. Action Footer**:
- "Start Over" (secondary button, left)
- "Download .tex" (primary button, right)
- Collapsible "Advanced options" section

### Error State
**Alert-Style Layout**:
- Warning banner with clear error message
- Expandable error details (code snippet showing error location)
- Actionable suggestions list
- Options: "Try Again", "Edit Input", "Download Best Attempt"

## Component Library

### Forms & Inputs
- **Textareas**: Large, with subtle border, rounded corners
- **File Upload**: Dashed border zone with upload icon and "click or drag" text
- **Character Counters**: Small, muted text, right-aligned below inputs
- **Validation Messages**: Inline, icon + text, colored appropriately (warning/error)

### Buttons
- **Primary**: Filled, prominent, high contrast
- **Secondary**: Outlined or ghost style
- **Icon Buttons**: Copy, download, expand/collapse actions

### Progress Indicators
- **Step List**: Vertical layout with connecting lines
- **Spinner**: Subtle, next to current step
- **Checkmarks**: Completed steps

### Content Display
- **Code Blocks**: Monospace font, subtle background, syntax highlighting
- **Cards**: Subtle shadow/border, rounded corners, generous padding
- **Tags/Pills**: Rounded, small, colored background for keywords
- **Banners**: Full-width, colored background for success/warning states

### Navigation
- **Action Bars**: Sticky positioning for code output actions
- **Footer Actions**: Separated, clear hierarchy (secondary left, primary right)

## Images
**No hero images required** - this is a utility-focused tool. Visual hierarchy comes from layout and typography, not decorative imagery.

**Icons**: Use Heroicons throughout for consistency:
- Document icon for resume input
- Briefcase for job description
- Sparkles for additional projects
- Checkmarks for success states
- Warning triangle for errors
- Code brackets for LaTeX output
- Eye icon for preview

## Responsive Behavior
- **Desktop (≥1024px)**: Two-column input, side-by-side sections
- **Tablet (768-1023px)**: Stacked layout, full-width components
- **Mobile (<768px)**: Single column, increased touch target sizes, simplified navigation

## Accessibility
- Form labels properly associated with inputs
- ARIA labels for icon buttons
- Keyboard navigation support throughout
- Focus indicators on interactive elements
- Color contrast meeting WCAG AA standards
- Error messages announced to screen readers

## Animation Philosophy
**Minimal and Purposeful**:
- Smooth transitions for collapsible sections (200-300ms)
- Fade-in for success/error banners
- Step progression animation (checkmark appearance)
- No gratuitous effects - maintain professional feel