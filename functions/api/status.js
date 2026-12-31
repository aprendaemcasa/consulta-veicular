export function onRequestGet() {
  return Response.json(
    { status: "ok", service: "consulta-veicular" },
    { headers: { "cache-control": "no-store" } }
  );
}
