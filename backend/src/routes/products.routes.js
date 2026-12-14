import { Router } from "express";
import { getAllProducts, getProductById, searchProductsByTitle, getProductsByArtist, getProductsByGenre, createProduct, updateProduct, deleteProduct, createStockAlert} from "../controllers/products.controller.js";
import { verifyAdmin } from "../controllers/auth.admin.js";
const router = Router();

router.get("/", getAllProducts);
router.get("/title", searchProductsByTitle);
router.get("/artist", getProductsByArtist);
router.get("/genre", getProductsByGenre);
router.get("/:id", getProductById);
router.post("/:id/stock-alert", createStockAlert);

//administrador
router.post("/", verifyAdmin, createProduct);
router.put("/:id", verifyAdmin, updateProduct);
router.delete("/:id", verifyAdmin, deleteProduct);

export default router;
