import Navbar from "./layout/Navbar";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import { LoadingContext } from "./context/LoadingContext";
import Loading from "./components/Loading";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Login from "./pages/login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Result from "./pages/Result";
import History from "./pages/History";
import Favorites from "./pages/Favorites";
import Profile from "./pages/Profile";
import Splash from "./pages/Splash";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {

  const { token } = useContext(AuthContext);
  const { loading } = useContext(LoadingContext);
  const location = useLocation();

  return (
    <>
      <ToastContainer
        position="top-center"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnHover
      />
      {loading && <Loading />}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/splash" element={<Splash />} />
          <Route path="*" element={<Splash />} />

          {/* Páginas públicas */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Páginas internas */}
          <Route path="/home" element={<><Home /><Navbar /></>} />
          <Route path="/result" element={<><Result /><Navbar /></>} />
          <Route path="/history" element={<><History /><Navbar /></>} />
          <Route path="/favorites" element={<><Favorites /><Navbar /></>} />
          <Route path="/profile" element={<><Profile /><Navbar /></>} />

        </Routes>
      </AnimatePresence>
    </>
  );
}

export default App;
