# F-86 Sabre Throttle · 3D assembly guide

[**Open the interactive guide**](https://robgrady.github.io/f86-throttle/) · [Try a screw placement](https://robgrady.github.io/f86-throttle/#s176) · [Printable 20-page PDF](https://robgrady.github.io/f86-throttle/F-86-Assembly-Guide.pdf) · [Standalone HTML for offline use](https://robgrady.github.io/f86-throttle/F-86-3D-Assembly.html)

An independent guide for people who already have the printed parts and components for the AuthentiKit F-86 Sabre Throttle v1.0. It breaks the build into 241 steps with 3D views, color-coded wires, individual screw placements and 20 illustrated reference sheets.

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

Open `site/dist/F-86-3D-Assembly.html` for the self-contained version. GitHub Actions publishes `site/dist/` on pushes to main. The online guide loads illustrations as needed and fetches the PDF only when opened. The standalone HTML includes both the pictures and the PDF. Save that HTML file before going offline.

The viewer is in `site/app.js` and `site/frame.html`. The illustrated instructions use `site/guide.js`, `site/guide.css` and `site/guide-data.mjs`. The figure and paragraph positions in `site/data/pages.json` use 612 × 792 PDF points from the top left. Update those positions and the matching page images if the printable guide changes. The compressed scene descriptions are in `site/data/steps.json.gz`. Each step has a local camera, part placements, target points and a reference to its location on the throttle. The indexed display meshes are in `site/data/meshes.json`. Use the original AuthentiKit download for printing.

## Attribution

Adapted from AuthentiKit F-86 Throttle Quadrant v1.0. Original CAD © Phil “Shep” Shepherd and Phil Hulme (ACDs). Original documentation and diagrams by Phil Shepherd. Print batch documentation by Clauridsen. AuthentiKit is a trademark of Phil Hulme.

This personal, noncommercial adaptation adds rewritten steps, new 3D assembly views, animated placement arrows, simplified hardware, a redrawn wiring table and bench sheets. Shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See the original [license](LICENSE) and [credits](CREDITS.txt). Three.js and fflate retain their MIT licenses in the guide’s software credits.
