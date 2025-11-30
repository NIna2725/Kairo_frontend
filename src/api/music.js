import axios from "axios";

// Usamos un proxy CORS para evitar bloqueos del navegador
const DEEZER_BASE = "https://corsproxy.io/?https://api.deezer.com/search";

export async function buscarCancion(nombre) {
    console.log("Searching Deezer for:", nombre);
    try {
        const res = await axios.get(DEEZER_BASE, {
            params: {
                q: `track:"${nombre}"`
            }
        });

        console.log("Deezer Response:", res.data);

        // Buscar el primer resultado con preview
        const results = res.data.data || [];
        const bestMatch = results.find(track => track.preview) || results[0];

        if (!bestMatch) return null;

        // Mapear al formato que espera la app (similar a iTunes para no romper nada)
        return {
            trackId: bestMatch.id,
            trackName: bestMatch.title,
            artistName: bestMatch.artist.name,
            collectionName: bestMatch.album.title,
            artworkUrl100: bestMatch.album.cover_big, // Usamos cover_big para mejor calidad
            previewUrl: bestMatch.preview,
            releaseDate: null, // Deezer search no siempre trae fecha exacta aquí
            kind: 'song'
        };

    } catch (error) {
        console.error("Deezer API Error:", error);
        return null;
    }
}

export async function obtenerDetallesCancion(id) {
    try {
        // Para detalles usamos el endpoint de track directo
        const res = await axios.get(`https://corsproxy.io/?https://api.deezer.com/track/${id}`);
        const track = res.data;

        if (!track || track.error) return null;

        return {
            trackId: track.id,
            trackName: track.title,
            artistName: track.artist.name,
            collectionName: track.album.title,
            artworkUrl100: track.album.cover_big,
            previewUrl: track.preview,
            releaseDate: track.release_date,
            kind: 'song'
        };
    } catch (error) {
        console.error("Error fetching Deezer details:", error);
        return null;
    }
}
