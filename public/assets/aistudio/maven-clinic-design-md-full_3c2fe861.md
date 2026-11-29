# Maven Clinic — Style Reference
> evergreen nursery, mint heartbeat. Frame warm family photography inside deep forest-green panels, switch on mint for every action, and let one serif italic word carry the feeling.

**Theme:** mixed

Source measurements are normalized; roles and recommendations are interpreted. Font summary lists are independent, not paired by position. HTML examples are reconstructions, not source components.

Maven Clinic is a deep-forest healthcare site that alternates Forest Canopy #013126 panels with warm Linen #ede9e3 inserts, each rounded and inset like a page inside a page. Candid, golden-lit family photography carries the emotion, while Mint Signal #58eda2 is the single switched-on colour for actions, eyebrows and markers. Helvetica Now Display runs light at 300 for every large headline, and a single Ivar Display italic word drops into each one (healthcare, all in one place, improving care) so clinical claims read as personal. Small 4px buttons, 8px cards and soft teal-to-linen gradient tiles keep the system calm, precise and unshowy.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Forest Canopy | `#013126` | `--color-forest-canopy` | Hero frame, dark section fields, footer panel and all text on Linen — the deep green is the identity, used where other health brands use white |
| Mint Signal | `#58eda2` | `--color-mint-signal` | Primary filled buttons, outline-button borders, NEW badge text, eyebrow markers and the active audience-link rule — the only bright colour on dark sections |
| Linen | `#ede9e3` | `--color-linen` | Body canvas, announcement bar, the inset features panel and the outcomes section — a warm paper tone, never pure white |
| Paper White | `#ffffff` | `--color-paper-white` | Display headings and body text on Forest Canopy, photo-card titles and footer links |
| Jade Fill | `#028c74` | `--color-jade-fill` | Filled buttons on light sections such as the closing For businesses and For employees pair |
| Pine Panel | `#035748` | `--color-pine-panel` | NEW service badges and the footer newsletter box — one step lighter than Forest Canopy |
| Oat Paper | `#e7e0d7` | `--color-oat-paper` | Closing call-to-action field and the band the footer panel rises from |
| Clinic Teal | `#00856f` | `--color-clinic-teal` | Bold inline emphasis and clickable text on Linen, plus the green life-stage marker dot |
| Seafoam Label | `#71d1b5` | `--color-seafoam-label` | Footer column headings on Forest Canopy, a softened mint that sits below white links |
| Ring Sand | `#e5ded4` | `--color-ring-sand` | Unfilled tracks of the outcome stat rings on Linen |
| Mist White | `#f5fff9` | `--color-mist-white` | Member-story testimonial card on the jade stories field |
| Moss Ink | `#263633` | `--color-moss-ink` | Navigation links in the floating white nav card — a green-tinted near-black that keeps the menu soft |
| Quote Charcoal | `#222222` | `--color-quote-charcoal` | Testimonial quote text inside the Mist White story card |
| Quiet Gray | `#616161` | `--color-quiet-gray` | Member byline and company line under testimonial quotes |
| Stories Radial | `radial-gradient(circle at 50% 90%, rgba(78, 226, 157, 0.5), rgb(2, 140, 116) 40%, rgb(3, 87, 72))` | `--color-stories-radial` | Member-stories section field and the provider-specialties tile — mint light rising from the bottom of a jade well |
| Lagoon Fade | `linear-gradient(rgb(26, 169, 187), rgb(237, 233, 227))` | `--color-lagoon-fade` | Bento feature tiles that dissolve from cyan into the Linen canvas below them |
| Lime Aurora | `linear-gradient(rgb(204, 255, 102), rgb(46, 218, 241))` | `--color-lime-aurora` | The huge soft circle behind the closing call to action, lime fading into cyan |

## Tokens — Typography

