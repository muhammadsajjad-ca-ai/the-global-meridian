# The Global Meridian: brand guide

## Core
- **Name:** The Global Meridian. Short form: *Global Meridian*. Never "TGM" in public copy.
- **Tagline:** *The world, explained clearly.*
- **Mission:** Help busy people understand world events and the people behind them: clear, sourced, fair, and without jargon.
- **Promise to readers:** Clarity over noise. Always sourced. Human-reviewed. Fair to everyone.
- **Why "Meridian":** a meridian is the line that connects the poles, passing through every latitude. It links the whole world, and it is the reference line navigators use to find their way.

## Logo
| File | Use |
|---|---|
| `logo-horizontal.svg` / `png/logo-horizontal-1600.png` | Default, on light backgrounds |
| `logo-horizontal-white.svg` / `png/logo-horizontal-white-1600.png` | On navy or photos |
| `logo-stacked.svg` / `png/logo-stacked-1200.png` | Square spaces, print |
| `logo-mark.svg` / `png/logo-mark-1024.png` | Favicon, app icon, small spaces |
| `logo-mark-white.svg` | Mark on dark backgrounds |

**The mark:** a globe whose gold meridian line runs pole to pole, topped by a small north marker. It stands for *orientation*: we help you find your way through the news.

**Rules:**
- Keep clear space around the logo equal to the height of the north marker × 2.
- Minimum size: mark 16 px; horizontal logo 120 px wide.
- Don't recolour, stretch, rotate or add effects, and don't place it on busy photos without the navy panel.

## Colours
| Name | Hex | Use |
|---|---|---|
| Meridian Navy | `#0B1F3A` | Primary: header bar, headlines, buttons |
| Navy 700 | `#16325C` | Hover states, links |
| Meridian Gold | `#D4A23A` | Accent: logo meridian, underlines, highlights (not for small text on white) |
| Gold Dark | `#8A6414` | Small gold text on white (passes contrast) |
| Paper | `#FAF8F3` | Page background |
| Ink | `#111827` | Body text |
| Breaking Red | `#B42318` | Breaking news and corrections only |

Category accents: World `#1D4ED8` · Politics `#B42318` · Celebrities `#A21CAF` · Sports `#047857` · Business `#8A6414` · Technology `#0E7490` · Entertainment `#C2410C` · Science `#4338CA`.

## Typography
- **Headlines:** Georgia (serif, bold). Classic newspaper authority, and it loads instantly because it is built into every device.
- **Body and interface:** the system sans-serif (Segoe UI / San Francisco / Roboto).
- **Kickers and labels:** uppercase, bold, letter-spaced.

## Voice
- **Clear:** short sentences, everyday words. "Interest rates went up", not "monetary tightening was effected".
- **Calm:** no outrage, no hype, no exclamation marks.
- **Fair:** describe, don't judge. Give every side's position in their own terms.
- **Useful:** every story answers "why does this matter to me?"
- **Headline formula:** *Who/what + did what + why it matters*. Example: "Central bank raises rates to slow rising prices".

## Social media kit (`brand/social/`)
| File | Platform |
|---|---|
| `profile-avatar-800.png` | Profile picture everywhere |
| `youtube-banner-2560x1440.png` | YouTube channel art |
| `x-header-1500x500.png` | X / Twitter header |
| `facebook-cover-1640x624.png` | Facebook page cover |
| `linkedin-banner-1584x396.png` | LinkedIn page banner |
| `instagram-post-1080.png` | Instagram / Threads launch post |

**Handles to reserve (check availability):** `@theglobalmeridian` on X, Instagram, Threads, TikTok, YouTube, Facebook, LinkedIn, Bluesky and WhatsApp Channels. If it's taken, use `@globalmeridian` or `@globalmeridiannews`, and keep the same handle everywhere.

**Short bio (≤160 chars):**
> The world, explained clearly. Global news, politics, business, tech, science, sport and the people shaping them. Sourced and human-reviewed.

**Long boilerplate (About sections, press):**
> The Global Meridian is an independent, English-language news site that explains world events and the people behind them in plain language. Every story links to its sources and is reviewed by a human editor before publication. Our promise is simple: the world, explained clearly.

## Regenerating assets
All assets come from one script. Change a colour or shape in `scripts/brand/build-brand.mjs`, then run `npm run brand`.
