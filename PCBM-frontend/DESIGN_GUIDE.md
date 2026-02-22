# Quick Design Guide - Phố Chợ Ba Miền

## 🎨 Color System

### When to Use Each Color

```typescript
// Primary Actions (Player)
background: 'linear-gradient(135deg, #C2410C 0%, #EA580C 100%)'
// Use for: Main CTAs, player branding, important actions

// Success/Secondary (Market, confirmations)
background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)'
// Use for: Success states, buy actions, confirmations

// Warning/Currency
color: '#F59E0B'
// Use for: Currency displays, warnings, highlights

// Admin/Info
background: 'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)'
// Use for: Admin sections, info states, system actions

// Error/Danger
color: '#DC2626'
// Use for: Errors, delete actions, critical warnings
```

## 📐 Component Patterns

### Card with Hover Effect
```tsx
<Card 
  className="card-hover cursor-pointer"
  sx={{ 
    borderRadius: 3,
    background: 'linear-gradient(135deg, #FEF3E2 0%, #FAF5EE 100%)',
  }}
>
  {/* Content */}
</Card>
```

### Gradient Button
```tsx
<Button
  variant="contained"
  sx={{
    background: 'linear-gradient(135deg, #C2410C 0%, #EA580C 100%)',
    '&:hover': {
      background: 'linear-gradient(135deg, #9A3412 0%, #C2410C 100%)',
    }
  }}
>
  Action
</Button>
```

### Stats Card
```tsx
<Card sx={{ 
  background: 'linear-gradient(135deg, #FEF3E2 0%, #FAF5EE 100%)',
  borderRadius: 3 
}}>
  <CardContent>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      <Icon sx={{ color: '#F59E0B' }} />
      <Typography variant="body2" color="text.secondary" fontWeight={600}>
        Label
      </Typography>
    </Box>
    <Typography variant="h3" fontWeight={700} color="#F59E0B">
      Value
    </Typography>
  </CardContent>
</Card>
```

### Enhanced Tab
```tsx
<Tabs 
  sx={{
    '& .Mui-selected': { color: '#C2410C' },
    '& .MuiTabs-indicator': { 
      backgroundColor: '#C2410C',
      height: 3 
    }
  }}
>
  <Tab label="Tab 1" />
</Tabs>
```

## 🎭 Typography Scale

```tsx
// Page Title
<Typography variant="h4" fontWeight={700}>
  Page Title
</Typography>

// Section Heading
<Typography variant="h5" fontWeight={700}>
  Section
</Typography>

// Card Title
<Typography variant="h6" fontWeight={600}>
  Card Title
</Typography>

// Body Text
<Typography variant="body1">
  Regular text
</Typography>

// Secondary/Muted
<Typography variant="body2" color="text.secondary">
  Secondary text
</Typography>

// Caption
<Typography variant="caption" color="text.secondary">
  Small text
</Typography>
```

## 🎯 Spacing System

```tsx
// Use Material-UI spacing (1 unit = 8px)
sx={{ 
  p: 3,      // padding: 24px
  mb: 4,     // margin-bottom: 32px
  gap: 2,    // gap: 16px
}}

// Or use CSS variables
sx={{ 
  padding: 'var(--space-lg)',      // 24px
  marginBottom: 'var(--space-xl)', // 32px
}}
```

## 🌟 Common Patterns

### Page Header
```tsx
<Box sx={{ mb: 4 }}>
  <Typography variant="h4" fontWeight={700} gutterBottom>
    Page Title
  </Typography>
  <Typography variant="body1" color="text.secondary">
    Description
  </Typography>
</Box>
```

### Welcome Banner
```tsx
<Paper 
  sx={{ 
    p: 4, 
    mb: 4,
    background: 'linear-gradient(135deg, #C2410C 0%, #EA580C 100%)',
    borderRadius: 3,
  }}
  className="vietnamese-pattern"
>
  {/* Content */}
</Paper>
```

