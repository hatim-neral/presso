# PRESSO product shots: Gemini prompt pack

The reference images are in `brand/gemini-refs/`:

| File | What it gives Gemini |
|---|---|
| `1-bottle.jpg` | the real bottle shape and gold cap |
| `2-label.png` | the sticker laid flat |
| `3-jigger.jpg` | the real steel jigger |
| `4-logo-black.png` | the mark to laser-etch on the jigger |

**How to run it**

1. Generate **Shot 0** first and pick the best result. It becomes your master bottle.
2. For every other shot, attach the master packshot as the bottle reference instead of the phone photo. That keeps the bottle and label consistent across all shots.
3. Upload the images in the order the prompt lists them, because each prompt refers to them as "image 1", "image 2" and so on.

---

## Shot 0: master packshot (do this first)

**Attach:** `1-bottle.jpg`, `2-label.png`

> Create a photorealistic studio product photograph of the glass bottle from image 1, wearing the label from image 2.
>
> **Bottle:** keep the exact shape from image 1: a tall clear glass bottle that tapers in a straight line from a wide base to a narrow neck, with a ribbed gold aluminium screw cap. It has no pump and no dispenser. It's filled with dark espresso concentrate up to the shoulder, with a thin ring of tan crema at the surface.
>
> **Label:** image 2 is the label laid flat. Wrap it around the lower two-thirds of the bottle, with the front panel facing the camera: the cream PRESSO wordmark on the dark topographic band, with "Espresso Concentrate" below it. The label follows the bottle's taper smoothly, with no creases. Keep every word, colour and contour line exactly as in image 2. Don't add or change any text.
>
> **Set:** a seamless warm cream backdrop, one large softbox from the upper left, a clean vertical highlight down the edge of the glass, and a soft contact shadow under the base. Eye level, 100 mm lens, everything sharp. Portrait, 4:5.

---

## Shot 1: splash hero (website and reels)

**Attach:** master packshot

> Use the bottle in image 1 exactly as it is: same shape, gold cap and label, with the PRESSO front panel readable. Tilt it about 15° to the left so it floats in mid-air. Behind it, a frozen splash of espresso bursts out diagonally: glossy dark-brown liquid that turns amber where it thins, with droplets and thin strands flying off. The backdrop is a smooth gradient, deep espresso brown at the top, through burnt orange, to cream at the bottom. High-speed flash look: crisp edges and specular highlights on the glass and liquid. The bottle has no pump. Portrait, 4:5. Make a second version at 9:16 with extra space above the bottle for a headline.

---

## Shot 2: the pour

**Attach:** master packshot, `3-jigger.jpg`, `4-logo-black.png`

> A hand pours PRESSO from the bottle in image 1 into the stainless steel double jigger from image 2. The jigger is held over a short glass of milk and ice on a pale stone kitchen counter. A thin, glossy stream of dark espresso runs from the bottle's neck into the jigger's larger cup, with a little tan crema forming. The wordmark from image 3 is laser-etched in matte black on the side of the larger cup, facing the camera, curving slightly with the cone. Soft morning window light from the left. Shallow depth of field, focused on the jigger rim; the bottle's label stays readable but slightly soft. Natural, editorial, not staged. Portrait, 4:5.

---

## Shot 3: jigger close-up (the etching)

**Attach:** `3-jigger.jpg`, `4-logo-black.png`, master packshot

> A macro product photograph of the stainless steel double jigger from image 1: brushed finish, the larger cone on top and the smaller cone below. The PRESSO wordmark from image 2 is laser-etched on the side of the larger cup in matte black, centred, wrapping slightly with the cone. Keep the letterforms exactly as in image 2. The larger cup is filled to the brim with espresso concentrate and a thin tan crema. It stands on a warm cream surface, with the base of the bottle from image 3 out of focus behind it. One soft key light, with a long highlight running down the steel. Square, 1:1.

---

## Shot 4: the mix (iced latte)

**Attach:** master packshot, `3-jigger.jpg`, `4-logo-black.png`

> A tall clear glass of cold milk over ice, shot at a 30° angle from above. Espresso concentrate has just been tipped in from the steel jigger in image 2, which is held at the top of the frame with its black laser-etched PRESSO mark from image 3 visible. Dark ribbons of coffee swirl down through the white milk, with tiny bubbles caught on the ice. The bottle from image 1 stands behind, out of focus, label facing the camera. Bright, fresh daylight on a cream surface. Portrait, 4:5.

---

## Shot 5: kitchen counter (wide banner)

**Attach:** master packshot, `3-jigger.jpg`, `4-logo-black.png`

> A wide editorial photograph of a sunlit kitchen counter in the morning. On the counter: the PRESSO bottle from image 1 with its label facing the camera, the steel jigger from image 2 (black etched mark from image 3 visible) and a finished iced latte in a short glass, with a little espresso spilled on the stone. Warm natural light from a window on the right and long soft shadows. Calm, lived-in, premium. Leave clear empty space on the left third for text. Landscape, 16:9.

---

## Fix-it follow-ups (paste into the same chat)

- **The label text changed:** "The label text is wrong. Re-render with the label matching image 2 exactly: same words, same layout, same colours. Change nothing else."
- **A pump appeared:** "Remove the pump. The bottle closes with the ribbed gold screw cap from image 1 only."
- **The shape drifted:** "The bottle shape changed. It must be a straight-sided cone that tapers from the base to the neck, exactly as in image 1."
- **The etching is wrong:** "Make the jigger logo match image 3 letter for letter, laser-etched in flat matte black. No colour, no embossing."
- **Small text is garbled:** this is normal for small print. Use the shot anyway, and the real label can be laid over it afterwards.
