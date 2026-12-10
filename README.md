# Next.js + Material-UI Demo Project

This is a comprehensive [Next.js](https://nextjs.org) project showcasing Material-UI (MUI) components, theming, and design system implementations. The project includes multiple demo pages, Storybook integration, and custom theme switching capabilities.

## Repository Information

This project uses three Git remotes. **`origin` (`sallen-wiley/next.js-test`) is primary** — it owns day-to-day development and Vercel hosting. The other remotes mirror `main` only.

| Remote | Repository | Role |
| --- | --- | --- |
| `origin` | [`sallen-wiley/next.js-test`](https://github.com/sallen-wiley/next.js-test) | **Primary** — development + Vercel |
| `wiley` | [`wiley/pp-ux-tooling`](https://github.com/wiley/pp-ux-tooling) | Wiley org publish mirror (`main` only) |
| `rarebush` | [`rarebush/ux-tooling`](https://github.com/rarebush/ux-tooling) | Backup mirror (`main` only) |

**Required sync rules:**

1. Keep `main` at the **same commit** on `origin`, `wiley`, and `rarebush`.
2. Keep `origin/preview` **never behind** `main` (fast-forward and push after every `main` update).
3. Do **not** keep a `preview` branch on `wiley` or `rarebush`.

### Git Configuration

```bash
# View configured remotes
git remote -v

# After landing work on main: sync all remotes, then refresh preview
git push origin main
git push wiley main
git push rarebush main
git branch -f preview main
git push origin preview
```

Full branch, remote, and hosting rules: **[Git remotes and deployment](docs/development/git-remotes-and-deployment.md)**.
## Features

- **Material-UI v9**: Latest version with emotion styling
- **Multiple Themes**: Seven shared themes with dynamic switching
- **Light/Dark Mode**: Full color mode support across all themes
- **Supabase Integration**: PostgreSQL database with authentication and RBAC (configurable)
- **Custom Components**: Reusable UI components with theme-aware styling
- **Storybook Integration**: Component documentation and testing
- **Typography Demo**: Comprehensive font and typography showcase
- **Kitchen Sink**: Complete component library examples
- **Figma Integration**: Code Connect for design-to-code workflow

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── admin/              # Admin tools and dashboards
│   ├── auth/               # Authentication pages
│   ├── debug/              # System diagnostics and debugging
│   ├── experiments/        # Experimental features
│   │   ├── notifications/  # Notification system experiments
│   ├── palette-generator/ # HSV color palette generator
│   │   └── workflow-builder/  # Workflow builder experiments
│   ├── kitchen-sink/       # Component showcase
│   ├── onboarding-demos/   # User onboarding flows
│   ├── reset-password/     # Password reset flow
│   ├── reviewer-dashboard/ # Reviewer invitation system
│   └── woaa/              # Custom demo page
├── components/            # Reusable components
│   ├── app/               # App-level components (headers, FAB)
│   ├── auth/              # Authentication components
│   ├── mui/               # MUI component wrappers
│   ├── product/           # Product-specific components (logos)
│   └── tokens/            # Design token stories
├── contexts/              # React contexts (theme, logo, header)
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities (Supabase client, RBAC)
├── services/              # Data services
├── themes/                # Consumer theme registry and MUI type extensions
├── types/                 # TypeScript type definitions
└── utils/                 # Helper utilities
database/                  # Supabase SQL schemas and migrations
docs/                      # Comprehensive documentation
```

## VS Code Workspace Personalization

For a personalized development environment in VS Code, refer to `project.code-workspace` in the project root. This file contains recommended tasks, settings, and extension suggestions tailored for Storybook, Material-UI, and Next.js workflows. You can further customize your workspace by editing this file to match your preferences.

## Getting Started

1. Authenticate to the internal GitHub Packages registry with a classic token
   authorized for `read:packages` and organization SSO, then install dependencies:

```powershell
$env:NODE_AUTH_TOKEN = "<your authorized token>"
npm ci
```

Never commit the token. Vercel must provide `NODE_AUTH_TOKEN` as a secret
environment variable at build time. The shared `@wiley/mui-themes` package
provides the themes and fonts; the existing `wiley` and `wiley2025` theme IDs
map to its `classic` and `modern` themes. Sage is no longer a theme.
The server renders the default theme first; saved or URL-selected themes are
applied after hydration to avoid mismatches.

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) to see the application

4. Run Storybook for component development:

```bash
npm run storybook
```

Open [http://localhost:6006](http://localhost:6006) to view the Storybook interface.

To check direct theme URL navigation, start the development server and run:

```powershell
$env:PLAYWRIGHT_BROWSER_CHANNEL = "msedge"
node scripts\test-appearance-url.mjs
```

The test uses an isolated browser. Set `APPEARANCE_TEST_URL` to test a server
at a different address, or omit `PLAYWRIGHT_BROWSER_CHANNEL` to use Playwright's
installed Chromium.

To check theme switching on a populated reviewer dashboard, run:

```powershell
node scripts\test-reviewer-theme-switching.mjs
```

This uses the same browser and server options above. It requires the development
server's `NEXT_PUBLIC_SUPABASE_URL` in the environment or `.env.local`/`.env`,
but mocks the session and all Supabase requests; no real account or data is used.
It verifies the Phenom page default and switching all themes in light/dark mode.

To check every app page for runtime exceptions and browser console errors, start
the development server and run:

```powershell
$env:PLAYWRIGHT_BROWSER_CHANNEL = "msedge"
npm run test:routes
```

Set `ROUTE_TEST_URL` to test a server at a different URL.
Each route uses an isolated browser context so React's warning deduplication
cannot hide the same invalid prop warning on another page. Dynamic route
parameters use `sample`; this smoke check does not replace authenticated or
populated-data interaction tests.

MUI v9 styling uses `sx` rather than legacy system props. Keep existing layout
and typography values when migrating and merge them into any existing `sx`.
Component customizations use `slotProps`, including `input` for TextField
adornments and `paper` for Select menu paper. Autocomplete chip customization
uses `renderValue` with `getItemProps`.

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint for code quality
- `npm run storybook` - Start Storybook development server
- `npm run build-storybook` - Build Storybook for production
- `npm run chromatic` - Deploy to Chromatic for visual testing

### Image Pipeline Scripts

- `npm run images:build` - Build optimized images from source assets into `public/images/generated`
- `npm run images:clean` - Remove generated image derivatives and reset the generated folder

The image build step runs automatically before `npm run dev` and `npm run build`.

## Image Asset Workflow

Use a source-first workflow:

- Place high-resolution source assets in `assets/images/source/` (commit these)
- Generated, optimized runtime assets are written to `public/images/generated/` (do not commit these)
- Use `next/image` and point at generated paths (or use the generated manifest)

The build script currently:

- Converts supported raster formats (`.jpg`, `.jpeg`, `.png`, `.tif`, `.tiff`, `.webp`) to optimized `.webp`
- Auto-rotates based on EXIF metadata
- Resizes large images down to a max width of `2560px` without enlarging smaller images
- Writes `public/images/generated/manifest.json` with `src`, `width`, and `height` metadata for each source asset

Example usage with the generated manifest:

```tsx
import Image from "next/image";
import imageManifest from "@/../public/images/generated/manifest.json";

const hero = imageManifest["home/hero.jpg"];

<Image
  src={hero.src}
  width={hero.width}
  height={hero.height}
  alt="Hero"
  priority
/>;
```

## Key Technologies

- **Next.js 15.3.6** - React framework with App Router
- **React 19** - Latest React with concurrent features
- **Material-UI v7.1** - React component library with custom theming
- **Emotion** - CSS-in-JS styling engine
- **TypeScript** - Type-safe development with strict mode
- **Supabase** - Authentication, RBAC, and PostgreSQL database
- **Storybook 9** - Component development and documentation
- **Chromatic** - Visual testing and review
- **Figma Code Connect** - Design-to-code integration
- **D3.js** - Data visualization for palette tools

## Theme System

The project includes a sophisticated theming system with:

- **Dynamic theme switching** via FloatingActionButton (FAB)
- **6 Brand Themes**: Default, Sage, Research Exchange, Wiley, Wiley2025, Phenom
- **Light/Dark/System Mode**: Full color mode support for all themes
- **Custom color palettes** with extended black and white variants
- **Custom typography scales** per theme with web font integration
- **Logo switching** with independent runtime controls
- **Consistent design tokens** exposed via Storybook stories

### URL Appearance Presets

Theme, color mode, and logo can be shared through URL query parameters:

- `theme=<themeId>`
- `mode=<light|dark|system>`
- `logo=<tenantId>`

Example:

`/reviewer-dashboard?theme=phenom&mode=dark&logo=wiley2025`

Behavior rules:

- URL appearance params take precedence over page-level forced theme defaults and saved local storage values.
- Appearance params are preserved through in-app navigation while active.
- Invalid appearance param values are ignored and removed from the URL.

Use standard MUI tokens across themes: `background.default` or `background.paper`
for surfaces, `color="secondary"` for secondary buttons, and `color="default"`
for unaccented chips. The custom `palette.neutral` color is not supported.

## Development Workflow

1. **Component Development**: Use Storybook to develop and test components in isolation
2. **Visual Testing**: Chromatic integration for visual regression testing
3. **Design Integration**: Figma Code Connect for maintaining design-code consistency
4. **Type Safety**: Full TypeScript coverage for reliable development

## Demo Pages

- `/` - Main landing page with featured tools and demo links
- `/kitchen-sink` - Complete MUI component library showcase
- `/palette-generator` - Public HSV color palette generator with guest local drafts and signed-in cloud library
- `/experiments/workflow-builder` - Workflow builder experiments
- `/experiments/notifications/admin` - Notification administration
- `/experiments/notifications/history` - Notification history
- `/experiments/notifications/preferences` - Notification preferences
- `/onboarding-demos` - User onboarding workflow examples
- `/woaa` - WOAA demo implementation
- `/reviewer-dashboard` - Reviewer invitation management system
- `/admin` - Administrative tools and role management
- `/debug` - System diagnostics and connection testing

## Learn More

### Documentation

#### Canonical Docs (Day-To-Day Order)

1. **[Setup Guide](SETUP_GUIDE.md)** - Start here for local setup and day-to-day run workflow
2. **[Database SQL Scripts](database/README.md)** - Migration order, RLS model, and operational queries
3. **[Schema Exports](database/schema-exports/README.md)** - Current schema export workflow and JSON metadata format
4. **[Reviewer Ingestion Scripts](database/reviewer-ingestion/README.md)** - JSON ingestion, cleanup, and schema export tooling
5. **[RoleGuard Usage](docs/ROLEGUARD_USAGE.md)** - Role-based UI access patterns in the app
6. **[Theme Guide](docs/development/theme-guide.md)** - Theme development and customization workflow
7. **[Storybook Guide](docs/development/storybook-guide.md)** - Component development and story authoring workflow
8. **[Figma Code Connect Runbook](docs/development/figma-code-connect-runbook.md)** - Reliable one-component MCP workflow
9. **[Using Figma designs with Code Connect](docs/development/figma-code-connect-usage.md)** - Selecting React or RPM mappings in Dev Mode and Figma MCP
10. **[Git remotes and deployment](docs/development/git-remotes-and-deployment.md)** - Primary/mirror remotes, `main`/`preview` sync rules, Vercel hosts

#### Additional References

- **[Setup Guide](SETUP_GUIDE.md)** - Complete setup and development workflow
- **[Documentation Hub](docs/README.md)** - Comprehensive documentation index
- **[Database SQL Scripts](database/README.md)** - Migration order, RLS model, and operational queries
- **[Schema Exports](database/schema-exports/README.md)** - Current schema export workflow and JSON metadata format
- **[RoleGuard Usage](docs/ROLEGUARD_USAGE.md)** - Role-based UI access patterns in the app
- **[Theme Development](docs/development/theme-guide.md)** - Theme creation and customization
- **[Storybook Guide](docs/development/storybook-guide.md)** - Component development workflow
- **[Figma Code Connect Runbook](docs/development/figma-code-connect-runbook.md)** - Property-first MCP flow, resume checklist, and reliable publish process
- **[Using Figma designs with Code Connect](docs/development/figma-code-connect-usage.md)** - Selecting the right mapping in Dev Mode or through Figma MCP, including the RPM label
- **[Git remotes and deployment](docs/development/git-remotes-and-deployment.md)** - Three-remote sync, preview never behind main, Vercel production/preview hosts

### Technologies

- [Next.js Documentation](https://nextjs.org/docs) - Learn about Next.js features and API
- [Material-UI Documentation](https://mui.com/) - Comprehensive MUI component guide
- [Storybook Documentation](https://storybook.js.org/docs) - Component development best practices
- [Emotion Documentation](https://emotion.sh/docs) - CSS-in-JS styling guide

## Deployment

Vercel is connected to the **primary** remote (`sallen-wiley/next.js-test` / `origin`):

| Branch | Vercel environment | URL |
| --- | --- | --- |
| `main` | Production | [https://ux.wileytests.com](https://ux.wileytests.com) |
| `preview` | Preview | [https://ppux2025.vercel.app](https://ppux2025.vercel.app) |

Pushes to `wiley` or `rarebush` do not drive these deployments. See **[Git remotes and deployment](docs/development/git-remotes-and-deployment.md)** for the required sync sequence.

## Contributing

1. Prefer committing on `main`; use short-lived feature branches only when needed
2. Make your changes and test thoroughly
3. Test with Storybook (`npm run storybook`) and the development server (`npm run dev`)
4. Commit your changes with clear, descriptive commit messages
5. Sync remotes and keep `preview` current:
   ```bash
   git push origin main
   git push wiley main
   git push rarebush main
   git branch -f preview main
   git push origin preview
   ```
## Documentation

- **[Main Documentation Hub](docs/README.md)** - Organized guides for setup, development, and components
- **[Archive](docs/archive/README.md)** - Historical documentation from completed features

## License

This project is for demonstration purposes and internal development.
