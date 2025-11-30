import { useContext, useEffect, useState } from "react";
import { api } from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";
import { LoadingContext } from "../context/LoadingContext";
import { DarkModeContext } from "../context/DarkModeContext";
import { validarEmail, validarNombre } from "../utils/validators";
import { toast } from "react-toastify";
import PageTransition from "../components/PageTransition";
import "./Profile.css";

function Profile() {

    const { token, userId, logout } = useContext(AuthContext);
    const { showLoading, hideLoading } = useContext(LoadingContext);
    const { darkMode, setDarkMode } = useContext(DarkModeContext);

    const [user, setUser] = useState(null);
    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");

    const [nombreError, setNombreError] = useState("");
    const [emailError, setEmailError] = useState("");

    // contraseñas
    const [actual, setActual] = useState("");
    const [nueva, setNueva] = useState("");

    // Error state for debugging
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!userId) {
            console.error("No userId found in context");
            setError("No se encontró ID de usuario. Por favor inicia sesión nuevamente.");
            return;
        }

        showLoading();
        console.log("Fetching profile for userId:", userId);

        api.get(`/usuarios/${userId}`, {
            headers: { Authorization: "Bearer " + token }
        })
            .then(res => {
                console.log("Profile data received:", res.data);
                setUser(res.data);
                setNombre(res.data.nombre);
                setEmail(res.data.email);
                hideLoading();
            }).catch((err) => {
                console.error("Error fetching profile:", err);
                setError("Error al cargar el perfil. Intenta nuevamente.");
                hideLoading();
            });
    }, [userId, token]);

    const onNombreChange = (e) => {
        setNombre(e.target.value);
        setNombreError(validarNombre(e.target.value) ? "" : "Nombre muy corto");
    };

    const onEmailChange = (e) => {
        setEmail(e.target.value);
        setEmailError(validarEmail(e.target.value) ? "" : "Correo inválido");
    };

    const actualizarPerfil = async () => {
        showLoading();
        try {
            await api.put(`/usuarios/${userId}`,
                { nombre, email },
                { headers: { Authorization: "Bearer " + token } }
            );

            toast.success("Perfil actualizado");
        } catch (error) {
            toast.error("No se pudo actualizar el perfil");
        } finally {
            hideLoading();
        }
    };

    const cambiarPassword = async () => {
        showLoading();
        try {
            await api.put(`/usuarios/password/${userId}`,
                { passwordActual: actual, nuevaPassword: nueva },
                { headers: { Authorization: "Bearer " + token } }
            );

            toast.success("Contraseña cambiada exitosamente");
        } catch (error) {
            toast.error("Error cambiando contraseña");
        } finally {
            hideLoading();
        }
    };

    if (error) return <div className="profile-container"><p className="error">{error} (ID: {userId})</p></div>;
    if (!user) return <div className="profile-container"><p>Cargando perfil...</p></div>;

    return (
        <PageTransition>
            <div className="profile-container">
                <h2>Mi Perfil</h2>

                <div className="profile-section">
                    <h3>Datos Personales</h3>
                    <div className="input-group">
                        <label>Nombre</label>
                        <input
                            type="text"
                            value={nombre}
                            onChange={onNombreChange}
                        />
                        {nombreError && <span className="error">{nombreError}</span>}
                    </div>

                    <div className="input-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={onEmailChange}
                        />
                        {emailError && <span className="error">{emailError}</span>}
                    </div>

                    <button onClick={actualizarPerfil} disabled={nombreError || emailError}>
                        Actualizar Datos
                    </button>
                </div>

                <div className="profile-section">
                    <h3>Cambiar Contraseña</h3>
                    <div className="input-group">
                        <label>Contraseña Actual</label>
                        <input
                            type="password"
                            value={actual}
                            onChange={(e) => setActual(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <label>Nueva Contraseña</label>
                        <input
                            type="password"
                            value={nueva}
                            onChange={(e) => setNueva(e.target.value)}
                        />
                    </div>

                    <button onClick={cambiarPassword} disabled={!actual || !nueva}>
                        Cambiar Contraseña
                    </button>
                </div>

                <div className="profile-section">
                    <h3>Configuración</h3>
                    <div className="input-group">
                        <label>Modo Oscuro</label>
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            style={{
                                background: darkMode ? "#333" : "#4A4AFF",
                                color: "white",
                                marginTop: "10px"
                            }}
                        >
                            {darkMode ? "Desactivar Modo Oscuro" : "Activar Modo Oscuro"}
                        </button>
                    </div>
                </div>

                <button className="logout-btn" onClick={logout}>
                    Cerrar Sesión
                </button>
            </div>
        </PageTransition>
    );
}

export default Profile;
