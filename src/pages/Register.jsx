import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axiosConfig";
import { LoadingContext } from "../context/LoadingContext";
import { validarEmail, validarNombre, validarPassword } from "../utils/validators";
import { toast } from "react-toastify";
import PageTransition from "../components/PageTransition";
import "./Register.css";

function Register() {
    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [nombreError, setNombreError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [confirmError, setConfirmError] = useState("");

    const navigate = useNavigate();
    const { showLoading, hideLoading } = useContext(LoadingContext);

    const onNombreChange = (e) => {
        setNombre(e.target.value);
        setNombreError(validarNombre(e.target.value) ? "" : "Debe tener al menos 2 caracteres");
    };

    const onEmailChange = (e) => {
        setEmail(e.target.value);
        setEmailError(validarEmail(e.target.value) ? "" : "Correo inválido");
    };

    const onPasswordChange = (e) => {
        setPassword(e.target.value);
        setPasswordError(validarPassword(e.target.value) ? "" : "Mínimo 6 caracteres");
    };

    const onConfirmChange = (e) => {
        setConfirmPassword(e.target.value);
        setConfirmError(e.target.value === password ? "" : "Las contraseñas no coinciden");
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        if (nombreError || emailError || passwordError || confirmError || !nombre || !email || !password) {
            toast.warning("Por favor corrige los errores");
            return;
        }

        showLoading();
        try {
            await api.post("/auth/register", {
                nombre,
                email,
                password
            });

            toast.success("Usuario registrado correctamente 🎉");
            navigate("/");
        } catch (error) {
            console.error("Registration error:", error);
            if (error.response && error.response.data && error.response.data.message) {
                // Si el backend devuelve un mensaje (ej: "El correo ya está registrado")
                toast.error(error.response.data.message);
            } else if (error.response && (error.response.status === 500 || error.response.status === 400)) {
                // Fallback para error 500/400 si el mensaje no es claro
                toast.error("Error: El correo podría estar duplicado o el servidor falló.");
            } else {
                toast.error(`Error: ${error.message || "Error desconocido"}`);
            }
        } finally {
            hideLoading();
        }
    };
    return (
        <PageTransition>
            <div className="register-page">
                {/* Floating shapes for decoration */}
                <div className="shape shape-1"></div>
                <div className="shape shape-2"></div>
                <div className="shape shape-3"></div>

                <div className="register-container">
                    <div className="register-header">
                        <div className="logo-container">
                            <div className="logo-icon">K</div>
                        </div>
                        <h2 className="register-title">Crear Cuenta</h2>
                        <p className="register-subtitle">Únete a Kairo y descubre música increíble</p>
                    </div>

                    <form className="register-form" onSubmit={handleRegister}>
                        <div className="input-group">
                            <input
                                type="text"
                                className="register-input"
                                placeholder="Nombre completo"
                                value={nombre}
                                onChange={onNombreChange}
                                required
                            />
                            <span className="input-icon">👤</span>
                        </div>
                        {nombreError && <p className="error">{nombreError}</p>}

                        <div className="input-group">
                            <input
                                type="email"
                                className="register-input"
                                placeholder="Correo electrónico"
                                value={email}
                                onChange={onEmailChange}
                                required
                            />
                            <span className="input-icon">📧</span>
                        </div>
                        {emailError && <p className="error">{emailError}</p>}

                        <div className="input-group">
                            <input
                                type="password"
                                className="register-input"
                                placeholder="Contraseña"
                                value={password}
                                onChange={onPasswordChange}
                                required
                            />
                            <span className="input-icon">🔒</span>
                        </div>
                        {passwordError && <p className="error">{passwordError}</p>}

                        <div className="input-group">
                            <input
                                type="password"
                                className="register-input"
                                placeholder="Confirmar contraseña"
                                value={confirmPassword}
                                onChange={onConfirmChange}
                                required
                            />
                            <span className="input-icon">🔒</span>
                        </div>
                        {confirmError && <p className="error">{confirmError}</p>}

                        <button
                            type="submit"
                            className="register-button"
                            disabled={nombreError || emailError || passwordError || confirmError}
                        >
                            Registrarse
                        </button>
                    </form>

                    <div className="divider">
                        <span className="divider-text">o</span>
                    </div>

                    <p className="login-link">
                        ¿Ya tienes cuenta? <span onClick={() => navigate("/")}>Inicia sesión aquí</span>
                    </p>
                </div>
            </div>
        </PageTransition>
    );
}

export default Register;
