// funciones administrador
export function verifyAdmin(req, res, next) {
    const adminKey = req.headers["x-admin-key"];

    if (!process.env.ADMIN_KEY || adminKey !== process.env.ADMIN_KEY) {
        return res.status(403).json({
        message: "Acceso denegado: clave de administrador inválida o ausente",
        });
    }

    next();
}