### Helvetica Now Display — The whole voice of the site: 76px/300 hero, 62px and 56px/300 section headlines, 24px/300 card titles, 18px/500 buttons and 14.08px footer links. Light 300 at display sizes with zero tracking keeps big claims airy and clinical; body sizes tighten to -0.36px at 18px and -0.48px at 24px. · `--font-helvetica-now-display`
- **Substitute:** Inter Tight, Arial, sans-serif
- **Licence:** commercial; buy a licence from its foundry, or use the substitute
- **Weights:** 300, 400, 500, 600
- **Sizes:** 12px, 14px, 14.08px, 16px, 18px, 24px, 56px, 62px, 76px
- **Line height:** 1.00, 1.20, 1.30, 1.50
- **Letter spacing:** 0 at 56–76px display; -0.48px at 24px; -0.36px at 18px; -0.32px at 14.08px
- **Role:** The whole voice of the site: 76px/300 hero, 62px and 56px/300 section headlines, 24px/300 card titles, 18px/500 buttons and 14.08px footer links. Light 300 at display sizes with zero tracking keeps big claims airy and clinical; body sizes tighten to -0.36px at 18px and -0.48px at 24px.

### Ivar Display — Ivar Display Italic (the site loads an upright Regular too but never renders it), set only as the one or two emotive words inside each sans headline (healthcare at 91px, all in one place at 69px, and proven at 62px), always weight 400 at 1.0 line-height. The high-contrast italic is the signature human note against the light Helvetica. · `--font-ivar-display`
- **Substitute:** Newsreader Italic, Georgia, serif
- **Licence:** commercial; buy a licence from its foundry, or use the substitute
- **Weights:** 400
- **Sizes:** 62px, 69px, 91px
- **Line height:** 1.00
- **Letter spacing:** normal at 62px, 69px and 91px
- **Role:** Ivar Display Italic (the site loads an upright Regular too but never renders it), set only as the one or two emotive words inside each sans headline (healthcare at 91px, all in one place at 69px, and proven at 62px), always weight 400 at 1.0 line-height. The high-contrast italic is the signature human note against the light Helvetica.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing | Token |
|------|--------|--------|------|-------------|----------------|-------|
| eyebrow | Helvetica Now Display | 400 | 14px | 1.5 | 0px | `--text-eyebrow` |
| footer-link | Helvetica Now Display | 400 | 14.08px | 1.2 | -0.32px | `--text-footer-link` |
| body | Helvetica Now Display | 400 | 16px | 1.5 | 0px | `--text-body` |
| button | Helvetica Now Display | 500 | 18px | 1.5 | -0.36px | `--text-button` |
| lead | Helvetica Now Display | 400 | 18px | 1.5 | -0.36px | `--text-lead` |
| card-title | Helvetica Now Display | 300 | 24px | 1.2 | 0px | `--text-card-title` |
| subtitle | Helvetica Now Display | 400 | 24px | 1.5 | -0.48px | `--text-subtitle` |
| quote | Helvetica Now Display | 400 | 24px | 1.3 | -0.48px | `--text-quote` |
| section-heading | Helvetica Now Display | 300 | 56px | 1 | 0px | `--text-section-heading` |
| heading | Helvetica Now Display | 300 | 62px | 1 | 0px | `--text-heading` |
| display | Helvetica Now Display | 300 | 76px | 1 | 0px | `--text-display` |
| display-accent | Ivar Display | 400 | 91px | 1 | 0px | `--text-display-accent` |

## Tokens — Spacing & Shapes

**Base unit:** 4px

**Density:** comfortable

### Spacing Scale

| Name | Value | Token |
|------|-------|-------|
| 4 | 4px | `--spacing-4` |
| 6 | 6px | `--spacing-6` |
| 8 | 8px | `--spacing-8` |
| 10 | 10px | `--spacing-10` |
| 12 | 12px | `--spacing-12` |
| 15 | 15px | `--spacing-15` |
| 16 | 16px | `--spacing-16` |
| 20 | 20px | `--spacing-20` |
| 24 | 24px | `--spacing-24` |
| 30 | 30px | `--spacing-30` |
| 32 | 32px | `--spacing-32` |
| 48 | 48px | `--spacing-48` |
| 54 | 54px | `--spacing-54` |
| 64 | 64px | `--spacing-64` |
| 80 | 80px | `--spacing-80` |
| 96 | 96px | `--spacing-96` |

