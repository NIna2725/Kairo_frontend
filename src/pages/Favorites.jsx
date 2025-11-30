import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";
import { LoadingContext } from "../context/LoadingContext";
import { toast } from "react-toastify";
import PageTransition from "../components/PageTransition";
import { obtenerDetallesPelicula, obtenerDetallesSerie } from "../api/tmdb";
import { obtenerDetallesCancion } from "../api/music";
import "../styles/CardPro.css";
import "./Favorites.css";

function Favorites() {

    const { token, userId } = useContext(AuthContext);
    const { showLoading, hideLoading } = useContext(LoadingContext);
    const [favoritos, setFavoritos] = useState([]);
    const navigate = useNavigate();

    const cargarFavoritos = async () => {
        showLoading();
        try {
            const res = await api.get(`/favoritos/${userId}`, {
                headers: { Authorization: "Bearer " + token }
            });

            const favsBasicos = res.data;

            // Enriquecer con datos de APIs externas
            const favsEnriquecidos = await Promise.all(favsBasicos.map(async (fav) => {
                let detalles = null;
                try {
                    if (fav.tipo === "pelicula") {
                        detalles = await obtenerDetallesPelicula(fav.contenidoId);
                    } else if (fav.tipo === "serie") {
                        detalles = await obtenerDetallesSerie(fav.contenidoId);
                    } else if (fav.tipo === "cancion") {
                        detalles = await obtenerDetallesCancion(fav.contenidoId);
                    }
                } catch (e) {
                    console.error("Error cargando detalles", e);
                }

                return { ...fav, detalles };
            }));

            setFavoritos(favsEnriquecidos);
        } catch (error) {
            console.error(error);
            toast.error("Error cargando favoritos");
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        cargarFavoritos();
    }, []);

    const eliminarFavorito = async (contenidoId) => {
        showLoading();
        try {
            await api.delete(`/favoritos/${userId}/${contenidoId}`, {
                headers: { Authorization: "Bearer " + token }
            });
            toast.error("Eliminado de favoritos");
            cargarFavoritos(); // refrescar lista
        } catch (error) {
            toast.error("Error al eliminar");
        } finally {
            hideLoading();
        }
    };

    return (
        <PageTransition>
            <div className="favorites-container">
                <h2>Mis Favoritos</h2>

                {favoritos.length === 0 && <p>No tienes favoritos guardados.</p>}

                <div className="favorites-grid">
                    {favoritos.map((fav) => {
                        const info = fav.detalles || {};
                        return (
                            <div
                                key={fav.id}
                                className="card-pro"
                                onClick={() => navigate("/result", {
                                    state: {
                                        data: { resultado: fav.titulo, contexto: fav.tipo },
                                        details: fav.detalles
                                    }
                                })}
                                style={{ cursor: 'pointer' }}
                            >
                                {/* Imagen */}
                                {info.poster_path && (
                                    <img src={`https://image.tmdb.org/t/p/w500${info.poster_path}`} alt="poster" className="card-img" />
                                )}
                                {info.artworkUrl100 && (
                                    <img src={info.artworkUrl100.replace('100x100', '600x600')} alt="album" className="card-img" />
                                )}

                                <h3 className="card-title">{info.title || info.name || info.trackName || fav.titulo || "Sin título"}</h3>
                                <p className="card-subtitle">{fav.tipo.toUpperCase()} • {info.release_date?.slice(0, 4) || info.first_air_date?.slice(0, 4) || info.releaseDate?.slice(0, 4) || ""}</p>

                                {/* Descripción (truncada) */}
                                <p className="card-description">
                                    {info.overview ? (info.overview.length > 100 ? info.overview.substring(0, 100) + "..." : info.overview) :
                                        (info.longDescription ? (info.longDescription.length > 100 ? info.longDescription.substring(0, 100) + "..." : info.longDescription) :
                                            "Sin descripción")}
                                </p>

                                <button
                                    className="fav-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        eliminarFavorito(fav.contenidoId);
                                    }}
                                    style={{ backgroundColor: '#ff4d4d', marginTop: '10px' }}
                                >
                                    Eliminar
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </PageTransition>
    );
}

export default Favorites;
