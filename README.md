# F-86 Sabre Throttle · 3D assembly guide

[**Open the interactive guide**](https://robgrady.github.io/f86-throttle/) · [Try a screw placement](https://robgrady.github.io/f86-throttle/#s176) · [Printable 20-page PDF](https://robgrady.github.io/f86-throttle/F-86-Assembly-Guide.pdf) · [Standalone HTML for offline use](https://robgrady.github.io/f86-throttle/F-86-3D-Assembly.html)

**This is an independent assembly aid only.** The 3D guide, printable sheets and poster are unofficial. Use them alongside the [original AuthentiKit F-86 Sabre Throttle project and instructions](https://download.authentikit.org/filebase/index.php?file/83-f-86-sabre-throttle/). If anything differs, stop and check AuthentiKit’s instructions and wiring diagram before continuing.

**Thank you to the [AuthentiKit](https://authentikit.org/) team.** We’re grateful for the hours you spent designing, testing and documenting this throttle. Sharing the files and instructions makes it possible for the rest of us to build one at home.

This guide is for builders who already have the printed parts and components for version 1.0. It covers 241 steps with 3D views, color-coded wires, individual screw placements and 20 illustrated reference sheets.

## See the whole throttle

[**Explore the 3D exploded view**](https://robgrady.github.io/f86-throttle/#exploded) · [**Print the 36 × 24 inch poster**](https://robgrady.github.io/f86-throttle/F-86-Exploded-Poster.pdf)

Choose **See all parts** (**All parts** on a phone) from any step. The arrow at the top left takes you back to that step.

- Drag the slider between **Assembled**, **Open case** and **All parts**. Press Play to watch the throttle come apart or go back together. Drag the model to turn it and pinch or scroll to zoom.
- Tap a group heading to zoom in. Tap a piece or screw to open its step. **Find a part** lets you highlight a piece by name, screw code, step or wire ID. **Fit all** brings the whole drawing back.
- Tap a wire or choose **Trace wires**. Both ends stay labeled while you turn the model. **Cut**, **Fit** and **Connect** open the relevant instructions.
- Use **Poster PDF** for one landscape sheet. Blue numbers indicate steps and orange numbers indicate screw steps. Tap a piece in the PDF to open its step online. The two QR codes open the original AuthentiKit project and this interactive guide. The sheet also scales down to 18 × 12 inches at 50%.

The drawing covers 195 installed items, including 47 printed pieces, 86 screws, 14 ferrules and 18 individual wires. Each assembly uses one throttle strip. The poster shows the three-click strip. Choose **Smooth** at [step 156](https://robgrady.github.io/f86-throttle/#s156) to see the alternative in 3D. Tools, spare pieces and the external hub are excluded. Small items are enlarged.

**Before cutting W18**, use 15 cm for the black jumper from post B to H7 slot 1. This follows page 30 of the original assembly instructions and the 205 cm black-wire total. The kit wiring drawing shows 10 cm. Socket positions follow the kit drawing with the opening left, counting from the bottom. Check [step 201](https://robgrady.github.io/f86-throttle/#s201) before wiring.

## Read each step beside the animation

The picture or chart updates when you tap **Next**. The PDF is optional. Try [connecting the left sensor wire](https://robgrady.github.io/f86-throttle/#s26) or [finding the correct socket slot](https://robgrady.github.io/f86-throttle/#s209).

- Tap the picture or **Instructions** to see the full page. The orange outline shows the matching instruction or chart entry. Several 3D steps can share one printed instruction.
- For a screw, tap **Screw chart** to highlight its head and size on page 20. Use a ruler to measure screws. If you print the chart, choose actual size and check its 50 mm line.
- **Open PDF** opens this guide's illustrated pages in a separate tab. If your PDF viewer starts at the cover, use the page number on the Instructions button.
- On small screens, tap **More ↓** or scroll the instructions to see the rest of a step.

## Original AuthentiKit project

- [F-86 Sabre Throttle on AuthentiKit Downloads](https://download.authentikit.org/filebase/index.php?file/83-f-86-sabre-throttle/) has the original printable parts, wiring diagram, parts list, screw inventory and instructions. Sign-in may be required to download the kit.
- [AuthentiKit’s release announcement](https://download.authentikit.org/forum/index.php?thread/277-17-december-2026-weekly-dev-update-f86-throttle-released/) introduces the throttle and its controls.
- [AuthentiKit.org](https://authentikit.org/) is the project homepage.

## At the bench

1. Open the guide in a WebGL 2 browser. If you have already cut the felt, wires and tubes, [begin with the first sensor](https://robgrady.github.io/f86-throttle/#s16).
2. Follow the orange ring on the whole throttle. The camera moves to your work area. Look for the arrow ending at the opening.
3. Press **Play** to see the part move or use the slider to stop partway. **Replay zoom** repeats the camera move. **Whole step** shows all the pieces in this step. Drag to turn the model and pinch or scroll to zoom.
4. Use **All steps** to jump to a section. Bookmark the current address to keep your place. With reduced motion enabled, the guide uses two still views until you choose Replay zoom.

Work with an adult. Adults handle magnets, cutting, wiring and electrical tests. Keep USB unplugged during assembly. Keep loose magnets away from children and pets. Use the screw chart and compare the real pieces with the kit drawings before tightening.

The models show reconstructed positions based on the printed parts and assembly illustrations. Hardware, flexible parts and wire paths are simplified. Some wires disappear between steps to keep the view clear. The guide has been checked in a browser. Physical fit and electrical operation remain unverified.

## Build locally

Use Node.js 22 or newer and npm. From the repository root, run the following commands.

```sh
cd site
npm ci --ignore-scripts --no-audit --no-fund
npm run build
```

Open `site/dist/F-86-3D-Assembly.html` for the self-contained version. GitHub Actions publishes `site/dist/` on pushes to main. The online guide loads illustrations as needed and loads each PDF when opened. The standalone HTML includes the pictures, the guide PDF and the poster. Save that HTML file before going offline.

The viewer is in `site/app.js` and `site/frame.html`. The illustrated instructions use `site/guide.js`, `site/guide.css` and `site/guide-data.mjs`. The figure and paragraph positions in `site/data/pages.json` use 612 × 792 PDF points from the top left. Update those positions and the matching page images if the printable guide changes. The compressed scene descriptions are in `site/data/steps.json.gz`. Each step has a local camera, part placements, target points and a reference to its location on the throttle. The indexed display meshes are in `site/data/meshes.json`. Use the original AuthentiKit download for printing.

### Poster sources and browser checks

The exploded viewer and poster share the positions and wiring in `site/exploded-data.mjs` and the 3D geometry in `site/exploded-scene.js`. The ready-to-print PDF is checked in so routine builds need no browser or font installation. To regenerate it, run the following from `site/` after the initial build. Provide the static Inter Regular, SemiBold and Bold and Barlow Condensed Bold and ExtraBold TTF files in `FONT_DIR` (defaults to `/Library/Fonts`). Use a Python environment with ReportLab and Pillow. Set `CHROME_BIN` to an existing Chrome executable or use Playwright Chromium.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tools/render-poster.mjs
python3 tools/poster.py
npm run build
node tools/test-exploded.mjs
```

The optional browser test checks all 195 selection targets, traces every wire, switches the strip, tries the mobile controls and opens the embedded offline poster. Pass a published base URL ending in a slash to test a deployment.

## Attribution

Adapted from AuthentiKit F-86 Throttle Quadrant v1.0. Original CAD © Phil “Shep” Shepherd and Phil Hulme (ACDs). Original documentation and diagrams by Phil Shepherd. Print batch documentation by Clauridsen. AuthentiKit is a trademark of Phil Hulme.

This personal, noncommercial adaptation adds rewritten steps, new 3D assembly views, animated placement arrows, simplified hardware, a redrawn wiring table and bench sheets. Shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See the original [license](LICENSE) and [credits](CREDITS.txt). Three.js and fflate retain their MIT licenses in the guide’s software credits.
