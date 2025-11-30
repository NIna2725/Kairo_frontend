import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";
import { LoadingContext } from "../context/LoadingContext";
import { validarEmail } from "../utils/validators";
import { toast } from "react-toastify";
import PageTransition from "../components/PageTransition";
import "./login.css";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const navigate = useNavigate();
    const { login } = useContext(AuthContext);
    const { showLoading, hideLoading } = useContext(LoadingContext);

    const onEmailChange = (e) => {
        setEmail(e.target.value);
        setEmailError(validarEmail(e.target.value) ? "" : "Correo inválido");
    };

    const onPasswordChange = (e) => {
        setPassword(e.target.value);
        setPasswordError(e.target.value.length >= 6 ? "" : "Mínimo 6 caracteres");
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        if (emailError || passwordError || !email || !password) {
            toast.warning("Por favor corrige los errores antes de continuar");
            return;
        }

        showLoading();
        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            const token = response.data.token;
            const userId = response.data.userId;

            login(token, userId);
            toast.success("Bienvenido a Kairo");
            navigate("/home");

        } catch (error) {
            toast.error("Correo o contraseña incorrectos");
        } finally {
            hideLoading();
        }
    };

    return (
        <PageTransition>
            <div className="login-page">
                {/* Floating shapes for decoration */}
                <div className="shape shape-1"></div>
                <div className="shape shape-2"></div>
                <div className="shape shape-3"></div>

                <div className="login-container">
                    <div className="login-header">
                        <div className="logo-container">
                            <div className="logo-icon">K</div>
                        </div>
                        <h2 className="login-title">KAIRO</h2>
                        <p className="login-subtitle">Descubre música con inteligencia artificial</p>
                    </div>

                    <form className="login-form" onSubmit={handleLogin}>
                        <div className="input-group">
                            <input
                                type="email"
                                className="login-input"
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
                                className="login-input"
                                placeholder="Contraseña"
                                value={password}
                                onChange={onPasswordChange}
                                required
                            />
                            <span className="input-icon">🔒</span>
                        </div>
                        {passwordError && <p className="error">{passwordError}</p>}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={emailError || passwordError}
                        >
                            Iniciar Sesión
                        </button>
                    </form>

                    <div className="divider">
                        <span className="divider-text">o</span>
                    </div>

                    <p className="register-link">
                        ¿No tienes cuenta? <span onClick={() => navigate("/register")}>Regístrate aquí</span>
                    </p>
                </div>
            </div>
        </PageTransition>
    );
}

export default Login;
