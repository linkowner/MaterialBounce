# MaterialBounce

MaterialBounce is the source repository for **Material 3 Live**, a cosmetic theme for LiquidBounce. It restyles the client menus, ClickGUI, and HUD. The Marketplace build and this source use the same in-client ID: `material3-live`.

## Build

Target client: LiquidBounce Nextgen 0.43.1 (`43a2a7e`) on Minecraft 26.3. The build and browser UI checks use that version's theme interface.

With Node.js 22 installed, run:

```sh
npm ci
npm run check
npm run build
```

The theme is built into `dist/`. For a local installation, open the themes folder using `.client theme browse`, then install the built folder as `material3-live`. Restart Minecraft normally when updating an existing copy.

## Credits and license

- Based on the [LiquidBounce default theme](https://github.com/CCBlueX/LiquidBounce) by CCBlueX.
- Uses Google's [Material Web](https://github.com/material-components/material-web) and Material Design 3. [Tinted](https://liquidbounce.net/resources/877) was a layout reference.
- See [DESIGN-SOURCES.md](DESIGN-SOURCES.md) for the design and build references.

This is an independent project, not affiliated with CCBlueX, Google, or Mojang. See [LICENSE](LICENSE), [LICENSES](LICENSES/), and [asset notices](public/licenses/).
