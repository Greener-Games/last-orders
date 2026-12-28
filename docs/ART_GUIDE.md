# Pub sign art guide

Every pack is a pub, and every pub has one painted sign. The carousel puts signs side by side, so a sign that breaks the template stands out straight away. Follow this guide for every new pub.

## The template

All signs share one layout. Only the painting inside the frame changes.

| Element    | Rule                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------- |
| View       | Straight on and symmetrical. No perspective, no angle, no building or wall.                        |
| Background | Flat, plain dark bottle green, close to `#12352f` (the app's `snug` colour). No texture, no brick. |
| Bracket    | Symmetrical black wrought-iron scroll bracket across the top.                                      |
| Frame      | Dark weathered wooden frame with a thin gilt inner edge. Not an ornate gold frame.                 |
| Name plate | Blank weathered wooden plaque hanging below on two short chains. No text anywhere.                 |
| Painting   | Oil painting of the animal landlord in a warm, candlelit pub. Rich varnish, painterly brushwork.   |
| Size       | Sign fills the same area of the canvas as the existing signs.                                      |

## Generating a sign

Use Leonardo `nano-banana-2-lite` at 896 × 1200, quantity 1, prompt enhance off.

**Always pass an existing sign as an image reference**, for example `https://last-orders-4ebt.netlify.app/pubs/monkey-sign.webp`. A text prompt alone drifts: the magpie's first attempt came back angled, on a brick wall, in an ornate gold frame.

Prompt template (replace the part in braces only):

```text
Match the reference image exactly in layout, framing, camera angle, lighting and background: a straight-on, perfectly symmetrical traditional British pub sign on a flat plain dark bottle-green background, with a symmetrical black wrought-iron scroll bracket across the top, a dark weathered wooden frame with a thin gilt inner edge, and a blank weathered wooden name plaque hanging below on two short chains. Same size and position in the image as the reference. Replace only the painting inside the frame: {an anthropomorphic ANIMAL landlord/landlady, what they wear, their pose and expression, the drink or prop they hold}, warm candlelit pub interior behind. Oil painting, rich dark varnish, painterly brushwork. No brick wall, no building, no perspective angle, no text, no lettering.
```

Keep characters in the existing wardrobe: velvet, tweed, waistcoats, aprons. Adult pubs get the same treatment as the rest; the sign itself is never suggestive.

## Processing the image

Two files go in `public/pubs/`, named after the pack's `art` value:

| File               | How to make it                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| `<art>-sign.webp`  | The **whole** 896 × 1200 image resized to 600 × 804. Don't crop: cropping changes the sign's scale. |
| `<art>-paint.webp` | Crop to just the painting inside the gilt edge, then resize to 360 px wide (about 430–475 px tall). |

Save both as WebP at quality 82.

## Checklist

1. Put the new sign next to the existing ones and compare them before committing. Background, bracket, frame and name plate must match.
2. Add the `art` value to `ARTS` in `scripts/build-packs.mjs` and to `PubArt` in `src/engine/types.ts`.
3. Run `npm run content`. The build fails if either file is missing or the sign isn't 600 × 804.
