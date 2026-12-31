function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, message: "Requisição inválida." }, 400);
  }

  const placa = String(body?.placa || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

  if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placa)) {
    return json({
      success: false,
      message: "Placa inválida. Digite no formato ABC1D23."
    }, 400);
  }

  const token = env.FETCHBRASIL_TOKEN;
  if (!token) {
    return json({
      success: false,
      message: "Consulta temporariamente indisponível. A API ainda não foi configurada."
    }, 503);
  }

  try {
    const url = new URL("https://api.fetchbrasil.pro/");
    url.searchParams.set("token", token);
    url.searchParams.set("api", "placa_serpro");
    url.searchParams.set("query", placa);

    const upstream = await fetch(url.toString(), {
      method: "GET",
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(20000)
    });

    if (!upstream.ok) {
      console.error("FetchBrasil HTTP status:", upstream.status);
      return json({
        success: false,
        message: "Não foi possível concluir a consulta agora. Tente novamente."
      }, 502);
    }

    let raw;
    try {
      raw = await upstream.json();
    } catch {
      return json({
        success: false,
        message: "A API retornou uma resposta inválida."
      }, 502);
    }

    if (raw?.api_central?.success !== true || raw?.pesquisado !== true) {
      return json({
        success: false,
        message: "Nenhum dado foi encontrado para essa placa."
      }, 404);
    }

    const veiculo = {
      placa: raw.placa || placa,
      marcaModelo: raw.descricaoMarcaModelo || null,
      anoFabricacao: raw.anoFabricacao ?? null,
      anoModelo: raw.anoModelo ?? null,
      cor: raw.descricaoCor || null,
      combustivel: raw.descricaoCombustivel || null,
      municipio: raw.descricaoMunicipioEmplacamento || null,
      uf: raw.ufJurisdicao || null,
      situacao: raw.situacao || null,
      potencia: raw.potencia ?? null,
      cilindradas: raw.cilindradas ?? null
    };

    return json({ success: true, veiculo });
  } catch (error) {
    console.error("Falha na consulta FetchBrasil:", error?.name || "Error");
    const timeout = error?.name === "TimeoutError" || error?.name === "AbortError";
    return json({
      success: false,
      message: timeout
        ? "A consulta demorou mais que o esperado. Tente novamente."
        : "Erro ao consultar a placa. Tente novamente."
    }, timeout ? 504 : 502);
  }
}
