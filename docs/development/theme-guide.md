# Theme guide

The canonical MUI themes live in the `@wiley/mui-themes` package maintained in
the Design Tools repository. Make theme changes there, test and release a new
package version, then upgrade this project's dependency.

The consumer registry in `src/themes/index.ts` preserves the `wiley` and
`wiley2025` theme IDs by mapping them to the package's `classic` and `modern`
themes. Existing URLs and saved preferences use the consumer IDs. Sage is no
longer a theme; an invalid saved theme falls back to the page's default.

The root layout imports the package font CSS. Add metadata to the theme
switchers when introducing a new theme, and test switching and persistence in
light, dark, and system modes. See the project README for registry
authentication and deployment requirements.
