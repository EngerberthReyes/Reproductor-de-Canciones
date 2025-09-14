import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { parseFile } from "music-metadata";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

const puerto = 5500;

app.use(cors());
app.use(express.json());
app.use("/canciones", express.static(path.join(process.cwd(), "Canciones")));
app.use("/imagenes", express.static(path.join(process.cwd(), "imagenes")));
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => res.sendFile(__dirname + "/index.html"));
app.get("/reproductor_lateral", (req, res) =>
  res.sendFile(__dirname + "/reproductor_lateral.html")
);
await fs.mkdir(path.join(process.cwd(), "imagenes"), { recursive: true });

async function extraerImagen(archivoPath) {
  try {
    const metadata = await parseFile(archivoPath);
    const picture = metadata.common.picture?.[0];
    if (picture) {
      const extension = picture.format.split("/")[1]; // ej: "jpeg", "png"
      const nombreImagen =
        path.basename(archivoPath, path.extname(archivoPath)) + "." + extension;
      const rutaImagen = path.join("imagenes", nombreImagen);
      await fs.writeFile(rutaImagen, picture.data);
      return "/" + rutaImagen.replace(/\\/g, "/"); // ruta relativa para el navegador
    }
  } catch (err) {
    console.error("Error al extraer imagen:", archivoPath, err.message);
  }
  // Imagen por defecto si no hay
  return "/imagenes/Blurryface.png";
}

app.get("/archivos", async (req, res) => {
  try {
    const carpeta = "Canciones";
    const archivos = await fs.readdir(carpeta);

    const resultado = [];

    for (const archivo of archivos) {
      const rutaArchivo = path.join(carpeta, archivo);

      // Leer metadatos
      const metadata = await parseFile(rutaArchivo);
      const numero = metadata.common.track?.no || null;
      const titulo = metadata.common.title || archivo.replace(/\.mp3$/i, "");
      const artista = metadata.common.artist || "Desconocido";

      // Extraer imagen
      const imagen = await extraerImagen(rutaArchivo);

      resultado.push({
        numero,
        nombre: titulo,
        artista,
        ruta: `/canciones/${archivo}`, // ruta para reproducir
        imagen,
      });
    }

    console.log(resultado);
    res.json(resultado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al leer directorio o metadatos" });
  }
});

app.listen(puerto, () => {
  console.log(`Servidor activo en http://localhost:${puerto}`);
});
