import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axiosConfig";
import { LoadingContext } from "../context/LoadingContext";
import { toast } from "react-toastify";
import PageTransition from "../components/PageTransition";
import "./Home.css";

function Home() {
    const [texto, setTexto] = useState("");
    const [showCategories, setShowCategories] = useState(false);
    const navigate = useNavigate();
    const { showLoading, hideLoading } = useContext(LoadingContext);

    const handleSearchClick = () => {
        if (!texto.trim()) {
            toast.warning("Por favor escribe algo para buscar");
            return;
        }
        setShowCategories(true);
    };

    const selectCategory = (tipo) => {
        setShowCategories(false);
        // Navegar directamente con el tipo seleccionado
        navigate("/result", {
            state: {
                data: JSON.stringify({ tipo, titulo: texto }), // Simulamos el formato del backend para compatibilidad
                query: texto,
                manualType: tipo
            }
        });
    };

    return (
        <PageTransition>
            <div className="home-container">
                <div className="search-box">
                    <input
                        placeholder="Escribe una descripción o frase..."
                        onChange={(e) => setTexto(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearchClick()}
                        value={texto}
                    />
                    <button onClick={handleSearchClick}>Buscar</button>
                </div>

                {showCategories && (
                    <div className="category-modal-overlay" onClick={() => setShowCategories(false)}>
                        <div className="category-modal" onClick={e => e.stopPropagation()}>
                            <h3>¿Qué estás buscando?</h3>
                            <div className="category-buttons">
                                <button className="cat-btn music" onClick={() => selectCategory('cancion')}>
                                    🎵 Música
                                </button>
                                <button className="cat-btn movie" onClick={() => selectCategory('pelicula')}>
                                    🎬 Película
                                </button>
                                <button className="cat-btn series" onClick={() => selectCategory('serie')}>
                                    📺 Serie
                                </button>
                            </div>
                            <button className="cancel-btn" onClick={() => setShowCategories(false)}>Cancelar</button>
                        </div>
                    </div>
                )}
            </div>
        </PageTransition>
    );
}

export default Home;
