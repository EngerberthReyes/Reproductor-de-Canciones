import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { parseFile } from "music-metadata";
import ColorThief from "colorthief";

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

app.get("/colorImagen/imagenes/:imagen", async (req, res) => {
  try {
    const imagenNombre = req.params.imagen;
    const rutaImagen = path.resolve(__dirname, "imagenes", imagenNombre);

    const color = await ColorThief.getColor(rutaImagen);

    res.json({ color });
  } catch (err) {
    res.status(500).json({ error: "No se pudo obtener el color" });
  }
});

async function extraerImagenPorAlbum(album, archivoPath) {
  const nombreImagen = album
    ? album.replace(/[\\/:*?"<>|]/g, "_") + ".png"
    : "default.png";
  const rutaImagen = path.join("imagenes", nombreImagen);

  try {
    await fs.access(rutaImagen);
    return "/" + rutaImagen.replace(/\\/g, "/");
  } catch {
    try {
      const metadata = await parseFile(archivoPath);
      const picture = metadata.common.picture?.[0];
      if (picture) {
        await fs.writeFile(rutaImagen, picture.data);
        return "/" + rutaImagen.replace(/\\/g, "/");
      }
    } catch (err) {
      console.error("Error al extraer imagen:", archivoPath, err.message);
    }
  }
  return "/imagenes/Blurryface.png";
}

app.get("/archivos", async (req, res) => {
  try {
    const carpeta = path.join(__dirname, "/canciones");
    const extensionesAudio = [".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac"];

    const archivos = (await fs.readdir(carpeta)).filter((archivo) =>
      extensionesAudio.some((ext) => archivo.toLowerCase().endsWith(ext))
    );

    const albumesProcesados = new Map();
    const agrupadoPorAlbum = {};

    for (const archivo of archivos) {
      const rutaArchivo = path.join(carpeta, archivo);
      const metadata = await parseFile(rutaArchivo);

      const numero = metadata.common.track?.no || null;
      const titulo = metadata.common.title || archivo.replace(/\.[^/.]+$/, "");
      const artista = metadata.common.artist || "Desconocido";
      const album = metadata.common.album || "Desconocido";
      const anio = metadata.common.year || null;

      let imagen;
      if (albumesProcesados.has(album)) {
        imagen = albumesProcesados.get(album);
      } else {
        imagen = await extraerImagenPorAlbum(album, rutaArchivo);
        albumesProcesados.set(album, imagen);
      }

      const cancion = {
        numero,
        nombre: titulo,
        artista,
        album,
        anio,
        ruta: `/canciones/${encodeURIComponent(archivo)}`,
        imagen,
      };

      if (!agrupadoPorAlbum[album]) {
        agrupadoPorAlbum[album] = [];
      }
      agrupadoPorAlbum[album].push(cancion);
    }

    // console.log(agrupadoPorAlbum);
    res.json(agrupadoPorAlbum);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al leer directorio o metadatos" });
  }
});

app.listen(puerto, () => {
  console.log(`Servidor activo en http://localhost:${puerto}`);
});
