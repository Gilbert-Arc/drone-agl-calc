# Drone AGL Calculator (드론 사진 AGL 계산기)

Live: https://drone-agl-calc.pages.dev

A browser tool that estimates how high above the ground (AGL) each drone photo was taken, from the photo's own metadata plus a terrain model. Built for Korean drone pilots who need to check flights against the 150 m height rule.

드론 사진 한 장 한 장이 땅에서 몇 m 높이에서 찍혔는지(AGL) 사진 정보와 지형 자료로 계산합니다.

## How it works

```
AGL = relative altitude (XMP drone-dji:RelativeAltitude)
    + (ground height at take-off point - ground height under the photo)
```

- Absolute (GPS/barometric MSL) altitude is not used, so its offsets drop out.
- Photos are read only inside the browser (XMP is searched in 4 MB chunks, DNG included). Nothing is uploaded.
- Terrain: Copernicus DEM GLO-30, read with geotiff.js and bilinear interpolation.
- `functions/dem/[name].js` is a small Cloudflare Pages Function that relays range requests to the public AWS bucket, because the bucket does not allow browser cross-origin requests. It only accepts tile names around the Korean peninsula (N33-39, E124-131), so it cannot be used as an open proxy.

## Accuracy check

Compared against 51 national control points in Chuncheon (published heights):

| Item | Result |
|---|---|
| GLO-30 point height RMSE | 3.01 m |
| Height difference between two points within 3 km (69 pairs) | RMSE 5.70 m |
| Same, forest areas | 6.06 m |

The default decision margin is 6 m (terrain 5.7 m combined with barometric drift). Results near 150 m are shown as "borderline", not as pass/fail.

## Layout

```
site/index.html          single-page app (Leaflet map, geotiff.js)
functions/dem/[name].js  DEM range-request relay
wrangler.toml            Cloudflare Pages config
```

Deploy: `wrangler pages deploy site --project-name=<your-project>`

## Data credits

Copernicus DEM GLO-30: © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA.