### Border Radius

| Element | Value |
|---------|-------|
| buttons | 4px |
| badges | 4px |
| cards | 8px |
| panels | 12px |
| sections | 24px |
| inputs | 0px |
| dots | 9999px |

### Shadows

| Name | Value | Token |
|------|-------|-------|
| sm | `rgba(38, 54, 51, 0.12) 0px 0px 4px 4px` | `--shadow-sm` |
| sm-2 | `rgba(0, 0, 0, 0.2) 0px 0px 4px 0px` | `--shadow-sm-2` |

### Layout

- **Section gap:** 96px
- **Card padding:** 32px
- **Element gap:** 16px

## Components

### Floating Nav Card
**Role:** Top-level site navigation

A 64px Paper White card with 4px radius and a soft rgba(0, 0, 0, 0.2) 0 0 4px shadow, floating 15px down over the Forest Canopy hero frame. Teal wordmark at left, Moss Ink #263633 16px/600 links, an outlined Login and a Clinic Teal #00856f 4px Book a demo button with 0 20px padding.

### Linen Announcement Bar
**Role:** Dismissible site-wide promotion strip

A 48px Linen #ede9e3 strip across the top with centered Forest Canopy 16px/400 text at 24px line-height, an underlined Access now link, a close × at right, and the Announcement Bar Halo shadow rgba(38, 54, 51, 0.12) 0 0 4px 4px.

### Framed Photo Hero
**Role:** Opening statement over family photography

A full-viewport photograph inside Forest Canopy with 12px side and bottom padding. Left-align Paper White Helvetica Now Display 76px/300 at 1.0 line-height ending in a 91px Ivar Display italic word, then a 24px/400 subtitle at 36px line-height and -0.48px tracking, then two buttons with 16px gap.

### Mint Signal Button
**Role:** Primary action on dark sections

Mint Signal #58eda2 fill with a 1px #58eda2 border, Forest Canopy label in Helvetica Now Display 18px/500 at 27px line-height and -0.36px tracking, 4px radius, about 10.08px 24px padding, no shadow.

### Mint Outline Button
**Role:** Secondary action on dark sections

Transparent fill, 1px Mint Signal #58eda2 border and Mint Signal label at 18px/500 with -0.36px tracking, 4px radius and the same padding as the filled button. Sits beside the Mint Signal Button.

### Jade Fill Button
**Role:** Primary action on light sections

Jade Fill #028c74 background and 1px #028c74 border with a Paper White 18px/500 label at -0.36px tracking, 4px radius, no shadow. Used in pairs, centered, on Oat Paper and Linen.

### Life-Stage Photo Card
**Role:** Care-program entry tile

A tall 8px-radius photo card with a dark radial corner fade from rgb(37, 31, 25). A coloured dot in a translucent white 9999px ring sits top-left; the bottom-left carries a Paper White 24px/300 title at 28.8px line-height and a 14px/400 caption at 1.0 line-height.

### NEW Service Badge
**Role:** New-offering marker on photo cards

Pine Panel #035748 fill, Mint Signal #58eda2 text, 4px radius and 8px 12px padding, led by a small Mint Signal 9999px dot. Place top-left on wide service photo cards.

### Bento Feature Tile
**Role:** Platform capability card in the Linen panel

An 8px-radius tile with 32px padding and no shadow inside a 12px-radius Linen panel. Fill it with a photo, Forest Canopy, the Stories Radial or the Lagoon Fade gradient, and set a Paper White 24px/300 title top-left above a soft product graphic.

### Outcome Ring Stat
**Role:** Clinical-outcome proof column

On a Linen band with 24px top corners, split four columns with 1px rgba(34, 34, 34, 0.1) lines. Each holds a thick Ring Sand #e5ded4 circle track with a gradient arc, a 62px/300 Forest Canopy percentage and a 16px/300 caption with 500-weight emphasis.

### Audience Link Row
**Role:** Split-section navigation list

Full-width rows on Forest Canopy with a 24px/300 label and a right arrow, separated by 1px rgba(88, 237, 162, 0.15) hairlines. The active row turns its label Mint Signal #58eda2 and fills its bottom rule with Mint Signal.

