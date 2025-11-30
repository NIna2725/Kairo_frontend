import axios from "axios";
import { TMDB_KEY, TMDB_BASE } from "./config";

// Buscar película por título
export async function buscarPelicula(nombre) {
    const res = await axios.get(`${TMDB_BASE}/search/movie`, {
        params: {
            api_key: TMDB_KEY,
            query: nombre,
            language: 'es-ES'
        }
    });

    return res.data.results?.[0] || null;
}

// Buscar serie por título
export async function buscarSerie(nombre) {
    const res = await axios.get(`${TMDB_BASE}/search/tv`, {
        params: {
            api_key: TMDB_KEY,
            query: nombre,
            language: 'es-ES'
        }
    });

    return res.data.results?.[0] || null;
}

// Obtener detalles de película por ID
export async function obtenerDetallesPelicula(id) {
    try {
        const res = await axios.get(`${TMDB_BASE}/movie/${id}`, {
            params: {
                api_key: TMDB_KEY,
                language: 'es-ES'
            }
        });
        return res.data;
    } catch (error) {
        return null;
    }
}

// Obtener detalles de serie por ID
export async function obtenerDetallesSerie(id) {
    try {
        const res = await axios.get(`${TMDB_BASE}/tv/${id}`, {
            params: {
                api_key: TMDB_KEY,
                language: 'es-ES'
            }
        });
        return res.data;
    } catch (error) {
        return null;
    }
}

// Obtener trailer de película o serie
export async function obtenerTrailer(id, tipo) {
    try {
        const endpoint = tipo === 'serie' ? 'tv' : 'movie';
        const res = await axios.get(`${TMDB_BASE}/${endpoint}/${id}/videos`, {
            params: {
                api_key: TMDB_KEY,
                language: 'es-ES' // Intentar primero en español
            }
        });

        let video = res.data.results?.find(v => v.site === 'YouTube' && v.type === 'Trailer');

        // Si no hay en español, intentar en inglés (fallback)
        if (!video) {
            const resEn = await axios.get(`${TMDB_BASE}/${endpoint}/${id}/videos`, {
                params: {
                    api_key: TMDB_KEY,
                    language: 'en-US'
                }
            });
            video = resEn.data.results?.find(v => v.site === 'YouTube' && v.type === 'Trailer');
        }

        return video ? `https://www.youtube.com/embed/${video.key}` : null;
    } catch (error) {
        console.error("Error fetching trailer:", error);
        return null;
    }
}
