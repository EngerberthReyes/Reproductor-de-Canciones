import express from "express";
import cors from "cors";
import { promises as fsp } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parseFile } from "music-metadata";
import { getColor } from "colorthief";
import multer from "multer";

const nombreDirectorio = path.dirname(fileURLToPath(import.meta.url));
const aplicacion = express();
const puerto = 1973;

const carpetaPaginas = path.join(nombreDirectorio, "Reproductor");
const reproductorBasico = path.join(nombreDirectorio, "Reproductor_Basico");
const carpetaCanciones = path.join(nombreDirectorio, "Canciones");
const carpetaImagenes = path.join(nombreDirectorio, "Imagenes");
const carpetaPublic = path.join(nombreDirectorio, "public");

const extensionesAudio = new Set([
  ".mp3",
  ".wav",
  ".ogg",
  ".flac",
  ".m4a",
  ".aac",
]);

aplicacion.use(cors());
aplicacion.use(express.json());

await Promise.all([
  fsp.mkdir(carpetaImagenes, { recursive: true }),
  fsp.mkdir(carpetaCanciones, { recursive: true }),
  fsp.mkdir(reproductorBasico, { recursive: true }),
  fsp.mkdir(carpetaPublic, { recursive: true }),
  fsp.mkdir(carpetaPaginas, { recursive: true }),
]);

aplicacion.use("/Canciones", express.static(carpetaCanciones));
aplicacion.use("/Reproductor_Basico", express.static(reproductorBasico));
aplicacion.use("/Imagenes", express.static(carpetaImagenes));
aplicacion.use(express.static(carpetaPublic));
aplicacion.use(
  express.static(carpetaPaginas, {
    extensions: ["html"],
  }),
);

