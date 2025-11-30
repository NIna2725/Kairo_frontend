import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";
import { LoadingContext } from "../context/LoadingContext";
import PageTransition from "../components/PageTransition";
import "../styles/CardPro.css";
import "./History.css";


function History() {

    const { token, userId } = useContext(AuthContext);
    const { showLoading, hideLoading } = useContext(LoadingContext);
    const [historial, setHistorial] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        showLoading();
        api.get(`/historial/${userId}`, {
            headers: { Authorization: "Bearer " + token }
        }).then(res => {
            setHistorial(res.data);
            hideLoading();
        }).catch(() => hideLoading());
    }, []);

    return (
        <PageTransition>
            <div className="history-container">
                <h2>Historial</h2>

                <div className="history-list">
                    {historial.length === 0 && <p style={{ textAlign: 'center', opacity: 0.6 }}>No hay historial reciente.</p>}

                    {historial.map((item) => (
                        <div
                            key={item.id}
                            className="history-item"
                            onClick={() => navigate("/result", { state: { data: { resultado: item.textoBuscado, contexto: item.tipo } } })}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="history-icon">
                                {item.tipo === 'cancion' ? '🎵' : item.tipo === 'serie' ? '📺' : '🎬'}
                            </div>
                            <div className="history-content">
                                <p className="history-text">{item.textoBuscado}</p>
                                <p className="history-date">
                                    {new Date(item.fecha).toLocaleDateString()} • {new Date(item.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </PageTransition>
    );
}

export default History;
