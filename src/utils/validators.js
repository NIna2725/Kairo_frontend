export function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

export function validarPassword(password) {
    return password.length >= 6;
}

export function validarNombre(nombre) {
    return nombre.trim().length >= 2;
}