const limpiarNombre = (nombre) => {
  return String(nombre || "Desconocido").replace(/[\\/:*?"<>|]/g, "_");
};

const esRutaAudioValida = (extension) => {
  return extensionesAudio.has(extension.toLowerCase());
};

const almacenamiento = multer.diskStorage({
  destination: (_req, _archivo, cb) => cb(null, carpetaCanciones),
  filename: (_req, archivo, cb) =>
    cb(null, path.basename(archivo.originalname)),
});

const subir = multer({
  storage: almacenamiento,
  fileFilter: (_req, archivo, cb) => {
    if (esRutaAudioValida(path.extname(archivo.originalname))) {
      return cb(null, true);
    }
    cb(new Error("Formato de audio no permitido"));
  },
});

const obtenerRutasAudioRecursivas = async (
  directorioBase,
  prefijoUrl,
  subcarpetaRelativa = "",
) => {
  const directorioActual = path.join(directorioBase, subcarpetaRelativa);
  const entradas = await fsp.readdir(directorioActual, { withFileTypes: true });
  const resultados = [];

  for (const entrada of entradas) {
    const rutaRelativa = subcarpetaRelativa
      ? path.join(subcarpetaRelativa, entrada.name)
      : entrada.name;
    const rutaCompleta = path.join(directorioBase, rutaRelativa);

    if (entrada.isDirectory()) {
      const hijos = await obtenerRutasAudioRecursivas(
        directorioBase,
        prefijoUrl,
        rutaRelativa,
      );
      resultados.push(...hijos);
    } else if (
      entrada.isFile() &&
      esRutaAudioValida(path.extname(entrada.name))
    ) {
      const segmentosUrl = rutaRelativa
        .split(path.sep)
        .filter(Boolean)
        .map(encodeURIComponent)
        .join("/");

      resultados.push({
        rutaArchivo: rutaCompleta,
        rutaUrl: `${prefijoUrl}/${segmentosUrl}`,
        nombreArchivo: entrada.name,
      });
    }
  }

  return resultados;
};

const leerreproductorBasico = async () => {
  try {
    return await obtenerRutasAudioRecursivas(reproductorBasico, "/carpeta");
  } catch (error) {
    console.error("Error al leer carpeta:", error.message);
    return [];
  }
};

const guardarPortadaSiNoExiste = async (nombreAlbum, metadatos) => {
  const nombreImagen = `${limpiarNombre(nombreAlbum)}.png`;
  const rutaImagen = path.join(carpetaImagenes, nombreImagen);

  try {
    await fsp.access(rutaImagen);
    return `/Imagenes/${encodeURIComponent(nombreImagen)}`;
  } catch {
    const portada = metadatos.common.picture?.[0];
    if (portada?.data) {
      await fsp.writeFile(rutaImagen, portada.data);
      return `/Imagenes/${encodeURIComponent(nombreImagen)}`;
    }
    return null;
  }
};

const obtenerImagenPorAlbum = async (nombreAlbum, rutaArchivo) => {
  try {
    const metadatos = await parseFile(rutaArchivo);
    const rutaGuardada = await guardarPortadaSiNoExiste(nombreAlbum, metadatos);
    if (rutaGuardada) {
      return rutaGuardada;
    }
  } catch (error) {
    console.error("Error al extraer imagen:", rutaArchivo, error.message);
  }

  return "/Imagenes/Blurryface.png";
};

aplicacion.post("/subirAudios", (req, res) => {
  subir.array("archivosAudio")(req, res, async (errorSubida) => {
    if (errorSubida) {
      return res.status(400).json({ error: errorSubida.message });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).send("No se han recibido archivos.");
    }

    await Promise.all(
      req.files.map(async (archivo) => {
        const rutaArchivo = path.join(carpetaCanciones, archivo.filename);

        try {
          const metadatos = await parseFile(rutaArchivo);
          const album = metadatos.common.album || "Desconocido";
          const rutaGuardada = await guardarPortadaSiNoExiste(album, metadatos);

          if (rutaGuardada) {
            console.log(`Portada lista para álbum: ${album}`);
          }
        } catch (error) {
          console.error(
            `No se pudo procesar ${archivo.originalname}:`,
            error.message,
          );
        }
      }),
    );

    res.send("Archivos subidos correctamente y portadas procesadas.");
  });
});

aplicacion.get("/colorImagen/Imagenes/:nombreImagen", async (req, res) => {
  const nombreImagen = path.basename(req.params.nombreImagen);
  const rutaImagen = path.resolve(carpetaImagenes, nombreImagen);
  const raizResuelta = path.resolve(carpetaImagenes);

  if (
    !rutaImagen.startsWith(raizResuelta + path.sep) &&
    rutaImagen !== raizResuelta
  ) {
    return res.status(400).json({ error: "Ruta de imagen no válida" });
  }

  try {
    await fsp.access(rutaImagen);
    const color = await getColor(rutaImagen);
    res.json({ color });
  } catch {
    res.status(500).json({
      error: "No se pudo obtener el color",
    });
  }
});

aplicacion.get("/archivos", async (_req, res) => {
  try {
    const [archivosCanciones] = await Promise.all([
      obtenerRutasAudioRecursivas(carpetaCanciones, "/Canciones"),
      leerreproductorBasico(),
    ]);

    const albumesProcesados = new Map();
    const agrupacionPorAlbum = {};

    await Promise.all(
      archivosCanciones.map(async ({ rutaArchivo, rutaUrl, nombreArchivo }) => {
        try {
          const metadatos = await parseFile(rutaArchivo);
          const datos = metadatos.common;

          const numeroPista = datos?.trackNumber || "---";
          const titulo = datos?.title || nombreArchivo.replace(/\.[^/.]+$/, "");
          const artista = datos?.artist || "Desconocido";
          const album = datos?.album || "Desconocido";
          const anio = datos?.year || "----";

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
            ruta: rutaUrl,
            imagen: imagenPortada,
          };

          if (!agrupacionPorAlbum[album]) {
            agrupacionPorAlbum[album] = [];
          }

          agrupacionPorAlbum[album].push(cancion);
        } catch (error) {
          console.error(
            `Error al leer metadatos de ${nombreArchivo}:`,
            error.message,
          );
        }
      }),
    );

    res.json(agrupacionPorAlbum);
  } catch (error) {
    console.error("Error al obtener los archivos:", error);
    res.status(500).json({
      error: "Error al leer directorio o metadatos",
    });
  }
});

aplicacion.listen(puerto, () => {
  console.log(`Servidor activo en http://localhost:${puerto}`);
});
