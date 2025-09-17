const obtenerCancionesDelServidor = async () => {
  try {
    const response = await fetch("http://localhost:5500/archivos", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Error en la solicitud HTTP");
    const data = await response.json(); // Objeto { album: [canciones] }

    // Iterar agrupado por álbum y transformar en array plano (si deseas array plano)
    const canciones = [];
    for (const album in data) {
      if (data.hasOwnProperty(album)) {
        const cancionesAlbum = data[album];
        cancionesAlbum.forEach((archivo) => {
          const nombreLimpio = archivo?.nombre
            .replace(/\.[^/.]+$/, "")
            .replace(/^\d+\s*-\s*/, "");
          const partes = nombreLimpio.split(" - ");
          const artista = partes.length > 1 ? partes[0].trim() : "Desconocido";
          const titulo =
            partes.length > 1 ? partes[1].trim() : partes[0].trim();
          canciones.push({
            numero: archivo?.numero,
            artista,
            nombre: titulo,
            anio: archivo?.anio,
            ruta: archivo?.ruta,
            url: "#",
            imagen: archivo?.imagen || "/Blurryface.png",
            album,
          });
        });
      }
    }
    return canciones;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
};

const cancionesBlurryfaceEstatico = [
  {
    numero: 8,
    nombre: "Doubt",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Doubt.mp3",
    imagen: "/imagenes/twenty one pilots - Doubt.png",
  },
  {
    numero: 4,
    nombre: "Fairly Local",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Fairly Local.mp3",
    imagen: "/imagenes/twenty one pilots - Fairly Local.png",
  },
  {
    numero: 14,
    nombre: "Goner",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Goner.mp3",
    imagen: "/imagenes/twenty one pilots - Goner.png",
  },
  {
    numero: 1,
    nombre: "Heavydirtysoul",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Heavydirtysoul.mp3",
    imagen: "/imagenes/twenty one pilots - Heavydirtysoul.png",
  },
  {
    numero: 12,
    nombre: "Hometown",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Hometown.mp3",
    imagen: "/imagenes/twenty one pilots - Hometown.png",
  },
  {
    numero: 6,
    nombre: "Lane Boy",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Lane Boy.mp3",
    imagen: "/imagenes/twenty one pilots - Lane Boy.png",
  },
  {
    numero: 11,
    nombre: "Message Man",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Message Man.mp3",
    imagen: "/imagenes/twenty one pilots - Message Man.png",
  },
  {
    numero: 13,
    nombre: "Not Today",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Not Today.mp3",
    imagen: "/imagenes/twenty one pilots - Not Today.png",
  },
  {
    numero: 9,
    nombre: "Polarize",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Polarize.mp3",
    imagen: "/imagenes/twenty one pilots - Polarize.png",
  },
  {
    numero: 3,
    nombre: "Ride",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Ride.mp3",
    imagen: "/imagenes/twenty one pilots - Ride.png",
  },
  {
    numero: 2,
    nombre: "Stressed Out",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Stressed Out.mp3",
    imagen: "/imagenes/twenty one pilots - Stressed Out.png",
  },
  {
    numero: 5,
    nombre: "Tear in My Heart",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - Tear in My Heart.mp3",
    imagen: "/imagenes/twenty one pilots - Tear in My Heart.png",
  },
  {
    numero: 7,
    nombre: "The Judge",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - The Judge.mp3",
    imagen: "/imagenes/twenty one pilots - The Judge.png",
  },
  {
    numero: 10,
    nombre: "We Don't Believe What's on TV",
    artista: "Twenty One Pilots",
    ruta: "/canciones/twenty one pilots - We Don't Believe What's on TV.mp3",
    imagen: "/imagenes/twenty one pilots - We Don't Believe What's on TV.png",
  },
];

const cancionesBlurryface = (await obtenerCancionesDelServidor())
  ? await obtenerCancionesDelServidor()
  : cancionesBlurryfaceEstatico;

cancionesBlurryface.sort((a, b) => a?.numero - b?.numero);
cancionesBlurryface.sort((a, b) => a?.album.localeCompare(b?.album));
// -- después de obtener y ordenar cancionesBlurryface --
const indexMap = new Map();
cancionesBlurryface.forEach((c, idx) => indexMap.set(c.ruta, idx));

// helpers (sin cambios importantes salvo uso de dataset en crearTarjeta)
const clasesLaterales = [
  "lateral-izquierdo",
  "lateral-derecho",
  "lateral-inferior",
  "lateral-superior",
  "esquina-superior",
  "esquina-inferior",
];

const titulos = ["titulo", "tiempo", "duracion"];

const formatearTiempo = (segundos) => {
  const m = Math.floor(segundos / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(segundos % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
};

const clearButtonColor = (boton) => {
  boton.style.background = "";
  boton.style.color = "";
  boton.style.boxShadow = "";
};

let indiceActual = null;

// resetear Estado: ahora usa data-index (índice global) en vez de confiar en el orden DOM
const resetearEstado = (excluirIndice = null) => {
  // reset tarjetas visuales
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
    const idx = Number(el.dataset.index);
    if (idx !== excluirIndice) el.style.boxShadow = "";
  });

  titulos.forEach((clase) =>
    document.querySelectorAll(`.${clase}`).forEach((el) => {
      el.style.transform = "";
    })
  );

  // iterar sobre cada envoltura y usar su data-index
  document.querySelectorAll(".tarjeta-envoltura").forEach((envoltura) => {
    const boton = envoltura.querySelector("button");
    const idx = Number(boton.dataset.index);
    if (idx !== excluirIndice) clearButtonColor(boton);
    boton.style.transform = "";

    const audio = envoltura.querySelector("audio");
    const duracionElem = envoltura.querySelector(".duracion");
    const overlay = envoltura.querySelector(".overlay");

    if (audio) {
      audio.pause();
      if (idx !== excluirIndice) {
        const tituloCancion = overlay.querySelector("h1");
        tituloCancion.textContent =
          boton.dataset.name || cancionesBlurryface[idx]?.nombre || "—";
        audio.currentTime = 0;
      }

      if (audio._timeUpdateFunc) {
        audio.removeEventListener("timeupdate", audio._timeUpdateFunc);
        audio._timeUpdateFunc = null;
      }

      if (duracionElem && idx !== excluirIndice) {
        const total = isNaN(audio.duration)
          ? "00:00"
          : formatearTiempo(audio.duration);
        duracionElem.textContent = `00:00 / ${total}`;
      }
    }

    if (overlay && idx !== excluirIndice) {
      overlay.style.background = "";
      overlay.style.transform = "";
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
    if (audio.isDragging) return;
    const actual = formatearTiempo(audio.currentTime);
    duracionElem.textContent = `${actual} / ${duracionTotal}`;
    const progreso = (audio.currentTime / audio.duration) * 100 || 0;
    overlay.style.background = `linear-gradient(to right, #9147ff88 ${progreso}%, transparent ${progreso}%)`;
  };

  if (!audio._timeUpdateFunc) {
    audio._timeUpdateFunc = actualizarProgreso;
    audio.addEventListener("timeupdate", actualizarProgreso);
  }

  if (audio.currentTime === 0) {
    overlay.style.background =
      "linear-gradient(to right, red 0%, transparent 0%)";
  }

  const h1Overlay = overlay.querySelector("h1");
  const tiempo = overlay.querySelector(".tiempo");
  const duracion = overlay.querySelector(".duracion");

  boton.style.transform = "translate3d(6px, -6px, 0px)";
  tarjeta.style.transform = "translate3d(6px, -6px, 0px)";
  h1Overlay.style.transform = "translate3d(6px, -6px, 0px)";
  tiempo.style.transform = "translate3d(6px, -6px, 0px)";
  duracion.style.transform = "translate3d(6px, -6px, 0px)";

  // Manipular esquinas desde la propia tarjeta (no desde un NodeList global)
  const envoltura = boton.parentElement;
  const esquinaSup = envoltura.querySelector(".esquina-superior");
  const esquinaInf = envoltura.querySelector(".esquina-inferior");
  const lateralSuperior = envoltura.querySelector(".lateral-superior");
  if (lateralSuperior)
    lateralSuperior.style.transform = "translateY(-0.4rem) scale(1)";
  if (esquinaSup) esquinaSup.style.transform = "translateY(-0.4rem) scale(1)";
  if (esquinaInf) esquinaInf.style.transform = "translateX(0.4rem) scale(1)";

  // transformar sólo el overlay actual (ya lo tenemos)
  overlay.style.transform = "translate3d(6px, -6px, 0px)";
  h1Overlay.textContent = `⏸️ ${
    boton.dataset.name || cancionesBlurryface[indiceGlobal].nombre || ""
  }`;

  audio.play();
  indiceActual = indiceGlobal;
};

// crearTarjeta ahora recibe índice global y asigna dataset-* para referencia fiable
const crearTarjeta = (cancion, indiceGlobal) => {
  const tarjetaEnvoltura = document.createElement("section");
  tarjetaEnvoltura.classList.add("tarjeta-envoltura");
  tarjetaEnvoltura.dataset.index = indiceGlobal;

  clasesLaterales.forEach((clase) => {
    const lateral = document.createElement("section");
    lateral.classList.add(clase);
    tarjetaEnvoltura.appendChild(lateral);
  });

  const tarjeta = document.createElement("section");
  tarjeta.classList.add("tarjeta");

  const miniatura = document.createElement("section");
  miniatura.classList.add("miniatura");

  miniatura.dataset.index = indiceGlobal;

  const imagen = document.createElement("img");
  imagen.src = cancion?.imagen || "/Blurryface.png";
  imagen.alt = "clip thumbnail";
  imagen.crossOrigin = "Anonymous";
  miniatura.appendChild(imagen);
  imagen.onload = async () => {
    try {
      const resultadoImagen = await fetch(
        `http://localhost:5500/colorImagen/${cancion?.imagen?.replace(
          /^\//,
          ""
        )}`
      );

      const color = await resultadoImagen?.json();
      const [r, g, b] = color?.color;
      const esquinaElementos = tarjetaEnvoltura.querySelectorAll(
        ".lateral-izquierdo, .lateral-inferior, .esquina-superior, .esquina-inferior, .lateral-superior, .lateral-derecho"
      );

      esquinaElementos.forEach((el) => {
        const classList = el.classList;
        if (
          classList.contains("lateral-izquierdo") ||
          classList.contains("lateral-inferior") ||
          classList.contains("lateral-superior") ||
          classList.contains("lateral-derecho")
        ) {
          el.style.background = `rgb(${r},${g},${b})`;
        } else {
          if (classList.contains("esquina-superior")) {
            el.style.borderRight = `0.4rem solid rgb(${r},${g},${b})`;
          } else if (classList.contains("esquina-inferior")) {
            el.style.borderTop = `0.4rem solid rgb(${r},${g},${b})`;
          }
        }
      });

      // Fondo más fuerte y extendido hacia la derecha
      tarjetaEnvoltura.style.background = `
      linear-gradient(to right,
        rgba(${r},${g},${b},1) 0%,
        rgba(${r},${g},${b},0.95) 50%,
        rgba(${r},${g},${b},0.9) 80%,
        rgba(0,0,0,1) 100%)
    `;

      imagen.style.webkitMaskImage = `linear-gradient(to right, rgba(${r}, ${g}, ${b}, 0), rgba(${r}, ${g}, ${b}, 1))`;
      imagen.style.webkitMaskRepeat = "no-repeat";
      imagen.style.webkitMaskSize = "100% 100%";

      imagen.style.maskImage = `linear-gradient(to right, rgba(${r}, ${g}, ${b}, 0), rgba(${r}, ${g}, ${b}, 1))`;
      imagen.style.maskRepeat = "no-repeat";
      imagen.style.maskSize = "100% 100%";
    } catch (e) {
      console.warn("No se pudo extraer color:", e);
      tarjetaEnvoltura.style.background = "#000000";
    }
  };

  // --- DIFUMINADO IZQUIERDO CON COLOR THIEF ---

  const enlace = document.createElement("a");
  enlace.href = cancion.url || "#";
  enlace.target = "_blank";
  enlace.title = `${cancion.nombre} en Spotify`;

  enlace.appendChild(miniatura);
  tarjeta.appendChild(enlace);

  const boton = document.createElement("button");
  // id único usando índice global para evitar duplicados
  const safeName = (cancion.nombre || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "_");
  const id = `song_${indiceGlobal}_${safeName}`;
  boton.id = id;
  boton.dataset.index = indiceGlobal;
  boton.dataset.name = cancion.nombre || "—";

  const audio = document.createElement("audio");
  audio.id = id + "_audio";
  audio.dataset.index = indiceGlobal;
  audio.src = cancion.ruta || "";
  audio.addEventListener("loadedmetadata", () => {
    const dur = tarjetaEnvoltura.querySelector(".duracion");
    if (dur) dur.textContent = `00:00 / ${formatearTiempo(audio.duration)}`;
  });

  const overlay = document.createElement("section");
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

  const tiempo = document.createElement("span");
  tiempo.classList.add("tiempo");
  tiempo.textContent = `${cancion?.numero.toString().padStart(2, "0")} / ${
    cancion.anio || "----"
  }`;
  tiempo.style.pointerEvents = "none";

  const duracion = document.createElement("span");
  duracion.classList.add("duracion");
  duracion.textContent = "Cargando...";
  duracion.style.pointerEvents = "none";

  const h1Overlay = document.createElement("h1");
  h1Overlay.classList.add("titulo");
  h1Overlay.textContent = cancion?.nombre;
  const seccionTitulo = document.createElement("section");
  seccionTitulo.classList.add("seccionTitulo");
  seccionTitulo.appendChild(h1Overlay);
  overlay.append(seccionTitulo, tiempo, duracion);
  tarjetaEnvoltura.style.position = "relative";
  let isDragging = false;
  let dragStartX = 0;
  let moved = false;

  const calcularProgreso = (evento, barraElemento, audioElemento) => {
    const rect = barraElemento.getBoundingClientRect();
    const offsetX = evento.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, offsetX / rect.width));
    return percentage * audioElemento.duration;
  };

  const actualizarOverlay = (tiempo, audioElemento, overlayElemento) => {
    const progreso = (tiempo / audioElemento.duration) * 100 || 0;
    overlayElemento.style.background = `linear-gradient(to right, #9147ff88 ${progreso}%, transparent ${progreso}%)`;
  };

  // --- drag con mouse ---
  overlay.addEventListener("mousedown", (e) => {
    dragStartX = e.clientX;
    moved = false;
    isDragging = true;
    audio.isDragging = true;
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    if (Math.abs(e.clientX - dragStartX) > 5) moved = true; // umbral
    if (moved) {
      const tiempoPreview = calcularProgreso(e, overlay, audio);
      actualizarOverlay(tiempoPreview, audio, overlay); // solo visual, sin tocar audio.currentTime
    }
  });

  document.addEventListener("mouseup", (e) => {
    if (!isDragging) return;
    if (!moved) {
      // click normal
      if (audio.paused) {
        document.title = `${cancion?.nombre} - ${cancion?.album}`;
        const link =
          document.querySelector("link[rel='icon']") ||
          document.querySelector("link[rel='shortcut icon']");
        if (!link) {
          link = document.createElement("link");
          link.rel = "icon";
          document.head.appendChild(link);
        }
        link.href = cancion?.imagen;
        boton.click(); // reproducir
      } else {
        audio.pause();
        const h1Overlay = overlay.querySelector("h1");
        document.querySelectorAll(".overlay").forEach((el) => {
          el.style.transform = "";
        });
        h1Overlay.textContent = `▶️ ${boton.dataset.name || "—"}`;
        resetearEstado(indiceActual);
      }
    } else {
      // aplicar el cambio de tiempo recién al soltar
      const tiempoFinal = calcularProgreso(e, overlay, audio);
      audio.currentTime = tiempoFinal;
      actualizarOverlay(tiempoFinal, audio, overlay);
    }
    isDragging = false;
    audio.isDragging = false;
  });

  // --- soporte táctil ---
  overlay.addEventListener("touchstart", (e) => {
    const touch = e.touches[0];
    dragStartX = touch.clientX;
    moved = false;
    isDragging = true;
    audio.isDragging = true;
  });

  overlay.addEventListener("touchmove", (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    if (Math.abs(touch.clientX - dragStartX) > 5) moved = true;
    if (moved) {
      const tiempoPreview = calcularProgreso(touch, overlay, audio);
      actualizarOverlay(tiempoPreview, audio, overlay);
    }
  });

  overlay.addEventListener("touchend", (e) => {
    if (!isDragging) return;
    if (!moved) {
      if (audio.paused) {
        boton.click();
      } else {
        audio.pause();
      }
    } else {
      const touch = e.changedTouches[0];
      const tiempoFinal = calcularProgreso(touch, overlay, audio);
      audio.currentTime = tiempoFinal;
      actualizarOverlay(tiempoFinal, audio, overlay);
    }
    isDragging = false;
    audio.isDragging = false;
  });

  tarjetaEnvoltura.append(boton, audio, tarjeta, overlay);
  return { tarjetaEnvoltura, boton, audio, duracion, tarjeta, overlay };
};

// Agrupar por álbum y renderizar: usamos el indexMap para pasar índices globales
const agruparPorAlbum = (canciones) => {
  const agrupado = {};
  canciones.forEach((cancion) => {
    if (!agrupado[cancion.album]) agrupado[cancion.album] = [];
    agrupado[cancion.album].push(cancion);
  });
  return agrupado;
};

const cancionesPorAlbum = agruparPorAlbum(cancionesBlurryface);

// Construcción del DOM
const seccion = document.createElement("section");
seccion.classList.add("seccion");

for (const album in cancionesPorAlbum) {
  const seccionAlbum = document.createElement("section");
  seccionAlbum.classList.add("album");

  const tituloAlbum = document.createElement("h2");
  tituloAlbum.textContent = album;
  seccionAlbum.appendChild(tituloAlbum);

  const seccionPrincipal = document.createElement("section");
  seccionPrincipal.classList.add("seccionPrincipal");

  cancionesPorAlbum[album].forEach((cancion) => {
    const indiceGlobal = indexMap.get(cancion.ruta);
    // si no encontramos índice (por alguna razón), calculamos fallback
    const idx =
      typeof indiceGlobal === "number"
        ? indiceGlobal
        : cancionesBlurryface.findIndex((c) => c.ruta === cancion.ruta);

    const { tarjetaEnvoltura, boton, audio, duracion, tarjeta, overlay } =
      crearTarjeta(cancion, idx);
    seccionPrincipal.appendChild(tarjetaEnvoltura);

    // Eventos: usamos idx (índice global) y atributos dataset para coherencia
    boton.addEventListener("click", () => {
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

        resetearEstado(idx);
        activarAudio(audio, boton, duracion, tarjeta, idx, overlay);
      } else {
        audio.pause();
        const h1Overlay = overlay.querySelector("h1");
        document.querySelectorAll(".overlay").forEach((el, idx) => {
          el.style.transform = "";
        });
        h1Overlay.textContent = `⏸️ ${boton.dataset.name || "—"}`;
        const progreso = (audio.currentTime / audio.duration) * 100 || 0;
        overlay.style.background = `linear-gradient(to right, #9147ff88 ${progreso}%, transparent ${progreso}%)`;
        resetearEstado(indiceActual);
      }
    });
    audio.addEventListener("ended", () => {
      const h1 = overlay.querySelector("h1");
      h1.textContent = `▶️ ${boton.dataset.name || "—"}`;
      clearButtonColor(boton);

      // Obtener el álbum actual de la canción que terminó
      const album = cancionesBlurryface[indiceActual].album;
      const cancionesDelAlbum = cancionesPorAlbum[album];

      // Buscar el índice dentro del álbum
      const idxEnAlbum = cancionesDelAlbum.findIndex(
        (c) => c.ruta === cancionesBlurryface[indiceActual].ruta
      );

      // Calcular siguiente índice en el álbum con bucle
      const siguienteIdxEnAlbum = (idxEnAlbum + 1) % cancionesDelAlbum.length;
      document.title = `${cancionesBlurryface[siguienteIdxEnAlbum]?.nombre} - ${
        cancionesBlurryface[idxEnAlbum + 1]?.album
      }`;
      // Encuentra un elemento link con el atributo rel="icon" o rel="shortcut icon"
      const link =
        document.querySelector("link[rel='icon']") ||
        document.querySelector("link[rel='shortcut icon']");

      // Si no se encuentra un link, crea uno nuevo
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }

      // Asigna la imagen de la siguiente canción como favicon
      // La validación `?.imagen` es excelente para evitar errores si la imagen no existe
      link.href = cancionesBlurryface[idxEnAlbum + 1]?.imagen;
      if (siguienteIdxEnAlbum !== 0) {
        // Obtener la canción siguiente en ese álbum
        const siguienteCancion = cancionesDelAlbum[siguienteIdxEnAlbum];

        // Obtener índice global de la siguiente canción para reproducir
        const siguienteIndiceGlobal = indexMap.get(siguienteCancion.ruta);

        if (typeof siguienteIndiceGlobal === "number") {
          const siguienteBoton = document.querySelector(
            `button[data-index="${siguienteIndiceGlobal}"]`
          );

          const siguienteAudio =
            siguienteBoton?.parentElement.querySelector("audio");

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
        // Terminó el álbum, pasar al siguiente álbum

        // Obtener listado ordenado de álbumes
        const albums = Object.keys(cancionesPorAlbum).sort();

        // Encontrar índice del álbum actual
        const idxAlbumActual = albums.indexOf(album);

        // Calcular índice del siguiente álbum con bucle
        const idxSiguienteAlbum = (idxAlbumActual + 1) % albums.length;

        // Obtener canciones del siguiente álbum
        const cancionesSiguienteAlbum =
          cancionesPorAlbum[albums[idxSiguienteAlbum]];

        // Obtener la primera canción del siguiente álbum
        const siguienteCancionAlbum = cancionesSiguienteAlbum[0];

        // Obtener índice global de esa canción
        const siguienteIndiceGlobalAlbum = indexMap.get(
          siguienteCancionAlbum.ruta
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
  seccion.appendChild(seccionAlbum);
}

document.body.appendChild(seccion);
