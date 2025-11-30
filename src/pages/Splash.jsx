import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import "./Splash.css";

function Splash() {

    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate("/");
        }, 2000); // 2 segundos

        return () => clearTimeout(timer);
    }, []);

    return (
        <PageTransition>
            <div className="splash-container">
                <h1 className="splash-title">KAIRO</h1>
                <p className="splash-subtitle">Reconociendo tu mundo multimedia</p>
            </div>
        </PageTransition>
    );
}

export default Splash;
