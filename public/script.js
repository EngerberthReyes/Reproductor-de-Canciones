const seccionArchivo = document.createElement("section");
seccionArchivo.classList.add("subirArchivo");

const maxLength = 50;
function truncarNombre(nombre) {
  if (!nombre) return "—";
  return nombre.length > maxLength
    ? nombre.slice(0, maxLength - 3) + "..."
    : nombre;
}

const zonaDroppeable = document.createElement("section");
zonaDroppeable.classList.add("zonaDroppeable");
zonaDroppeable.textContent = "Suelte un archivo de audio aquí o haz clic";

const archivoInput = document.createElement("input");
archivoInput.type = "file";
archivoInput.id = "archivoInput";
archivoInput.multiple = true;
archivoInput.accept = "audio/*";

const flechaArriba = document.createElement("section");
flechaArriba.classList.add("flechaArriba");
flechaArriba.textContent = "↑";
window.addEventListener("scroll", () => {
  const scrollY = window.scrollY || window.pageYOffset;
  if (scrollY > 600) {
    seccionArchivo.style.right = "6rem";
    flechaArriba.style.display = "flex";
  } else {
    seccionArchivo.style.right = "1rem";
    flechaArriba.style.display = "none";
  }
});

flechaArriba.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.body.appendChild(seccionArchivo);
document.body.appendChild(flechaArriba);
seccionArchivo.appendChild(zonaDroppeable);

