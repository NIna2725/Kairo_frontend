import axios from "axios";
import { toast } from "react-toastify";

export const api = axios.create({
    baseURL: "http://localhost:8082",
});

export function setupInterceptors(logout) {
    api.interceptors.request.use(
        (config) => {
            const token = localStorage.getItem("token");
            if (token && !config.url.includes("/auth/")) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error) => Promise.reject(error)
    );

    api.interceptors.response.use(
        (response) => response, // Si todo está bien, no hacemos nada

        (error) => {
            if (error.response && error.response.status === 401) {
                toast.error("Sesión expirada. Inicia sesión nuevamente.");

                logout(); // Cierre automático
            }

            return Promise.reject(error);
        }
    );
}
