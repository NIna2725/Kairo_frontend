export function parseResult(data) {
    // El backend devuelve { resultado: "...", contexto: "..." }
    // A veces "resultado" es lo que buscamos, a veces es "Encontrada" y el título está en "contexto"

    let text = data?.resultado || data?.reconocimiento || (typeof data === 'string' ? data : "") || "";
    let contexto = data?.contexto || "";

    // Si el resultado es genérico, intentamos sacar el título del contexto
    // Ejemplo Contexto: "Pelicula reconocida: The Matrix ( 1999 )"
    if (text === "Encontrada" && contexto) {
        // Intentar extraer después de ": " y antes de "("
        const match = contexto.match(/: (.*?) \(/);
        if (match && match[1]) {
            text = match[1];
        } else {
            // Si no coincide el formato exacto, usamos todo el contexto o una parte
            text = contexto.replace("Pelicula reconocida: ", "").replace("Serie reconocida: ", "").replace("Cancion reconocida: ", "");
        }
    }

    let tipo = "pelicula"; // Default
    let titulo = text;

    const lower = text.toLowerCase();
    const lowerContext = contexto.toLowerCase();

    // Lógica de detección de intención (mirando también el contexto)
    if (lower.includes("cancion") || lowerContext.includes("cancion") || lower.includes("track") || lower.includes("musica") || lower.includes("reproduciendo") || lower.includes("spotify")) {
        tipo = "cancion";
    } else if (lower.includes("serie") || lowerContext.includes("serie") || lower.includes("capitulo") || lower.includes("temporada")) {
        tipo = "serie";
    } else {
        tipo = "pelicula";
    }

    // Limpieza básica del título
    titulo = titulo.replace(/quiero ver|ver|buscar|reproducir|escuchar|reproduce|busca|en spotify|en netflix|la pelicula|la serie|la cancion/gi, "").trim();

    // Limpieza de paréntesis de año si vienen en el texto (ej: "The Matrix (1999)")
    titulo = titulo.replace(/\(\s*\d{4}\s*\)/, "").trim();

    // Si quedó vacío, usar el texto original limpio
    if (!titulo) {
        titulo = text.replace(/[^a-zA-Z0-9 ]/g, "").trim();
    }

    return { tipo, titulo };
}