### Empty State
```tsx
<Box sx={{ py: 8, textAlign: 'center' }}>
  <Icon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
  <Typography variant="h6" color="text.secondary">
    No items found
  </Typography>
  <Button variant="contained" sx={{ mt: 2 }}>
    Take Action
  </Button>
</Box>
```

### Filter Chips
```tsx
<Box sx={{ display: 'flex', gap: 1 }}>
  {options.map((option) => (
    <Chip
      key={option}
      label={option}
      onClick={() => setFilter(option)}
      sx={{
        fontWeight: 600,
        bgcolor: filter === option ? '#C2410C' : 'transparent',
        color: filter === option ? 'white' : 'text.primary',
        border: '2px solid',
        borderColor: filter === option ? '#C2410C' : 'divider',
      }}
    />
  ))}
</Box>
```

## 🎨 Gradient Backgrounds

```css
/* Vietnamese (Terracotta) */
background: linear-gradient(135deg, #C2410C 0%, #EA580C 100%)

/* Jade Green */
background: linear-gradient(135deg, #059669 0%, #10B981 100%)

/* Golden Yellow */
background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)

/* Indigo (Admin) */
background: linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)

/* Soft Backgrounds */
background: linear-gradient(135deg, #FEF3E2 0%, #FAF5EE 100%)
background: linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)
background: linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)
```

## 📱 Responsive Breakpoints

```tsx
// Material-UI breakpoints
sx={{
  // Mobile first
  fontSize: '1rem',
  // Tablet (600px+)
  [theme.breakpoints.up('sm')]: {
    fontSize: '1.2rem',
  },
  // Desktop (900px+)
  [theme.breakpoints.up('md')]: {
    fontSize: '1.5rem',
  },
}}
```

## ✨ Hover Effects

```tsx
// Card Hover
className="card-hover"  // Built-in utility

// Button Hover
sx={{
  transition: 'all 200ms ease-out',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 16px rgba(0,0,0,0.12)',
  }
}}

// Icon Hover
sx={{
  cursor: 'pointer',
  transition: 'color 200ms ease-out',
  '&:hover': {
    color: '#C2410C',
  }
}}
```

## 🎭 Icon Guidelines

### Size Scale
- Small icons: `fontSize: '1rem'` (16px)
- Default: `fontSize: '1.5rem'` (24px)
- Large: `fontSize: '2rem'` (32px)
- Hero: `fontSize: '3rem'` (48px)

### Color Coding
- Terracotta `#C2410C`: Player actions, crafting
- Jade `#059669`: Market, success, money
- Golden `#F59E0B`: Currency, rewards
- Indigo `#4F46E5`: Admin, system
- Red `#DC2626`: Errors, warnings

## 🎨 Glassmorphism Effect

```tsx
<Paper
  sx={{
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(194, 65, 12, 0.1)',
  }}
>
  {/* Content */}
</Paper>
```

## 📋 Status Indicators

```tsx
// Success
<Chip 
  label="Success" 
  color="success" 
  sx={{ fontWeight: 600 }}
/>

// Warning
<Chip 
  label="Processing" 
  color="warning" 
  sx={{ fontWeight: 600 }}
/>

// Error
<Chip 
  label="Failed" 
  color="error" 
  sx={{ fontWeight: 600 }}
/>

// Custom
<Chip 
  label="Custom"
  sx={{
    bgcolor: '#C2410C',
    color: 'white',
    fontWeight: 600,
  }}
/>
```

## 🚀 Quick Reference

### Do's ✅
- Use Vietnamese-inspired colors consistently
- Add `cursor-pointer` to clickable elements
- Implement smooth transitions (200ms)
- Use gradient backgrounds for CTAs
- Maintain proper spacing (multiples of 8px)
- Use fontWeight 600-700 for emphasis
- Round corners (borderRadius: 2, 3, or 4)

### Don'ts ❌
- Don't use emojis as icons (use Material Icons)
- Don't use scale transforms on hover (causes layout shift)
- Don't use colors inconsistently
- Don't forget mobile responsiveness
- Don't use instant state changes (always transition)
- Don't use low contrast text colors

---

**Quick Start**: Copy any pattern above and customize with your content!