### Logo Marquee Strip
**Role:** Employer trust row

A centered TRUSTED BY eyebrow in Helvetica Now Display 14px/400 uppercase at 21px line-height with a small 9999px dot, above a scrolling row of white customer logos divided by 1px rgba(88, 237, 162, 0.15) borders on Forest Canopy.

### Mist Story Card
**Role:** Member testimonial

A Mist White #f5fff9 card with 8px radius on the Stories Radial field: photo at left, quote at right in 24px/400 Quote Charcoal #222222 at 31.2px line-height and -0.48px tracking, and a 16px/400 name over a 16px/300 Quiet Gray #616161 byline.

### Aurora Closing Block
**Role:** Final call to action

Oat Paper #e7e0d7 field with a giant blurred Lime Aurora circle behind a centered 56px/300 Forest Canopy headline that ends in an Ivar Display italic phrase, an 18px/400 lead and a pair of Jade Fill Buttons with 12px gap.

### Forest Footer Panel
**Role:** Site footer and newsletter

A Forest Canopy panel with 24px 24px 0 0 corners rising from Oat Paper. Seafoam Label #71d1b5 column heads and Paper White 14.08px/400 links at -0.32px tracking; a Pine Panel 8px newsletter box with a 0px-radius underline input (1px rgba(255, 255, 255, 0.502)).

## Do's and Don'ts

### Do
- Use Forest Canopy #013126 for the hero frame, dark sections and the footer panel, and Linen #ede9e3 for light inset panels.
- Set large headlines in Helvetica Now Display 300 at 76px, 62px or 56px with 1.0 line-height and 0 tracking.
- Pair every major headline with one Ivar Display italic 400 word or phrase at a larger size than the sans (91px against 76px).
- Reserve Mint Signal #58eda2 for primary fills, outline borders, badge text and marker dots on dark sections.
- Keep buttons at a 4px radius with 18px/500 labels and -0.36px tracking; switch to Jade Fill #028c74 on light sections.
- Keep light sections inset into the dark page with 12px or 24px corners so each band reads as a sheet laid on Forest Canopy.
- Set testimonial quotes at 24px/400 with 1.3 line-height and -0.48px tracking in Quote Charcoal #222222 on Mist White #f5fff9.

### Don't
- Do not set display headlines bold; Maven uses Helvetica Now Display 300 at 56–76px.
- Do not use pure white #ffffff as a page canvas; light sections are Linen #ede9e3 or Oat Paper #e7e0d7.
- Do not round buttons into pills; the action radius is 4px and 9999px is only for marker dots.
- Do not set whole headlines or body copy in Ivar Display; it appears only as italic accent words.
- Do not add drop shadows to cards or photos; separate them with tonal steps and 8px corners.
- Do not use Mint Signal #58eda2 as a fill on Linen sections; use Jade Fill #028c74 there.
- Do not use cold stock photography; images are warm, candid, low-light family moments.

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Forest Canopy | `#013126` | Page field, hero frame, dark sections and footer panel. |
| 1 | Linen | `#ede9e3` | Inset features panel, outcomes band and announcement bar. |
| 1 | Oat Paper | `#e7e0d7` | Closing call-to-action field around the footer. |
| 2 | Pine Panel | `#035748` | NEW badges and the footer newsletter box on Forest. |
| 3 | Mist White | `#f5fff9` | Member-story testimonial card on the jade stories field. |

## Elevation

- **Announcement Bar Halo:** `rgba(38, 54, 51, 0.12) 0px 0px 4px 4px`
- **Nav Card Edge:** `rgba(0, 0, 0, 0.2) 0px 0px 4px 0px`

## Imagery

Photography is the emotional core: candid, warm, often low-light family and patient moments (parents with children, midlife couples, a pregnant woman in sunlight), graded golden and slightly desaturated so skin tones glow against the green. Images are cropped tight to faces and hands, sit in 8px-radius cards or fill whole sections edge to edge, and carry a dark corner fade where white text sits on them. Product imagery is light and soft: stacked specialty chips, a dashed wireframe globe with country tags and chat-bubble icons sit inside gradient bento tiles. Decorative graphics are thin coloured curves ending in small dots, and outcome stats use thick gradient ring arcs on Ring Sand tracks. Customer logos appear in white on the dark marquee.

