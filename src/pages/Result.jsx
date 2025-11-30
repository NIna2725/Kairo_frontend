import { useLocation } from "react-router-dom";
import { parseResult } from "../utils/parseResult";
import { buscarPelicula, buscarSerie } from "../api/tmdb";
import { buscarCancion } from "../api/music";
import { useEffect, useState, useContext } from "react";
import PageTransition from "../components/PageTransition";
import "../styles/CardPro.css";
import { AuthContext } from "../context/AuthContext";
import { api } from "../api/axiosConfig";
import { toast } from "react-toastify";
import "./Result.css";

function Result() {
    const location = useLocation();
    const resultText = location.state?.data || "";
    const originalQuery = location.state?.query || "";

    const manualType = location.state?.manualType;

    // Si viene manualType, lo usamos. Si no, parseamos el resultado.
    const parsed = manualType ? { tipo: manualType, titulo: originalQuery } : parseResult(resultText);

    let initialTitulo = parsed.titulo;

    if (initialTitulo && (initialTitulo.includes("No se encontro") || initialTitulo.includes("coincidencia"))) {
        initialTitulo = originalQuery || "tu búsqueda";
    } else if (!initialTitulo) {
        initialTitulo = originalQuery || "tu búsqueda";
    }

    // Fallback final por si acaso
    if (!initialTitulo || initialTitulo.trim() === "") {
        initialTitulo = "tu búsqueda";
    }

    const [tipo, setTipo] = useState(manualType || parsed.tipo);
    const [titulo, setTitulo] = useState(initialTitulo);

    const [info, setInfo] = useState(null);
    const { token, userId } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);

    const preloadedDetails = location.state?.details;

    const [playing, setPlaying] = useState(false);
    const [mediaUrl, setMediaUrl] = useState(null);
    const [mediaType, setMediaType] = useState(null); // 'video' or 'audio'

    useEffect(() => {
        async function cargar() {
            // Si ya tenemos los detalles (viniendo de favoritos), los usamos directamente
            if (preloadedDetails) {
                console.log("Using preloaded details:", preloadedDetails);
                setInfo(preloadedDetails);
                setLoading(false);
                return;
            }

            console.log("Searching for:", { tipo, titulo });

            setLoading(true);
            let data = null;

            try {
                if (tipo === "pelicula") {
                    data = await buscarPelicula(titulo);
                } else if (tipo === "serie") {
                    data = await buscarSerie(titulo);
                } else if (tipo === "cancion") {
                    data = await buscarCancion(titulo);
                }

                console.log("Search result:", data);
                setInfo(data);
            } catch (error) {
                console.error("Search error:", error);
                toast.error("Error buscando información");
            } finally {
                setLoading(false);
            }
        }

        if (titulo) {
            cargar();
        } else {
            setLoading(false);
        }
    }, [tipo, titulo, preloadedDetails]);

    const agregarFavorito = async () => {
        if (!info) return;
        try {
            await api.post("/favoritos/add", {
                usuarioId: userId,
                contenidoId: info.id || info.trackId || 0,
                tipo: tipo,
                titulo: info.title || info.name || info.trackName
            }, {
                headers: { Authorization: "Bearer " + token }
            });

            toast.success("Añadido a favoritos ⭐");
        } catch (error) {
            if (error.response && error.response.status === 409) {
                toast.info("Este contenido ya estaba en favoritos");
            } else {
                toast.error("Error al agregar a favoritos");
            }
        }
    };

    const handlePlay = async () => {
        if (!info) return;

        let url = null;
        let type = 'video';

        try {
            if (tipo === 'cancion') {
                url = info.previewUrl;
                type = 'audio';
            } else {
                // Buscar trailer en TMDB
                const { obtenerTrailer } = await import("../api/tmdb");
                url = await obtenerTrailer(info.id, tipo);
            }

            if (url) {
                setMediaUrl(url);
                setMediaType(type);
                setPlaying(true);

                // Guardar en historial
                await api.post("/historial/add", {
                    usuarioId: userId,
                    textoBuscado: info.title || info.name || info.trackName,
                    tipo: tipo
                }, { headers: { Authorization: "Bearer " + token } });

                toast.success(`Reproduciendo ${tipo}... ▶️`);
            } else {
                toast.warning("No se encontró contenido reproducible 😔");
            }
        } catch (e) {
            console.error(e);
            toast.error("Error al iniciar reproducción");
        }
    };

    if (loading) return <div className="loading-container"><p>Cargando información...</p></div>;

    if (!info) return (
        <PageTransition>
            <div className="result-container">
                <div className="card-pro error-card">
                    <h2>No se encontraron resultados</h2>
                    <p>No pudimos encontrar nada para "{titulo}" en <strong>{tipo}s</strong>.</p>

                    <div className="retry-section" style={{ marginTop: '20px' }}>
                        <p style={{ marginBottom: '10px', fontSize: '0.9rem', opacity: 0.8 }}>¿Quizás buscabas otra cosa?</p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            {tipo !== 'cancion' && (
                                <button className="fav-btn" style={{ background: '#1DB954' }} onClick={() => setTipo('cancion')}>
                                    Buscar en Música 🎵
                                </button>
                            )}
                            {tipo !== 'serie' && (
                                <button className="fav-btn" style={{ background: '#E50914' }} onClick={() => setTipo('serie')}>
                                    Buscar en Series 📺
                                </button>
                            )}
                            {tipo !== 'pelicula' && (
                                <button className="fav-btn" style={{ background: '#222' }} onClick={() => setTipo('pelicula')}>
                                    Buscar en Películas 🎬
                                </button>
                            )}
                        </div>
                    </div>

                    <button className="fav-btn" onClick={() => window.history.back()} style={{ marginTop: '30px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)' }}>
                        Volver al inicio
                    </button>
                </div>
            </div>
        </PageTransition>
    );

    return (
        <PageTransition>
            <div className="result-container">
                {playing && (
                    <div className="player-overlay" onClick={() => setPlaying(false)}>
                        <div className="player-content" onClick={e => e.stopPropagation()}>
                            <button className="close-btn" onClick={() => setPlaying(false)}>✕</button>

                            {mediaType === 'video' ? (
                                <iframe
                                    src={`${mediaUrl}?autoplay=1`}
                                    title="Trailer"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                            ) : (
                                <div className="audio-player">
                                    <img src={info.artworkUrl100?.replace('100x100', '300x300')} alt="cover" className="audio-cover" />
                                    <audio controls autoPlay src={mediaUrl} className="audio-control"></audio>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="card-pro">

                    {/* Imagen TMDB */}
                    {info.poster_path && (
                        <img
                            src={`https://image.tmdb.org/t/p/w500${info.poster_path}`}
                            alt="poster"
                            className="card-img"
                        />
                    )}

                    {/* Imagen iTunes */}
                    {info.artworkUrl100 && (
                        <img
                            src={info.artworkUrl100.replace('100x100', '600x600')}
                            alt="album"
                            className="card-img"
                        />
                    )}

                    {/* Título */}
                    <h2 className="card-title">
                        {info.title || info.name || info.trackName}
                    </h2>

                    {/* Subtítulo (Año) */}
                    <p className="card-subtitle">
                        {info.release_date?.slice(0, 4) ||
                            info.first_air_date?.slice(0, 4) ||
                            info.releaseDate?.slice(0, 4)}
                    </p>

                    {/* Descripción */}
                    <p className="card-description">
                        {info.overview || info.longDescription || "Sin descripción disponible"}
                    </p>

                    {/* Botones de Acción */}
                    <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                        <button
                            className="fav-btn"
                            onClick={handlePlay}
                            style={{ flex: 1, background: '#1DB954' }} // Color Spotify/Play
                        >
                            ▶ Reproducir
                        </button>

                        <button className="fav-btn" onClick={agregarFavorito} style={{ flex: 1 }}>
                            ⭐ Favoritos
                        </button>
                    </div>

                </div>
            </div>
        </PageTransition>
    );
}

export default Result;
