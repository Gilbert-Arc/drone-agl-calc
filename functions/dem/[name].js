// Copernicus DEM GLO-30 (AWS 공개 버킷) 중계.
// 버킷이 브라우저 교차 출처 요청을 허용하지 않아서, 같은 주소에서 범위 요청을 그대로 넘겨 준다.
// 아무 주소나 넘기는 중계가 되지 않도록 한반도 근처 타일 이름만 받는다.
const TILE = /^Copernicus_DSM_COG_10_N(3[3-9])_00_E(12[4-9]|13[01])_00_DEM\.tif$/;
const BUCKET = "https://copernicus-dem-30m.s3.amazonaws.com";

export async function onRequest({ request, params }) {
  const name = params.name;
  if (!TILE.test(name)) return new Response("not allowed", { status: 404 });
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405 });
  }
  const headers = {};
  const range = request.headers.get("Range");
  if (range) headers.Range = range;
  const base = name.slice(0, -4);
  const up = await fetch(`${BUCKET}/${base}/${name}`, {
    method: request.method,
    headers,
    cf: { cacheEverything: true, cacheTtl: 604800 },
  });
  const out = new Response(up.body, up);
  out.headers.set("Access-Control-Allow-Origin", "*");
  out.headers.set("Access-Control-Expose-Headers", "Content-Range, Content-Length, Accept-Ranges");
  out.headers.set("Cache-Control", "public, max-age=604800");
  return out;
}