## Layout

The page is a stack of rounded sheets on a deep Forest Canopy field under a slim Linen announcement bar and a floating white 4px-radius nav card that slides away on scroll-down. The hero is a full-viewport photograph framed by 12px of Forest Canopy, with the headline, subtitle and two buttons in the lower-left third over thin line-and-dot curves. A centered 62px statement leads into four tall life-stage photo cards and three NEW service cards. A Linen panel inset with 12px corners holds a left headline, a right lead and a three-column bento grid of 8px tiles. A full-bleed photo gives way to a Linen outcomes band with 24px top corners and four ring stats split by hairlines. A split section pairs a headline and audience links with a tall photo; a logo marquee, a jade member-stories panel, an Oat Paper closing block under a giant soft circle and a Forest footer panel close the page. Sections sit 48px from the viewport edges with roughly 96px vertical rhythm.

## Agent Prompt Guide

Quick Color Reference:
- Forest Canopy: #013126 — hero frame, dark sections, footer, text on Linen
- Mint Signal: #58eda2 — primary buttons, outline borders, badge text, markers
- Linen: #ede9e3 — light inset panels and announcement bar
- Paper White: #ffffff — headings and body text on Forest Canopy
- Jade Fill: #028c74 — buttons on light sections
- Pine Panel: #035748 — badges and newsletter box
- Oat Paper: #e7e0d7 — closing call-to-action field
- Clinic Teal: #00856f — bold inline emphasis on Linen
- Seafoam Label: #71d1b5 — footer column headings
- Ring Sand: #e5ded4 — stat ring tracks
- Mist White: #f5fff9 — testimonial card
- Moss Ink: #263633 — navigation links
- Quote Charcoal: #222222 — testimonial quote text
- Quiet Gray: #616161 — testimonial byline
- Stories Radial: radial-gradient(circle at 50% 90%, rgba(78, 226, 157, 0.5), rgb(2, 140, 116) 40%, rgb(3, 87, 72)) — stories section field
- Lagoon Fade: linear-gradient(rgb(26, 169, 187), rgb(237, 233, 227)) — bento tiles
- Lime Aurora: linear-gradient(rgb(204, 255, 102), rgb(46, 218, 241)) — closing circle glow

Create a full-viewport photo hero framed by 12px of Forest Canopy #013126: a left-aligned Paper White Helvetica Now Display 76px/300 headline at 1.0 line-height ending in a 91px Ivar Display italic word, a 24px/400 subtitle at -0.48px tracking, and a Mint Signal #58eda2 4px-radius button beside a Mint outline button.
Create a row of four tall 8px-radius life-stage photo cards on Forest Canopy #013126, each with a dark corner fade, a coloured dot in a 9999px ring top-left, and a Paper White 24px/300 title over a 14px caption.
Create a Linen #ede9e3 panel inset into Forest Canopy with 12px corners: a 62px/300 headline with an Ivar Display italic phrase, a right-aligned 18px/400 lead, and a three-column bento grid of 8px tiles with 32px padding filled with photo, Forest Canopy and the Lagoon Fade gradient.
Create an outcomes band on Linen #ede9e3 with 24px top corners: four columns split by 1px rgba(34, 34, 34, 0.1) lines, each a Ring Sand #e5ded4 ring with a teal gradient arc around a 62px/300 Forest Canopy percentage and a 16px/300 caption.
Create a member-story section on the Stories Radial gradient with 24px corners: a centered 56px/300 Paper White headline with an Ivar Display italic word, a Mint Signal button, and a Mist White #f5fff9 8px card holding a 24px/400 Quote Charcoal #222222 quote at -0.48px tracking.

## Typography Philosophy

