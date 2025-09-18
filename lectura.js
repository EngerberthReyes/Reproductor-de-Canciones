import express from "express";
import cors from "cors";
import * as fs from "fs";
import { promises as fsp } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parseFile } from "music-metadata";
import ColorThief from "colorthief";
import multer from "multer";

const nombreDirectorio = path.dirname(fileURLToPath(import.meta.url));
const aplicacion = express();
const puerto = 5500;

aplicacion.use(cors());
aplicacion.use(express.json());

aplicacion.use(
  "/canciones",
  express.static(path.join(nombreDirectorio, "canciones"))
);
aplicacion.use(
  "/imagenes",
  express.static(path.join(nombreDirectorio, "imagenes"))
);
aplicacion.use(express.static(path.join(nombreDirectorio, "public")));
aplicacion.use(
  express.static(path.join(nombreDirectorio, "paginas"), {
    extensions: ["html"],
  })
);

try {
  await fsp.mkdir(path.join(nombreDirectorio, "imagenes"), { recursive: true });
  await fsp.mkdir(path.join(nombreDirectorio, "canciones"), {
    recursive: true,
  });
} catch (err) {
  console.error("Error al crear las carpetas:", err);
}

const almacenamiento = multer.diskStorage({
  destination: (req, archivo, cb) => {
    const carpetaSubida = path.join(nombreDirectorio, "canciones");
    if (!fs.existsSync(carpetaSubida))
      fs.mkdirSync(carpetaSubida, { recursive: true });
    cb(null, carpetaSubida);
  },
  filename: (req, archivo, cb) => cb(null, archivo.originalname),
});

const subir = multer({ storage: almacenamiento });

aplicacion.post(
  "/subirAudios",
  subir.array("archivosAudio"),
  async (req, res) => {
    if (!req.files || req.files.length === 0)
      return res.status(400).send("No se han recibido archivos.");

    await Promise.all(
      req.files.map(async (archivo) => {
        const rutaArchivo = path.join(
          nombreDirectorio,
          "canciones",
          archivo.originalname
        );

        try {
          const metadatos = await parseFile(rutaArchivo);
          const album = metadatos.common.album || "Desconocido";
          const nombreImagen = album.replace(/[\\/:*?"<>|]/g, "_") + ".png";
          const rutaImagen = path.join(
            nombreDirectorio,
            "imagenes",
            nombreImagen
          );

          try {
            await fsp.access(rutaImagen);
          } catch {
            const portada = metadatos.common.picture?.[0];
            if (portada) await fsp.writeFile(rutaImagen, portada.data);
            console.log(`Portada guardada: ${nombreImagen}`);
          }
        } catch (error) {
          console.error(
            `No se pudo extraer portada de ${archivo.originalname}:`,
            error.message
          );
        }
      })
    );

    res.send("Archivos subidos correctamente y portadas procesadas.");
  }
);

aplicacion.get("/colorImagen/imagenes/:nombreImagen", async (req, res) => {
  const nombreImagen = req.params.nombreImagen;
  const rutaImagen = path.resolve(nombreDirectorio, "imagenes", nombreImagen);
  try {
    const color = await ColorThief.getColor(rutaImagen);
    res.json({ color });
  } catch {
    res.status(500).json({ error: "No se pudo obtener el color" });
  }
});

const obtenerImagenPorAlbum = async (nombreAlbum, rutaArchivo) => {
  const nombreImagen = nombreAlbum
    ? nombreAlbum.replace(/[\\/:*?"<>|]/g, "_") + ".png"
    : "default.png";
  const rutaImagen = path.join(nombreDirectorio, "imagenes", nombreImagen);

  try {
    await fsp.access(rutaImagen);
    return (
      "/" + path.relative(nombreDirectorio, rutaImagen).replace(/\\/g, "/")
    );
  } catch {
    try {
      const metadatos = await parseFile(rutaArchivo);
      const portada = metadatos.common.picture?.[0];
      if (portada) {
        await fsp.writeFile(rutaImagen, portada.data);
        return (
          "/" + path.relative(nombreDirectorio, rutaImagen).replace(/\\/g, "/")
        );
      }
    } catch (error) {
      console.error("Error al extraer imagen:", rutaArchivo, error.message);
    }
  }
  return "/imagenes/Blurryface.png";
};

aplicacion.get("/archivos", async (req, res) => {
  try {
    const carpetaCanciones = path.join(nombreDirectorio, "canciones");
    const extensionesAudio = [".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac"];
    const archivosCancion = (await fsp.readdir(carpetaCanciones)).filter(
      (archivo) =>
        extensionesAudio.some((ext) => archivo.toLowerCase().endsWith(ext))
    );

    const albumesProcesados = new Map();
    const agrupacionPorAlbum = {};

    await Promise.all(
      archivosCancion.map(async (archivoActual) => {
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
          artista,
          album,
          anio,
          ruta: `/canciones/${encodeURIComponent(archivoActual)}`,
          imagen: imagenPortada,
        };
        if (!agrupacionPorAlbum[album]) agrupacionPorAlbum[album] = [];
        agrupacionPorAlbum[album].push(cancion);
      })
    );

    res.json(agrupacionPorAlbum);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al leer directorio o metadatos" });
  }
});

aplicacion.listen(puerto, () =>
  console.log(`Servidor activo en http://localhost:${puerto}`)
);
