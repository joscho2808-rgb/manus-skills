"""Split the theater flyer into an empty background plate and text layers.

The flyer only exists as a flat 1280x720 JPEG. To animate it while keeping
its exact look, each text block is lifted out (alpha from its difference to
an inpainted plate) and saved as a full-canvas RGBA PNG, so the layers can be
stacked at 0,0 and composite back to the original.

Usage: python3 scripts/split_flyer.py <flyer.jpg> <out_dir>
"""

import os
import sys

import cv2
import numpy as np

SRC, OUT = sys.argv[1], sys.argv[2]
SCALE = 1.5  # work at 1920x1080

# Boxes in original 1280x720 pixels: (x0, y0, x1, y1)
LAYERS = {
    "logo": [(66, 18, 252, 222)],
    "kicker": [(296, 72, 972, 124)],
    "sub": [(378, 120, 906, 162)],
    "line1": [(258, 186, 1046, 254)],
    "besten": [(286, 256, 962, 388)],
    "freundes": [(210, 380, 1010, 512)],
    "date": [(150, 588, 455, 676)],
    "divider1": [(482, 590, 498, 684)],
    "place": [(530, 586, 930, 686)],
    "divider2": [(982, 590, 998, 684)],
}
THRESH = {"logo": 0.55, "freundes": 0.40}


def main():
    os.makedirs(OUT, exist_ok=True)
    img = cv2.imread(SRC)
    img = cv2.resize(img, None, fx=SCALE, fy=SCALE, interpolation=cv2.INTER_LANCZOS4)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    v = hsv[..., 2].astype(np.float32) / 255

    boxes = {}
    mask = np.zeros(v.shape, np.uint8)
    for name, rects in LAYERS.items():
        m = np.zeros(v.shape, np.uint8)
        for x0, y0, x1, y1 in rects:
            x0, y0, x1, y1 = (int(c * SCALE) for c in (x0, y0, x1, y1))
            sub = (v[y0:y1, x0:x1] > THRESH.get(name, 0.42)).astype(np.uint8)
            m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], sub)
        m = cv2.dilate(m, np.ones((7, 7), np.uint8))
        boxes[name] = m
        mask = np.maximum(mask, m)

    plate = cv2.inpaint(img, mask * 255, 11, cv2.INPAINT_TELEA)
    # Soften the filled areas so inpainting streaks do not show.
    blurred = cv2.GaussianBlur(plate, (0, 0), 6)
    soft = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 5)[..., None]
    plate = (plate * (1 - soft) + blurred * soft).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT, "plate.jpg"), plate, [cv2.IMWRITE_JPEG_QUALITY, 94])

    diff = np.abs(img.astype(np.float32) - plate.astype(np.float32)).max(-1) / 255
    for name, m in boxes.items():
        region = cv2.dilate(m, np.ones((9, 9), np.uint8)).astype(np.float32)
        region = cv2.GaussianBlur(region, (0, 0), 2)
        alpha = np.clip(diff * 3.2, 0, 1) * region
        rgba = np.dstack([img, (alpha * 255).astype(np.uint8)])
        cv2.imwrite(os.path.join(OUT, f"{name}.png"), rgba)
        print(name, int(alpha.sum()))


if __name__ == "__main__":
    main()