const obtenerCancionesDelServidor = async () => {
  try {
    const respuesta = await fetch("http://localhost:5500/archivos", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!respuesta.ok) throw new Error("Error en la solicitud HTTP");
    const datos = await respuesta.json();
    const canciones = [];
    for (const album in datos) {
      if (!datos.hasOwnProperty(album)) continue;
      datos[album].forEach((archivo) => {
        const nombreLimpio = archivo?.nombre
          .replace(/\.[^/.]+$/, "")
          .replace(/^\d+\s*-\s*/, "");
        const partes = nombreLimpio.split(" - ");
        const artista = partes.length > 1 ? partes[0].trim() : "Desconocido";
        const titulo = partes.length > 1 ? partes[1].trim() : partes[0].trim();
        canciones.push({
          numero: truncarNombre(archivo?.numero),
          artista: archivo?.artista,
          nombre: titulo,
          anio: archivo?.anio,
          ruta: archivo?.ruta,
          url: "#",
          imagen: archivo?.imagen || "/Blurryface.png",
          album,
        });
      });
    }
    return canciones;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

zonaDroppeable.addEventListener("click", () => {
  archivoInput.click();
});

zonaDroppeable.addEventListener("dragover", (e) => {
  e.preventDefault();
  zonaDroppeable.classList.add("over");
  seccionArchivo.style.width = "auto";
  seccionArchivo.style.backgroundColor = "rgba(23, 23, 23, 0.86)";
  e.dataTransfer.dropEffect = "copy";
});

zonaDroppeable.addEventListener("dragleave", () => {
  zonaDroppeable.classList.remove("over");
});

zonaDroppeable.addEventListener("drop", (e) => {
  e.preventDefault();
  zonaDroppeable.classList.remove("over");

  const archivos = e.dataTransfer.files;
  let archivosAudio = [];

  for (let i = 0; i < archivos.length; i++) {
    if (archivos[i].type.startsWith("audio/")) {
      archivosAudio.push(archivos[i]);
    }
  }

  if (archivosAudio.length > 0) {
    if (archivosAudio.length === 1) {
      zonaDroppeable.textContent = "Archivo recibido: " + archivosAudio[0].name;
    } else if (archivosAudio.length === 2) {
      zonaDroppeable.textContent =
        "Archivos recibidos: " + archivosAudio.map((f) => f.name).join(", ");
    } else if (archivosAudio.length > 2) {
      zonaDroppeable.textContent = "Se subieron todos los archivos 🎶";
    } else {
      zonaDroppeable.textContent = "No se han recibido archivos";
    }
    seccionArchivo.style.width = "auto";
    seccionArchivo.style.backgroundColor = "rgba(23, 23, 23, 0.86)";
    setTimeout(() => {
      seccionArchivo.style.width = "";
      zonaDroppeable.textContent = "Suelte un archivo de audio aquí o haz clic";
    }, 5000);
    enviarArchivos(archivosAudio);
  } else {
    zonaDroppeable.textContent =
      "Solo se permiten archivos de audio en esta zona.";
  }
});

archivoInput.addEventListener("change", () => {
  let archivosAudio = Array.from(archivoInput.files).filter((f) =>
    f.type.startsWith("audio/")
  );

  if (archivosAudio.length > 0) {
    zonaDroppeable.textContent =
      "Archivos de audio recibidos: " +
      archivosAudio.map((f) => f.name).join(", ");
    seccionArchivo.style.width = "auto";
    seccionArchivo.style.backgroundColor = "rgba(23, 23, 23, 0.37)";
    setTimeout(() => {
      seccionArchivo.style.width = "";
      zonaDroppeable.textContent = "Suelte un archivo de audio aquí o haz clic";
    }, 5000);

    enviarArchivos(archivosAudio);
  } else {
    alert("Solo se permiten archivos de audio.");
    archivoInput.value = "";
  }
});

async function enviarArchivos(archivos) {
  const formData = new FormData();
  archivos.forEach((file) => {
    formData.append("archivosAudio", file);
  });

  try {
    const response = await fetch("http://localhost:5500/subirAudios", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) throw new Error("Error al enviar archivos");

    const data = await response.text();
    console.log("Respuesta del servidor:", data);
  } catch (error) {
    console.error("Error:", error);
    alert("Error al enviar archivos");
  }

  const cancionesActualizadas = await obtenerCancionesDelServidor();
  cancionesOriginales = [...cancionesActualizadas];
  renderizarCanciones(cancionesActualizadas);
  return cancionesActualizadas;
}

const cancionesBlurryfaceEstatico = [
  {
    numero: 8,
    nombre: "Doubt",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Doubt.mp3",
    imagen: "/imagenes/twenty one pilots - Doubt.png",
  },
];

const cancionesBlurryface = [];
const mapaIndice = new Map();

const clasesLaterales = [
  "lateral-izquierdo",
  "lateral-derecho",
  "lateral-inferior",
  "lateral-superior",
  "esquina-superior",
  "esquina-inferior",
];

const titulos = ["titulo", "tiempo", "duracion"];
let indiceActual = null;

const formatearTiempo = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(
    Math.floor(s % 60)
  ).padStart(2, "0")}`;

const limpiarColorBoton = (btn) => {
  btn.style.background = "";
  btn.style.color = "";
  btn.style.boxShadow = "";
};

let cancionesOriginales = [];

const resetearEstado = (excluirIndice = null) => {
  document
    .querySelectorAll(".tarjeta")
    .forEach((t) => (t.style.transform = ""));
  clasesLaterales.forEach((clase) =>
    document.querySelectorAll(`.${clase}`).forEach((el) => {
      el.style.width = "";
      el.style.height = "";
      el.style.transform = "";
    })
  );
  document.querySelectorAll(".miniatura").forEach((el) => {
    if (Number(el.dataset.index) !== excluirIndice) el.style.boxShadow = "";
  });
  titulos.forEach((clase) =>
    document
      .querySelectorAll(`.${clase}`)
      .forEach((el) => (el.style.transform = ""))
  );
  document.querySelectorAll(".tarjeta-envoltura").forEach((envoltura) => {
    const boton = envoltura.querySelector("button");
    const idx = Number(boton.dataset.index);
    if (idx !== excluirIndice) limpiarColorBoton(boton);
    boton.style.transform = "";
    const audio = envoltura.querySelector("audio");
    const duracionElem = envoltura.querySelector(".duracion");
    const overlay = envoltura.querySelector(".overlay");
    const seccionTitulo = envoltura.querySelector(".seccionTitulo");
    if (audio) {
      audio.pause();
      if (idx !== excluirIndice) {
        overlay.querySelector("h1").textContent =
          truncarNombre(boton.dataset.name) ||
          truncarNombre(cancionesBlurryface[idx]?.nombre) ||
          "—";
        audio.currentTime = 0;
      }
      if (audio._timeUpdateFunc) {
        audio.removeEventListener("timeupdate", audio._timeUpdateFunc);
        audio._timeUpdateFunc = null;
      }
      if (duracionElem && idx !== excluirIndice)
        duracionElem.textContent = `00:00 / ${
          isNaN(audio.duration) ? "00:00" : formatearTiempo(audio.duration)
        }`;
    }
    if (overlay && idx !== excluirIndice) {
      overlay.style.background = "";
      overlay.style.transform = "";
      seccionTitulo.style.transform = "";
    }
    if (idx !== excluirIndice) {
      const h1 = boton.querySelector("h1");
      if (h1)
        h1.textContent =
          boton.dataset.name || cancionesBlurryface[idx]?.nombre || "—";
    }
  });
};

const activarAudio = (
  audio,
  boton,
  duracionElem,
  tarjeta,
  indiceGlobal,
  overlay
) => {
  const duracionTotal = formatearTiempo(audio.duration || 0);
  const actualizarProgreso = () => {
    if (audio.isArrastrando) return;
    const actual = formatearTiempo(audio.currentTime);
    duracionElem.textContent = `${actual} / ${duracionTotal}`;
    overlay.style.background = `linear-gradient(to right, #23055288 ${
      (audio.currentTime / audio.duration) * 100 || 0
    }%, transparent ${(audio.currentTime / audio.duration) * 100 || 0}%)`;
  };
  if (!audio._timeUpdateFunc) {
    audio._timeUpdateFunc = actualizarProgreso;
    audio.addEventListener("timeupdate", actualizarProgreso);
  }
  if (audio.currentTime === 0)
    overlay.style.background =
      "linear-gradient(to right, red 0%, transparent 0%)";
  const h1Overlay = overlay.querySelector("h1");
  const tiempo = overlay.querySelector(".tiempo");
  const duracion = overlay.querySelector(".duracion");
  const seccionTitulo = overlay.querySelector(".seccionTitulo");
  boton.style.transform =
    seccionTitulo.style.transform =
    tarjeta.style.transform =
    h1Overlay.style.transform =
    tiempo.style.transform =
    duracion.style.transform =
      "translate3d(6px, -6px, 0px)";
  const envoltura = boton.parentElement;
  const esquinaSup = envoltura.querySelector(".esquina-superior");
  const esquinaInf = envoltura.querySelector(".esquina-inferior");
  const lateralSuperior = envoltura.querySelector(".lateral-superior");
  if (lateralSuperior)
    lateralSuperior.style.transform = "translateY(-0.4rem) scale(1)";
  const lateralDerecho = envoltura.querySelector(".lateral-derecho");
  if (lateralDerecho)
    lateralDerecho.style.transform = "translateX(0.4rem) scale(1)";
  if (esquinaSup) esquinaSup.style.transform = "translateY(-0.4rem) scale(1)";
  if (esquinaInf) esquinaInf.style.transform = "translateX(0.4rem) scale(1)";
  overlay.style.transform = "translate3d(6px, -6px, 0px)";
  h1Overlay.textContent = `⏸️ ${
    truncarNombre(boton.dataset.name) ||
    cancionesBlurryface[indiceGlobal].nombre ||
    ""
  }`;
  audio.play();
  indiceActual = indiceGlobal;
};

const actualizarTituloYFavicon = (cancion) => {
  if (!cancion) return;
  document.title = `${cancion?.nombre} - ${cancion?.album || "—"}`;
  let link =
    document.querySelector("link[rel='icon']") ||
    document.querySelector("link[rel='shortcut icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.href = cancion.imagen || "/Blurryface.png";
};

const crearTarjeta = (cancion, indiceGlobal) => {
  const tarjetaEnvoltura = document.createElement("section");
  tarjetaEnvoltura.classList.add("tarjeta-envoltura");
  tarjetaEnvoltura.dataset.index = indiceGlobal;
  clasesLaterales.forEach((clase) =>
    tarjetaEnvoltura.appendChild(
      Object.assign(document.createElement("section"), { className: clase })
    )
  );
  const tarjeta = document.createElement("section");
  tarjeta.classList.add("tarjeta");
  const miniatura = document.createElement("section");
  miniatura.classList.add("miniatura");
  miniatura.dataset.index = indiceGlobal;
  const imagen = document.createElement("img");
  imagen.src = cancion?.imagen || "/Blurryface.png";
  imagen.alt = "miniatura de pista";
  imagen.crossOrigin = "Anonymous";
  miniatura.appendChild(imagen);
  imagen.onload = async () => {
    try {
      const respuestaColor = await fetch(
        `http://localhost:5500/colorImagen/${cancion?.imagen?.replace(
          /^\//,
          ""
        )}`
      );
      const color = await respuestaColor.json();
      const [r, g, b] = color?.color;
      tarjetaEnvoltura
        .querySelectorAll(
          ".lateral-izquierdo, .lateral-inferior, .esquina-superior, .esquina-inferior, .lateral-superior, .lateral-derecho"
        )
        .forEach((el) => {
          if (
            [
              "lateral-izquierdo",
              "lateral-inferior",
              "lateral-superior",
              "lateral-derecho",
            ].includes(el.className)
          )
            el.style.background = `rgb(${r},${g},${b})`;
          else if (el.classList.contains("esquina-superior"))
            el.style.borderRight = `0.4rem solid rgb(${r},${g},${b})`;
          else if (el.classList.contains("esquina-inferior"))
            el.style.borderTop = `0.4rem solid rgb(${r},${g},${b})`;
        });
      tarjetaEnvoltura.style.background = `linear-gradient(to right, rgba(${r},${g},${b},1) 0%, rgba(${r},${g},${b},0.95) 50%, rgba(${r},${g},${b},0.9) 80%, rgba(0, 0, 0, 1) 310%)`;
      ["webkitMaskImage", "maskImage"].forEach((prop) => {
        imagen.style[
          prop
        ] = `linear-gradient(to right, rgba(${r}, ${g}, ${b}, 0), rgba(${r}, ${g}, ${b}, 1))`;
        imagen.style[prop.replace("Image", "Repeat")] = "no-repeat";
        imagen.style[prop.replace("Image", "Size")] = "100% 100%";
      });
    } catch (e) {
      tarjetaEnvoltura.style.background = "#000";
    }
  };
  const enlace = document.createElement("a");
  enlace.href = cancion.url || "#";
  enlace.target = "_blank";
  enlace.title = `${cancion.nombre} en Spotify`;
  enlace.appendChild(miniatura);
  tarjeta.appendChild(enlace);
  const boton = document.createElement("button");
  const nombreSeguro = (cancion.nombre || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "_");
  boton.id = `cancion_${indiceGlobal}_${nombreSeguro}`;
  boton.dataset.index = indiceGlobal;
  boton.dataset.name = cancion.nombre || "—";
  const audio = document.createElement("audio");
  audio.id = boton.id + "_audio";
  audio.dataset.index = indiceGlobal;
  audio.src = cancion.ruta || "";
  audio.addEventListener("loadedmetadata", () => {
    const dur = tarjetaEnvoltura.querySelector(".duracion");
    if (dur) dur.textContent = `00:00 / ${formatearTiempo(audio.duration)}`;
  });
  const overlay = document.createElement("section");
  overlay.title = cancion?.nombre;
  overlay.classList.add("overlay");
  overlay.dataset.index = indiceGlobal;
  Object.assign(overlay.style, {
    position: "absolute",
    width: "100%",
    height: "100%",
    cursor: "pointer",
    zIndex: "10",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "0.5rem",
    boxSizing: "border-box",
  });
  const tiempo = Object.assign(document.createElement("span"), {
    className: "tiempo",
    textContent: `${cancion?.numero.toString().padStart(2, "0")} / ${
      cancion.anio || "----"
    }`,
  });
  tiempo.style.pointerEvents = "none";
  const duracion = Object.assign(document.createElement("span"), {
    className: "duracion",
    textContent: "Cargando...",
  });
  duracion.style.pointerEvents = "none";
  const h1Overlay = Object.assign(document.createElement("h1"), {
    className: "titulo",
    textContent:
      cancion?.nombre.length > 50
        ? cancion?.nombre.slice(0, 50) + "..."
        : cancion?.nombre,
  });
  const seccionTitulo = document.createElement("section");
  seccionTitulo.classList.add("seccionTitulo");
  seccionTitulo.appendChild(h1Overlay);
  overlay.append(seccionTitulo, tiempo, duracion);
  tarjetaEnvoltura.style.position = "relative";
  let arrastrando = false,
    inicioArrastreX = 0,
    movido = false;
  const calcularProgreso = (evt, barra, audioEl) => {
    const rect = barra.getBoundingClientRect();
    const offsetX = evt.clientX - rect.left;
    return Math.max(0, Math.min(1, offsetX / rect.width)) * audioEl.duration;
  };
  const actualizarOverlay = (t, audioEl, overlayEl) =>
    (overlayEl.style.background = `linear-gradient(to right, #9147ff88 ${
      (t / audioEl.duration) * 100 || 0
    }%, transparent ${(t / audioEl.duration) * 100 || 0}%)`);
  overlay.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    inicioArrastreX = e.clientX;
    movido = false;
    arrastrando = true;
    audio.isArrastrando = true;
  });
  document.addEventListener("mousemove", (e) => {
    if (!arrastrando) return;
    if (Math.abs(e.clientX - inicioArrastreX) > 5) movido = true;
    if (movido) {
      actualizarOverlay(calcularProgreso(e, overlay, audio), audio, overlay);
    }
  });
  document.addEventListener("mouseup", (e) => {
    if (!arrastrando) return;
    if (!movido) {
      if (audio.paused) {
        actualizarTituloYFavicon(cancionesBlurryface[indiceGlobal]);
        boton.click();
      } else {
        audio.pause();
        overlay.style.transform = "";
        seccionTitulo.style.transform = "";
        overlay.querySelector("h1").textContent = `▶️ ${truncarNombre(
          boton.dataset.name
        )}`;
        resetearEstado(indiceActual);
      }
    } else {
      audio.currentTime = calcularProgreso(e, overlay, audio);
      actualizarOverlay(audio.currentTime, audio, overlay);
    }
    arrastrando = false;
    audio.isArrastrando = false;
  });
  overlay.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    inicioArrastreX = t.clientX;
    movido = false;
    arrastrando = true;
    audio.isArrastrando = true;
  });
  overlay.addEventListener("touchmove", (e) => {
    if (!arrastrando) return;
    const t = e.touches[0];
    if (Math.abs(t.clientX - inicioArrastreX) > 5) movido = true;
    if (movido)
      actualizarOverlay(calcularProgreso(t, overlay, audio), audio, overlay);
  });
  overlay.addEventListener("touchend", (e) => {
    if (!arrastrando) return;
    if (!movido) {
      if (audio.paused) boton.click();
      else audio.pause();
    } else {
      const t = e.changedTouches[0];
      audio.currentTime = calcularProgreso(t, overlay, audio);
      actualizarOverlay(audio.currentTime, audio, overlay);
    }
    arrastrando = false;
    audio.isArrastrando = false;
  });
  tarjetaEnvoltura.append(boton, audio, tarjeta, overlay);
  return { tarjetaEnvoltura, boton, audio, duracion, tarjeta, overlay };
};

const agruparPorAlbum = (canciones) =>
  canciones.reduce((acc, c) => {
    if (!acc[c.album]) acc[c.album] = [];
    acc[c.album].push(c);
    return acc;
  }, {});

const renderizarCanciones = (canciones) => {
  cancionesBlurryface.length = 0;
  cancionesBlurryface.push(...canciones);

  cancionesBlurryface.sort((a, b) => a.numero - b.numero);
  cancionesBlurryface.sort((a, b) => a.album.localeCompare(b.album));

  mapaIndice.clear();
  cancionesBlurryface.forEach((c, idx) => mapaIndice.set(c.ruta, idx));

  const cancionesPorAlbum = agruparPorAlbum(cancionesBlurryface);

  const seccionExistente = document.querySelector(".seccion");
  if (seccionExistente) seccionExistente.remove();

  const seccionNueva = document.createElement("section");
  seccionNueva.classList.add("seccion");

  for (const album in cancionesPorAlbum) {
    const seccionAlbum = document.createElement("section");
    seccionAlbum.classList.add("album");

    const tituloAlbum = document.createElement("h2");
    tituloAlbum.textContent = album;
    seccionAlbum.appendChild(tituloAlbum);

    const seccionPrincipal = document.createElement("section");
    seccionPrincipal.classList.add("seccionPrincipal");

    cancionesPorAlbum[album].forEach((cancion) => {
      const indiceGlobal =
        mapaIndice.get(cancion.ruta) ??
        cancionesBlurryface.findIndex((c) => c.ruta === cancion.ruta);
      const { tarjetaEnvoltura, boton, audio, duracion, tarjeta, overlay } =
        crearTarjeta(cancion, indiceGlobal);

      seccionPrincipal.appendChild(tarjetaEnvoltura);

      boton.addEventListener("click", (e) => {
        if (e.button !== 0) return;
        if (audio.paused) {
          document.querySelectorAll("audio").forEach((a) => {
            if (a !== audio) {
              a.pause();
              a.currentTime = 0;
              if (a._timeUpdateFunc) {
                a.removeEventListener("timeupdate", a._timeUpdateFunc);
                a._timeUpdateFunc = null;
              }
            }
          });
          resetearEstado(indiceGlobal);
          activarAudio(audio, boton, duracion, tarjeta, indiceGlobal, overlay);
        } else {
          audio.pause();
          overlay.querySelector("h1").textContent = `⏸️ ${truncarNombre(
            boton.dataset.name
          )}`;
          overlay.style.background = `linear-gradient(to right, #23055288 ${
            (audio.currentTime / audio.duration) * 100 || 0
          }%, transparent ${(audio.currentTime / audio.duration) * 100 || 0}%)`;
          resetearEstado(indiceActual);
        }
      });

      audio.addEventListener("ended", () => {
        overlay.querySelector("h1").textContent = `▶️ ${truncarNombre(
          boton.dataset.name
        )}`;
        limpiarColorBoton(boton);
        const albumActual = cancionesBlurryface[indiceActual].album;
        const cancionesDelAlbum = cancionesPorAlbum[albumActual];
        const idxEnAlbum = cancionesDelAlbum.findIndex(
          (c) => c.ruta === cancionesBlurryface[indiceActual].ruta
        );
        const siguienteIdxEnAlbum = (idxEnAlbum + 1) % cancionesDelAlbum.length;
        if (siguienteIdxEnAlbum !== 0) {
          const siguienteCancion = cancionesDelAlbum[siguienteIdxEnAlbum];
          const siguienteIndiceGlobal = mapaIndice.get(siguienteCancion.ruta);
          if (typeof siguienteIndiceGlobal === "number") {
            const siguienteBoton = document.querySelector(
              `button[data-index="${siguienteIndiceGlobal}"]`
            );
            const siguienteAudio =
              siguienteBoton?.parentElement.querySelector("audio");
            actualizarTituloYFavicon(
              cancionesBlurryface[siguienteIndiceGlobal]
            );
            if (siguienteBoton && siguienteAudio) {
              resetearEstado(siguienteIndiceGlobal);
              const duracionSig =
                siguienteBoton.parentElement.querySelector(".duracion");
              const tarjetaSig =
                siguienteBoton.parentElement.querySelector(".tarjeta");
              const overlaySig =
                siguienteBoton.parentElement.querySelector(".overlay");
              activarAudio(
                siguienteAudio,
                siguienteBoton,
                duracionSig,
                tarjetaSig,
                siguienteIndiceGlobal,
                overlaySig
              );
            }
          }
        } else {
          const albums = Object.keys(cancionesPorAlbum).sort();
          const idxAlbumActual = albums.indexOf(albumActual);
          const idxSiguienteAlbum = (idxAlbumActual + 1) % albums.length;
          const cancionesSiguienteAlbum =
            cancionesPorAlbum[albums[idxSiguienteAlbum]];
          const siguienteCancionAlbum = cancionesSiguienteAlbum[0];
          const siguienteIndiceGlobalAlbum = mapaIndice.get(
            siguienteCancionAlbum.ruta
          );
          actualizarTituloYFavicon(
            cancionesBlurryface[siguienteIndiceGlobalAlbum]
          );
          if (typeof siguienteIndiceGlobalAlbum === "number") {
            const siguienteBotonAlbum = document.querySelector(
              `button[data-index="${siguienteIndiceGlobalAlbum}"]`
            );
            const siguienteAudioAlbum =
              siguienteBotonAlbum?.parentElement.querySelector("audio");
            if (siguienteBotonAlbum && siguienteAudioAlbum) {
              resetearEstado(siguienteIndiceGlobalAlbum);
              const duracionSig =
                siguienteBotonAlbum.parentElement.querySelector(".duracion");
              const tarjetaSig =
                siguienteBotonAlbum.parentElement.querySelector(".tarjeta");
              const overlaySig =
                siguienteBotonAlbum.parentElement.querySelector(".overlay");
              activarAudio(
                siguienteAudioAlbum,
                siguienteBotonAlbum,
                duracionSig,
                tarjetaSig,
                siguienteIndiceGlobalAlbum,
                overlaySig
              );
            }
          }
        }
      });
    });

    seccionAlbum.appendChild(seccionPrincipal);
    seccionNueva.appendChild(seccionAlbum);
  }
  document.body.appendChild(seccionNueva);
};

// Crear barra de búsqueda
const buscadorWrapper = document.createElement("section");
buscadorWrapper.classList.add("contenedor-canciones");

const inputBusqueda = document.createElement("input");
inputBusqueda.type = "text";
inputBusqueda.placeholder = "Buscar canción, álbum o artista...";
inputBusqueda.classList.add("buscador");

buscadorWrapper.appendChild(inputBusqueda);
document.body.insertBefore(buscadorWrapper, document.body.firstChild);

const buscarCanciones = (query, canciones) => {
  query = query.toLowerCase().trim();
  if (!query) return canciones;

  return canciones.filter(
    (c) =>
      (c.nombre && c.nombre.toLowerCase().includes(query)) ||
      (c.album && c.album.toLowerCase().includes(query)) ||
      (c.artista && c.artista.toLowerCase().includes(query))
  );
};

const mostrarMensajeNoEncontrado = (query) => {
  const existente = document.querySelector(".no-encontrado");
  if (existente) existente.remove();

  const mensaje = document.createElement("section");
  mensaje.classList.add("no-encontrado");

  const truncado =
    query.length > 30 ? query.slice(0, 27).trim() + "..." : query;

  mensaje.textContent = `No se encontró "${truncado}"`;
  document.body.appendChild(mensaje);
};
inputBusqueda.addEventListener("input", () => {
  const query = inputBusqueda.value.trim();

  if (query.length === 0) {
    const existente = document.querySelector(".no-encontrado");
    if (existente) existente.remove();
    renderizarCanciones(cancionesOriginales);
    return;
  }
  const resultados = buscarCanciones(query, cancionesBlurryface);

  const existente = document.querySelector(".no-encontrado");
  if (existente) existente.remove();

  if (resultados.length === 0) {
    const seccionExistente = document.querySelector(".seccion");
    if (seccionExistente) seccionExistente.remove();
    mostrarMensajeNoEncontrado(query);
  } else {
    renderizarCanciones(resultados);
  }
});

(async () => {
  const cancionesIniciales = (await obtenerCancionesDelServidor())?.length
    ? await obtenerCancionesDelServidor()
    : cancionesBlurryfaceEstatico;

  cancionesOriginales = [...cancionesIniciales];
  renderizarCanciones(cancionesIniciales);
})();
