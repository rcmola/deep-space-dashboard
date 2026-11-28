/**
 * Deep Space Dashboard — example floor plan layout (made-up demo home, 2 floors).
 *
 * Copy this file to /config/www/deep-space/deep-space-layout.js (or set the card option `layout_url`)
 * and replace the floor/area ids with the ids of your own HA floors and areas.
 * Floors and areas without an entry here are placed on an automatic grid.
 *
 * UNIT: ≈ 1 metre. x → right, y → down (top-down view).
 * FLOOR SCHEMA (vector plan):
 *   <floor_id>: {
 *     walls:    [[x1, y1, x2, y2, thickness], ...]
 *     doors:    [[x1, y1, x2, y2], ...]             door opening (hinge at x1,y1)
 *     windows:  [[x1, y1, x2, y2], ...]
 *     masses:   [[x, y, w, d], ...]                 solid area (shaft, outside the floor)
 *     rooms:    [{ area: '<HA area_id>' | null, name?: 'WC', poly: [[x,y], ...] }, ...]
 *                 area = null → part without an HA area: drawn but not clickable
 *     furniture:[{ kind, x, y, w, d, rot?, color? } | { kind, cx, cy, r, color? }, ...]
 *                 kind: table, chair, sofa, armchair, bed, desk, rug, cabinet, wardrobe, counter, sink,
 *                       stove, fridge, toilet, bath, stairs, tv, plant, lamp, sidetable
 *     devices:  { '<entity_id>': { x, y }, ... }    device icon position (otherwise automatic in its room)
 *     plan_image: { src, w, h }                     optional 2D background image (w,h in units; src relative to asset_base)
 *     render3d / render: { src, w, h, areas: {...} } optional 3D / 3D+ render images (areas in render pixels)
 *   }
 * Device positions can also be set by drag and drop in the Admin Panel (saved in the card config).
 */
