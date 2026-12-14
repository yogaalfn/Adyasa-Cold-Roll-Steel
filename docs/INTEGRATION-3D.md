# SketchUp → GLB → Three.js integration guide

Phase 3–4 deliberately ships **no final SketchUp model and no Three.js scene**. The
site already contains the slots, data fields and fallbacks a later phase needs. This
guide describes how to fill them without changing any engineering data.

## 1. Slots already in the site

| Slot | Path | Used on |
|------|------|---------|
| Static plant model | `models/plant-overview.glb` | Plant Design (*Open 3D model* button) and Virtual Plant |
| Plan poster / fallback image | `assets/images/plant-plan.webp` | Shown before the model loads and when WebGL is unavailable |
| Animated walkthrough model (optional) | `models/plant-animated.glb` | Virtual Plant |
| Renders | `assets/images/render-aerial.webp`, `render-hall.webp`, `render-qp.webp` | Plant Design rendering slots |
| Tour stops | `data/tour-stops.json` (+ `.js`) | Virtual Plant |
| Equipment register | `data/equipment.json` (+ `.js`) | Process, Plant Design, Engineering and Virtual Plant |

## 2. Modelling rules in SketchUp

1. **Units: metres.** Set *Model Info → Units → Decimal, metres* before you start.
2. **Origin.** Put the origin at the south-west corner of the site boundary, at
   finished floor level. Write the convention into the model's *Model Info* notes.
3. **Axes.** SketchUp uses Z-up. The glTF exporter converts to the glTF Y-up
   convention, so do not rotate the model by hand. Align the red axis with east and the
   green axis with north **only after** the team confirms the site orientation. Until
   then, record "orientation unconfirmed".
4. **Scale.** Build at 1:1 from the approved layout drawing. Do not scale components to
   "look right". If a dimension is unknown, use a clearly named placeholder block and
   list it in the model notes.
5. **Naming.** Name every equipment group or component with its **equipment ID** from
   `data/equipment.json`, for example `cpl.pickling-tank` or `qp.salt-bath`. Use the ID,
   not the printed tag: tags repeat across areas (ST-101 is both the HRC warehouse and
   the side trimmer, and HE-105 appears twice).
6. **Tags/layers.** Use one tag per plant area, matching `areas[].id` in
   `equipment.json`: hrc, cpl, ctcm, ecl, qp, fin, dispatch, utilities.
7. **Performance budget.**
   - Aim for under 300k triangles and a GLB under 15 MB for the overview model.
   - Purge unused components and materials.
   - Use simple PBR materials and avoid photographic textures.
8. **Version.** Every export carries a version, for example
   `plant-overview_v0.3_2027-02-10.glb`. Record the version, scale and units in the
   table in §6 and in the caption shown on the page.

## 3. Export checklist (GLB)

- [ ] Exported as **binary glTF (.glb)**, glTF 2.0.
- [ ] Units are metres. In the viewer, one known dimension, such as the coil OD of
      2.0 m or a building bay, measures correctly.
- [ ] The origin and axes follow §2. The model opens upright, not lying on its side.
- [ ] Every equipment node name matches an `equipment.json` ID. The validator in §5
      reports no unknown or missing names.
- [ ] No hidden geometry, cameras or lights are left over from SketchUp scenes.
- [ ] The file size is within budget. Optionally compress with
      `gltf-transform optimize in.glb out.glb --compress draco`.
- [ ] `assets/images/plant-plan.webp` exported from the same version, top view,
      about 2000 px wide.
- [ ] The caption states "Concept model, not to scale until the layout is approved"
      (or the approved scale) and the version.

## 4. Filling the tour stops

Each entry in `data/tour-stops.json → stops[]` already has:

| Field | Meaning | Filled now? |
|-------|---------|-------------|
| `id`, `order` | Stable stop key and sequence | yes |
| `area`, `equipment_id`, `tag` | Links to the equipment register and the PFD tag | yes |
| `caption` | Text shown at the stop (from the process data) | yes |
| `stage_link` | Deep link to the Process page stage | yes |
| `node_name` | Name of the GLB node to highlight. Normally equals `equipment_id` | **null, fill after export** |
| `camera_position` | `[x, y, z]` in metres, glTF Y-up, where the camera sits | **null** |
| `look_at` | `[x, y, z]` in metres, the camera target | **null** |

Workflow:

1. Load the GLB in the viewer and add a temporary debug key (for example `C`) to log the
   current camera position and target.
2. Copy the values into `tour-stops.json`.
3. Regenerate `tour-stops.js` with `python3 tools/build_process_data.py <master.json>`,
   or edit both files identically.
4. Keep captions and links sourced from the data. Do not type engineering numbers into
   the tour.

## 5. Three.js loading pattern (later phase)

- **Load only on user action.** The *Open 3D model* button (`#open3d` on Plant Design, currently disabled; enable it when the GLB exists) imports Three.js and the GLB
  on click. The page itself stays light, and the 2D tour and zoning diagram remain the
  default.
- **Vendor locally.** Copy `three.module.min.js`, `GLTFLoader.js`, `OrbitControls.js`
  and (if used) `DRACOLoader` plus its decoder into `assets/vendor/three/`, with the
  MIT licence. No CDN, so the site stays offline-capable.
- **ES modules need HTTP.** Browsers block module imports from `file://`. Keep the 2D
  fallback for file:// viewing and test the 3D view with `python3 -m http.server` or on
  GitHub Pages.
- **Capability check.** `virtual-plant/index.html` already tests WebGL. If WebGL is
  missing, or the GLB fails to load, show the plan poster and the 2D tour, with a
  one-line message.
- **Respect reduced motion.** Fly between stops only when
  `prefers-reduced-motion` is not set. Otherwise jump between stops.
- **Accessibility.**
  - The canvas gets `role="img"` and an `aria-label`.
  - Every stop caption is also rendered as HTML text.
  - Prev / Next stay keyboard buttons.
- **Validation script (suggested).** After loading, list `scene.getObjectByName(id)` for
  every `equipment.json` ID and every `tour-stops.json` `node_name`, and log any
  missing names to the console during development.

Minimal sketch, not yet in the repository:

```js
document.getElementById("open3d").addEventListener("click", async () => {
  const THREE = await import("../assets/vendor/three/three.module.min.js");
  const { GLTFLoader } = await import("../assets/vendor/three/GLTFLoader.js");
  const gltf = await new GLTFLoader().loadAsync("../models/plant-overview.glb");
  // add gltf.scene to a scene, then use ADYASA_TOUR.stops[i].camera_position / look_at
});
```

## 6. Model version log

| Version | Date | File | Units | Scale basis | Orientation | Notes |
|---------|------|------|-------|-------------|-------------|-------|
| — | — | not yet exported | m | layout pending | unconfirmed | — |
