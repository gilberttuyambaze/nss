# Shadcn-UI Template Usage Instructions

## technology stack

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

All shadcn/ui components have been downloaded under `@/components/ui`.

## File Structure

- `index.html` - HTML entry point
- `vite.config.ts` - Vite configuration file
- `tailwind.config.js` - Tailwind CSS configuration file
- `package.json` - NPM dependencies and scripts
- `src/app.tsx` - Root component of the project
- `src/main.tsx` - Project entry point
- `src/index.css` - Existing CSS configuration

## Components

- All shadcn/ui components are pre-downloaded and available at `@/components/ui`

## Styling

- Add global styles to `src/index.css` or create new CSS files as needed
- Use Tailwind classes for styling components

## Development

- Import components from `@/components/ui` in your React components
- Customize the UI by modifying the Tailwind configuration

## Note

The `@/` path alias points to the `src/` directory

# Commands

**Install Dependencies**

```shell
pnpm i
```

**Start Preview**

```shell
pnpm run dev
```

**To build**

```shell
pnpm run build
```
# NSS website

## Campus map tiles

The public campus map lazy-loads Leaflet and opens in Esri World Imagery satellite tiles by default. It also provides Satellite + labels and OpenStreetMap street-map options. No map API key or billing account is required.

Review the providers’ current terms before changing usage or traffic levels: [Esri terms](https://www.esri.com/en-us/legal/terms/full-master-agreement) and [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/). Tile URLs are centralized in `src/components/CampusMap.tsx`.