Every headline is a two-voice sentence. Helvetica Now Display carries the claim at a light 300 weight, 1.0 line-height and zero tracking, so even 76px type feels quiet and clinical. Then one emotive word or phrase switches to Ivar Display italic, set noticeably larger (91px against 76px, 69px against 62px) so it sinks onto the baseline like handwriting in a medical form. Body and UI text stays in the same sans at 400 or 500 with slight negative tracking (-0.36px at 18px, -0.48px at 24px). Never use bold for display; never set more than a phrase in the serif.

## Motion Philosophy

Motion is soft and slow. Durations cluster at 0.4s (69 occurrences), with 0.6s (15) and 0.3s (9) behind; easing is mostly plain ease (45) and ease-in (23). Most transitions change color (49), opacity (18), transform (16) and border-color (15): link and button tints, fading reveals, the audience-link rule filling with mint, and stat rings drawing their arcs on scroll. Headlines blur and fade in as sections arrive. Nothing bounces.

## Similar Brands

- **Hims & Hers** — Shares candid consumer-health photography of real people set against a restrained, editorial type system.
- **Calm** — Uses deep, saturated nature-toned fields with light sans headlines to make health feel unhurried.

## Quick Start

### CSS Custom Properties

```css
:root {
  /* Colors */
  --color-forest-canopy: #013126;
  --color-mint-signal: #58eda2;
  --color-linen: #ede9e3;
  --color-paper-white: #ffffff;
  --color-jade-fill: #028c74;
  --color-pine-panel: #035748;
  --color-oat-paper: #e7e0d7;
  --color-clinic-teal: #00856f;
  --color-seafoam-label: #71d1b5;
  --color-ring-sand: #e5ded4;
  --color-mist-white: #f5fff9;
  --color-moss-ink: #263633;
  --color-quote-charcoal: #222222;
  --color-quiet-gray: #616161;
  --color-stories-radial: #028c74;
  --gradient-stories-radial: radial-gradient(circle at 50% 90%, rgba(78, 226, 157, 0.5), rgb(2, 140, 116) 40%, rgb(3, 87, 72));
  --color-lagoon-fade: #1aa9bb;
  --gradient-lagoon-fade: linear-gradient(rgb(26, 169, 187), rgb(237, 233, 227));
  --color-lime-aurora: #ccff66;
  --gradient-lime-aurora: linear-gradient(rgb(204, 255, 102), rgb(46, 218, 241));

  /* Typography — Font Families */
  --font-helvetica-now-display: 'Helvetica Now Display', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ivar-display: 'Ivar Display', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-eyebrow: 14px;
  --leading-eyebrow: 1.5;
  --tracking-eyebrow: 0px;
  --text-footer-link: 14.08px;
  --leading-footer-link: 1.2;
  --tracking-footer-link: -0.32px;
  --text-body: 16px;
  --leading-body: 1.5;
  --tracking-body: 0px;
  --text-button: 18px;
  --leading-button: 1.5;
  --tracking-button: -0.36px;
  --text-lead: 18px;
  --leading-lead: 1.5;
  --tracking-lead: -0.36px;
  --text-card-title: 24px;
  --leading-card-title: 1.2;
  --tracking-card-title: 0px;
  --text-subtitle: 24px;
  --leading-subtitle: 1.5;
  --tracking-subtitle: -0.48px;
  --text-quote: 24px;
  --leading-quote: 1.3;
  --tracking-quote: -0.48px;
  --text-section-heading: 56px;
  --leading-section-heading: 1;
  --tracking-section-heading: 0px;
  --text-heading: 62px;
  --leading-heading: 1;
  --tracking-heading: 0px;
  --text-display: 76px;
  --leading-display: 1;
  --tracking-display: 0px;
  --text-display-accent: 91px;
  --leading-display-accent: 1;
  --tracking-display-accent: 0px;

  /* Typography — Weights */
  --font-weight-light: 300;
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Spacing */
  --spacing-unit: 4px;
  --spacing-4: 4px;
  --spacing-6: 6px;
  --spacing-8: 8px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-15: 15px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-30: 30px;
  --spacing-32: 32px;
  --spacing-48: 48px;
  --spacing-54: 54px;
  --spacing-64: 64px;
  --spacing-80: 80px;
  --spacing-96: 96px;

  /* Layout */
  --section-gap: 96px;
  --card-padding: 32px;
  --element-gap: 16px;

  /* Border Radius */
  --radius-md: 4px;
  --radius-md-2: 5px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-xl-2: 15px;
  --radius-3xl: 24px;
  --radius-full: 1600px;

  /* Named Radii */
  --radius-buttons: 4px;
  --radius-badges: 4px;
  --radius-cards: 8px;
  --radius-panels: 12px;
  --radius-sections: 24px;
  --radius-inputs: 0px;
  --radius-dots: 9999px;

  /* Shadows */
  --shadow-sm: rgba(38, 54, 51, 0.12) 0px 0px 4px 4px;
  --shadow-sm-2: rgba(0, 0, 0, 0.2) 0px 0px 4px 0px;

  /* Surfaces */
  --surface-forest-canopy: #013126;
  --surface-linen: #ede9e3;
  --surface-oat-paper: #e7e0d7;
  --surface-pine-panel: #035748;
  --surface-mist-white: #f5fff9;
}
```

