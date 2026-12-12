# AURELIA 3D Asset Integration Boundary & Provenance

## Current Asset Status

All `.glb` files in `public/models/` are **programmatically generated demonstration glTF 2.0 binary assets** produced by `scripts/generate-glb-assets.mjs`. They are genuine multi-mesh binary `.glb` files with vertex normals, bounding boxes, and named scene nodes—NOT flat 2D images and NOT claimed to be custom-sculpted high-jewellery CAD scans.

| Asset File | Role | Provenance |
|---|---|---|
| `aurelia-eternity-necklace.glb` | Hero 3D necklace & necklace products | Demonstration GLB (`generate-glb-assets.mjs`) |
| `ring-solitaire.glb` | Solitaire setting geometry | Demonstration GLB (`generate-glb-assets.mjs`) |
| `ring-halo.glb` | Halo setting + 16 micro-pavé stones | Demonstration GLB (`generate-glb-assets.mjs`) |
| `ring-three-stone.glb` | Three-stone bridge + side stones | Demonstration GLB (`generate-glb-assets.mjs`) |
| `ring-pave.glb` | Pavé shoulder band + crown basket | Demonstration GLB (`generate-glb-assets.mjs`) |
| `gem-round.glb` / `princess` / `oval` / `pear` / `emerald` | Center gemstone cut geometry | Demonstration GLB (`generate-glb-assets.mjs`) |
| `earring-drop.glb` | Articulated pear-drop earrings | Demonstration GLB (`generate-glb-assets.mjs`) |
| `bracelet-tennis.glb` | 26-link articulated tennis bracelet | Demonstration GLB (`generate-glb-assets.mjs`) |
| `bangle-sculpted.glb` | Architectural oval hinged bangle | Demonstration GLB (`generate-glb-assets.mjs`) |

## Replacing With Studio CAD / Sculpted GLBs

To upgrade any model to a bespoke CAD/Rhino/MatrixGold sculpted `.glb` without changing viewer or configurator code:

1. Export a Draco-compressed `.glb` (recommended < 2 MB per piece).
2. Preserve the node naming contract so `src/lib/3d/pbr-materials.ts` applies real-time metal and gemstone PBR materials automatically:
   - `Metal_Band`, `Metal_Setting`, `Metal_Collar`, `Metal_Prongs`: Any mesh whose name contains `Metal` receives the active metal `MeshPhysicalMaterial`.
   - `Gem_Center`: Receives the selected primary gemstone material (Diamond, Ruby, Emerald, Sapphire) with physical IOR and transmission.
   - `Gem_Halo`, `Gem_Accent`, `Gem_Pave`: Receives calibrated melee diamond refraction.
3. For configurable rings, align the center stone seat at local `(0, 1.05, 0)` or update `src/lib/3d/asset-manifest.ts`.
4. Optionally host production `.glb` files on Cloudinary CDN (`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`) and update `glbPath` in `src/lib/3d/asset-manifest.ts` or the Supabase `product_models` table.