window.DS_LAYOUT = {
  version: 3,
  floors: {
    ground_floor: {
      walls: [
        [0, 0, 10, 0, 0.2], [0, 0, 0, 8, 0.2], [10, 0, 10, 8, 0.2], [0, 8, 10, 8, 0.2],
        [6, 0, 6, 2.2, 0.12], [6, 3.3, 6, 5, 0.12], [0, 5, 2.5, 5, 0.12], [3.6, 5, 10, 5, 0.12],
        [7.5, 5, 7.5, 8, 0.12],
      ],
      doors: [[6, 2.2, 6, 3.3], [2.5, 5, 3.6, 5], [4.2, 8, 5.2, 8], [7.5, 6.2, 7.5, 7.1]],
      windows: [[0, 1, 0, 3.5], [2, 0, 5, 0], [10, 1, 10, 3.8], [7, 0, 9, 0]],
      masses: [],
      rooms: [
        { area: 'living_room', poly: [[0, 0], [6, 0], [6, 5], [0, 5]] },
        { area: 'kitchen', poly: [[6, 0], [10, 0], [10, 5], [6, 5]] },
        { area: 'hallway', poly: [[0, 5], [7.5, 5], [7.5, 8], [0, 8]] },
        { area: null, name: 'WC', poly: [[7.5, 5], [10, 5], [10, 8], [7.5, 8]] },
      ],
      furniture: [
        { kind: 'rug', x: 1.2, y: 1.2, w: 3.2, d: 2.4 },
        { kind: 'sofa', x: 1.0, y: 3.6, w: 3.4, d: 0.9 },
        { kind: 'armchair', x: 4.6, y: 1.6, w: 0.9, d: 0.9 },
        { kind: 'table', cx: 2.8, cy: 2.4, r: 0.5 },
        { kind: 'tv', x: 1.6, y: 0.15, w: 2.2, d: 0.35 },
        { kind: 'plant', cx: 0.5, cy: 0.5, r: 0.3 },
        { kind: 'lamp', cx: 5.5, cy: 4.5, r: 0.25 },
        { kind: 'counter', x: 6.15, y: 0.15, w: 3.7, d: 0.7 },
        { kind: 'counter', x: 9.15, y: 0.85, w: 0.7, d: 2.4 },
        { kind: 'sink', x: 7.2, y: 0.2, w: 0.9, d: 0.5 },
        { kind: 'stove', x: 8.4, y: 0.2, w: 0.7, d: 0.6 },
        { kind: 'fridge', x: 9.15, y: 3.4, w: 0.7, d: 0.75 },
        { kind: 'table', x: 6.8, y: 2.6, w: 1.6, d: 1.0 },
        { kind: 'chair', cx: 7.2, cy: 2.4, r: 0.2 }, { kind: 'chair', cx: 8.0, cy: 2.4, r: 0.2 },
        { kind: 'chair', cx: 7.2, cy: 3.8, r: 0.2 }, { kind: 'chair', cx: 8.0, cy: 3.8, r: 0.2 },
        { kind: 'stairs', x: 0.2, y: 5.2, w: 2.0, d: 1.0 },
        { kind: 'cabinet', x: 5.6, y: 5.2, w: 1.7, d: 0.4 },
        { kind: 'toilet', x: 9.2, y: 7.1, w: 0.55, d: 0.75 },
        { kind: 'sink', x: 8.0, y: 7.4, w: 0.6, d: 0.4 },
      ],
      devices: {},
    },
    upper_floor: {
      walls: [
        [0, 0, 10, 0, 0.2], [0, 0, 0, 8, 0.2], [10, 0, 10, 8, 0.2], [0, 8, 10, 8, 0.2],
        [5, 0, 5, 5, 0.12], [0, 5, 1.2, 5, 0.12], [2.2, 5, 6.8, 5, 0.12], [7.8, 5, 10, 5, 0.12],
        [6, 5, 6, 8, 0.12],
      ],
      doors: [[1.2, 5, 2.2, 5], [6.8, 5, 7.8, 5], [6, 6.6, 6, 7.5]],
      windows: [[1, 0, 4, 0], [6, 0, 9, 0], [0, 6, 0, 7.4], [10, 1.5, 10, 3.5]],
      masses: [],
      rooms: [
        { area: 'bedroom', poly: [[0, 0], [5, 0], [5, 5], [0, 5]] },
        { area: 'kids_room', poly: [[5, 0], [10, 0], [10, 5], [5, 5]] },
        { area: 'bathroom', poly: [[0, 5], [6, 5], [6, 8], [0, 8]] },
        { area: null, name: 'Landing', poly: [[6, 5], [10, 5], [10, 8], [6, 8]] },
      ],
      furniture: [
        { kind: 'bed', x: 1.2, y: 0.3, w: 2.0, d: 2.1 },
        { kind: 'sidetable', x: 0.6, y: 0.3, w: 0.5, d: 0.5 }, { kind: 'sidetable', x: 3.3, y: 0.3, w: 0.5, d: 0.5 },
        { kind: 'wardrobe', x: 0.2, y: 3.9, w: 2.4, d: 0.6 },
        { kind: 'rug', x: 1.0, y: 2.6, w: 2.6, d: 1.1 },
        { kind: 'bed', x: 8.6, y: 0.3, w: 1.2, d: 2.0 },
        { kind: 'desk', x: 5.3, y: 0.2, w: 1.6, d: 0.7 },
        { kind: 'chair', cx: 6.1, cy: 1.2, r: 0.22 },
        { kind: 'rug', x: 6.2, y: 2.4, w: 2.2, d: 1.6 },
        { kind: 'cabinet', x: 5.2, y: 4.3, w: 1.6, d: 0.5 },
        { kind: 'plant', cx: 9.5, cy: 4.5, r: 0.3 },
        { kind: 'bath', x: 0.2, y: 5.3, w: 1.0, d: 2.3 },
        { kind: 'sink', x: 3.0, y: 7.3, w: 1.2, d: 0.5 },
        { kind: 'toilet', x: 5.1, y: 7.0, w: 0.55, d: 0.75 },
        { kind: 'cabinet', x: 4.4, y: 5.2, w: 1.4, d: 0.4 },
        { kind: 'stairs', x: 7.8, y: 5.6, w: 2.0, d: 2.2 },
      ],
      devices: {},
    },
  },
};