### Tailwind v4

```css
@theme {
  /* Colors */
  --color-forest-canopy: #013126;
  --color-mint-signal: #58eda2;
  --color-linen: #ede9e3;
  --color-paper-white: #ffffff;
  --color-jade-fill: #028c74;
  --color-pine-panel: #035748;
  --color-oat-paper: #e7e0d7;
  --color-clinic-teal: #00856f;
  --color-seafoam-label: #71d1b5;
  --color-ring-sand: #e5ded4;
  --color-mist-white: #f5fff9;
  --color-moss-ink: #263633;
  --color-quote-charcoal: #222222;
  --color-quiet-gray: #616161;
  --color-stories-radial: #028c74;
  --color-lagoon-fade: #1aa9bb;
  --color-lime-aurora: #ccff66;

  /* Typography */
  --font-helvetica-now-display: 'Helvetica Now Display', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-ivar-display: 'Ivar Display', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Typography — Scale */
  --text-eyebrow: 14px;
  --leading-eyebrow: 1.5;
  --tracking-eyebrow: 0px;
  --text-footer-link: 14.08px;
  --leading-footer-link: 1.2;
  --tracking-footer-link: -0.32px;
  --text-body: 16px;
  --leading-body: 1.5;
  --tracking-body: 0px;
  --text-button: 18px;
  --leading-button: 1.5;
  --tracking-button: -0.36px;
  --text-lead: 18px;
  --leading-lead: 1.5;
  --tracking-lead: -0.36px;
  --text-card-title: 24px;
  --leading-card-title: 1.2;
  --tracking-card-title: 0px;
  --text-subtitle: 24px;
  --leading-subtitle: 1.5;
  --tracking-subtitle: -0.48px;
  --text-quote: 24px;
  --leading-quote: 1.3;
  --tracking-quote: -0.48px;
  --text-section-heading: 56px;
  --leading-section-heading: 1;
  --tracking-section-heading: 0px;
  --text-heading: 62px;
  --leading-heading: 1;
  --tracking-heading: 0px;
  --text-display: 76px;
  --leading-display: 1;
  --tracking-display: 0px;
  --text-display-accent: 91px;
  --leading-display-accent: 1;
  --tracking-display-accent: 0px;

  /* Spacing */
  --spacing-4: 4px;
  --spacing-6: 6px;
  --spacing-8: 8px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-15: 15px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-30: 30px;
  --spacing-32: 32px;
  --spacing-48: 48px;
  --spacing-54: 54px;
  --spacing-64: 64px;
  --spacing-80: 80px;
  --spacing-96: 96px;

  /* Border Radius */
  --radius-md: 4px;
  --radius-md-2: 5px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-xl-2: 15px;
  --radius-3xl: 24px;
  --radius-full: 1600px;

  /* Shadows */
  --shadow-sm: rgba(38, 54, 51, 0.12) 0px 0px 4px 4px;
  --shadow-sm-2: rgba(0, 0, 0, 0.2) 0px 0px 4px 0px;
}
```
