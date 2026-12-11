# 3D models from photos: the SDF method

A method for building a simple 3D model of an everyday object from your own photos, used to prepare objects for animations and printing. The toolkit that implemented it (`sdfkit`) lives in the private graphics-styles repository and is **not** part of this repository; this guide is the method and the lessons.

## Rights
Use only photos you took yourself. Do not publish photos, and do not publish a model that copies a specific product's protected design. A generic object (a classical guitar, a tenor trombone) described by measured dimensions is fine. Never commit reference photos here.

## Method
1. **Measure from the photo** with a ruler in the same plane, in millimetres, and say which sizes are estimates. With no ruler, scale from a known standard part and say so (a trombone bell of 8.5 in; a guitar's 650 mm scale length).
2. **Model parts as signed distance fields (SDF) in numpy:** rounded boxes, ellipses, tori, capsules, swept tubes, revolved profiles, smooth unions. A recognisable detail is a function with named constants.
3. **Export:** GDSII from z-slices 1 to 2 mm apart (marching squares; layer = part or material, datatype = slice), and STL from marching cubes at 0.4 to 0.75 mm, cleaned up. State honestly whether the STL is watertight.
4. **Preview from three views and look at them** before delivering.
5. **A three.js viewer** with a cut slider along x, y and z, wireframe, auto-rotate, preset views and part toggles. About 85 000 triangles is enough.

## Lessons
- **Slab seams:** when a large object is meshed in slabs, weld vertices with a KD-tree (tolerance 1e-4 voxel), drop only index-degenerate faces, and use a tiny iso offset (about 1.4e-3) so exact grid zeros do not make non-manifold edges.
- **Traced outlines are pixel-noisy:** smooth along arc length (sigma about 8 mm) and use exact point-to-segment distance. Raster distance transforms and nearest-sample distance give streaky normals.
- **Thin shells (2 to 3 mm) do not survive decimation** to viewer size: build viewer meshes as prisms. Quadric decimation can stall; remesh coarser first.
- **Thin things (strings, frets):** use exact swept tubes, not marching cubes.
- **Memory:** a 1 m hollow object at 0.5 mm runs out of memory (about 8 million triangles). Union at 0.75 mm and mesh parts finer.
- **Previews:** flat-shaded matplotlib images show false streaks with no depth buffer; ray-traced previews do not.
