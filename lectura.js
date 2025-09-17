import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { parseFile } from "music-metadata";
import ColorThief from "colorthief";

const nombreDirectorio = path.dirname(fileURLToPath(import.meta.url));
const aplicacion = express();

const puerto = 5500;

aplicacion.use(cors());
aplicacion.use(express.json());
aplicacion.use(
  "/canciones",
  express.static(path.join(process.cwd(), "Canciones"))
);
aplicacion.use(
  "/imagenes",
  express.static(path.join(process.cwd(), "imagenes"))
);
aplicacion.use(express.static(path.join(nombreDirectorio, "public")));
aplicacion.use(
  express.static(path.join(nombreDirectorio, "paginas"), {
    extensions: ["html"],
  })
);

await fs.mkdir(path.join(process.cwd(), "imagenes"), { recursive: true });

aplicacion.get(
  "/colorImagen/imagenes/:nombreImagen",
  async (peticion, respuesta) => {
    try {
      const nombreImagen = peticion.params.nombreImagen;
      const rutaImagen = path.resolve(
        nombreDirectorio,
        "imagenes",
        nombreImagen
      );

      const color = await ColorThief.getColor(rutaImagen);

      respuesta.json({ color });
    } catch (error) {
      respuesta.status(500).json({ error: "No se pudo obtener el color" });
    }
  }
);

async function obtenerImagenPorAlbum(nombreAlbum, rutaArchivo) {
  const nombreImagen = nombreAlbum
    ? nombreAlbum.replace(/[\\/:*?"<>|]/g, "_") + ".png"
    : "default.png";
  const rutaImagen = path.join("imagenes", nombreImagen);

  try {
    await fs.access(rutaImagen);
    return "/" + rutaImagen.replace(/\\/g, "/");
  } catch {
    try {
      const metadatos = await parseFile(rutaArchivo);
      const portada = metadatos.common.picture?.[0];
      if (portada) {
        await fs.writeFile(rutaImagen, portada.data);
        return "/" + rutaImagen.replace(/\\/g, "/");
      }
    } catch (error) {
      console.error("Error al extraer imagen:", rutaArchivo, error.message);
    }
  }
  return "/imagenes/Blurryface.png";
}

aplicacion.get("/archivos", async (peticion, respuesta) => {
  try {
    const carpetaCanciones = path.join(nombreDirectorio, "/canciones");
    const extensionesAudio = [".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac"];

    const archivosCancion = (await fs.readdir(carpetaCanciones)).filter(
      (archivo) =>
        extensionesAudio.some((extension) =>
          archivo.toLowerCase().endsWith(extension)
        )
    );

    const albumesProcesados = new Map();
    const agrupacionPorAlbum = {};

    for (const archivoActual of archivosCancion) {
      const rutaArchivo = path.join(carpetaCanciones, archivoActual);
      const metadatos = await parseFile(rutaArchivo);

      const numeroPista = metadatos.common.track?.no || null;
      const titulo =
        metadatos.common.title || archivoActual.replace(/\.[^/.]+$/, "");
      const artista = metadatos.common.artist || "Desconocido";
      const album = metadatos.common.album || "Desconocido";
      const anio = metadatos.common.year || null;

      let imagenPortada;
      if (albumesProcesados.has(album)) {
        imagenPortada = albumesProcesados.get(album);
      } else {
        imagenPortada = await obtenerImagenPorAlbum(album, rutaArchivo);
        albumesProcesados.set(album, imagenPortada);
      }

      const cancion = {
        numero: numeroPista,
        nombre: titulo,
        artista: artista,
        album: album,
        anio: anio,
        ruta: `/canciones/${encodeURIComponent(archivoActual)}`,
        imagen: imagenPortada,
      };

      if (!agrupacionPorAlbum[album]) {
        agrupacionPorAlbum[album] = [];
      }
      agrupacionPorAlbum[album].push(cancion);
    }

    respuesta.json(agrupacionPorAlbum);
  } catch (error) {
    console.error(error);
    respuesta
      .status(500)
      .json({ error: "Error al leer directorio o metadatos" });
  }
});

aplicacion.listen(puerto, () => {
  console.log(`Servidor activo en http://localhost:${puerto}`);
});
