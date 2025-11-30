import { NavLink } from "react-router-dom";
import "./Navbar.css"; // Importamos estilos

function Navbar() {
    return (
        <div className="navbar">

            <NavLink to="/home" className="nav-item">
                <span className="material-icons">home</span>
                <p>Home</p>
            </NavLink>

            <NavLink to="/favorites" className="nav-item">
                <span className="material-icons">favorite</span>
                <p>Favoritos</p>
            </NavLink>

            <NavLink to="/history" className="nav-item">
                <span className="material-icons">history</span>
                <p>Historial</p>
            </NavLink>

            <NavLink to="/profile" className="nav-item">
                <span className="material-icons">person</span>
                <p>Perfil</p>
            </NavLink>

        </div>
    );
}

export default Navbar;
