# Seed photo credits

The `icon-*.svg` files in this folder are real photos of auto parts (one per
category), sourced from Wikimedia Commons and embedded as a base64 JPEG
inside a thin SVG wrapper — this keeps the existing `/seed/icon-{slug}.svg`
URLs that are already stored on seeded products, so no database or seeder
code change was needed. They replace the auto-generated icon placeholders
that `PlaceholderImageGenerator` used to draw.

All source photos are freely licensed on Wikimedia Commons (public domain or
CC BY / CC BY-SA — see each file's description page for the exact license
and photographer credit before using these outside of this local demo).

| Category        | Source file (Wikimedia Commons)                                                                                   |
|------------------|---------------------------------------------------------------------------------------------------------------------|
| engine           | File:Alfa Romeo - 6C - Engine Block.jpg                                                                             |
| braking-system   | File:Toyota TF103 Front Brake Disc 01.JPG                                                                           |
| electrical       | File:Car alternator on a workbench surrounded by various auto parts in a garage setting.jpg                         |
| suspension       | File:KW Variant 1-3 Coilover.jpg                                                                                    |
| cooling-system   | File:Honda VTR250 2009 Engine Radiator.JPG                                                                          |
| filters          | File:Engine oil filter.JPG                                                                                          |
| ignition         | File:Spark Plug 20180205 110413.jpg                                                                                 |
| lighting         | File:" 13 - ITALY - Alfa Romeo headlight assembly - projector black headlamp xenon - Giulietta 2013.jpg             |
| transmission     | File:Toothed rubber timing belt.jpg                                                                                 |
| steering         | File:Power steering rack.jpg                                                                                        |

If real per-product photography becomes available later, upload it through
the admin panel (Products → image upload) — uploaded images take priority
over these category seed photos via `ProductService.getPrimaryImage`.
