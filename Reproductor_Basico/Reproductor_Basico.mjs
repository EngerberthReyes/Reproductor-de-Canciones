const canciones = [
  {
    titulo: "Lavish",
    artista: "Twenty One Pilots",
    album: "Clancy",
    ruta: "./Lavish.mp3",
    portada: "./Clancy.png",
  },
  {
    titulo: "La Mochila del Mundo",
    artista: "Alan Sutton",
    album: "Algo Tiene Que Cambiar",
    ruta: "./La Mochila del Mundo.mp3",
    portada: "./Algo Tiene Que Cambiar.png",
  },
  {
    titulo: "Ride",
    artista: "Twenty One Pilots",
    album: "Blurryface",
    ruta: "./Ride.mp3",
    portada: "./Blurryface.png",
  },
];

let temporizadorFondo = null;
let tokenPortadaActual = 0;
const instanciaColorThief =
  typeof window.ColorThief === "function" ? new window.ColorThief() : null;

const actualizarFavicon = (rutaPortada) => {
  if (!rutaPortada) return;
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.href = rutaPortada;
};

const obtenerRgbPortada = (elementoPortada) => {
  if (
    instanciaColorThief &&
    typeof instanciaColorThief.getColor === "function"
  ) {
    return instanciaColorThief.getColor(elementoPortada);
  }
  if (typeof window.ColorThief?.getColorSync === "function") {
    const resultado = window.ColorThief.getColorSync(elementoPortada);
    if (Array.isArray(resultado)) return resultado;
    if (Array.isArray(resultado?.srgb)) return resultado.srgb;
  }
  throw new Error("No se pudo obtener RGB de la portada");
};

const cargarPortada = (indice) => {
  const cancion = canciones[indice];
  const elementoPortada = document.querySelector(".portada-imagen");
  const fondo = document.querySelector(".fondo");
  const fondoSiguiente = document.querySelector(".fondo-siguiente");
  if (!cancion || !elementoPortada || !fondo || !fondoSiguiente) return;

  const token = ++tokenPortadaActual;
  actualizarFavicon(cancion.portada);
  elementoPortada.classList.add("cambiando");

  const aplicarFondoSuave = (nuevoGradiente) => {
    if (token !== tokenPortadaActual) return;
    clearTimeout(temporizadorFondo);
    fondoSiguiente.style.transition = "none";
    fondoSiguiente.classList.remove("activa");
    fondoSiguiente.style.background = nuevoGradiente;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (token !== tokenPortadaActual) return;
        fondoSiguiente.style.transition = "opacity 0.55s ease";
        fondoSiguiente.classList.add("activa");

        temporizadorFondo = setTimeout(() => {
          if (token !== tokenPortadaActual) return;
          fondo.style.background = nuevoGradiente;
          fondoSiguiente.style.transition = "none";
          fondoSiguiente.classList.remove("activa");
          fondoSiguiente.style.background = "transparent";
        }, 560);
      });
    });
  };

  elementoPortada.onload = null;
  elementoPortada.onerror = null;
  elementoPortada.crossOrigin = "anonymous";

  elementoPortada.onload = () => {
    if (token !== tokenPortadaActual) return;
    let gradiente = "#222";
    try {
      const [r, g, b] = obtenerRgbPortada(elementoPortada);
      gradiente = `
        linear-gradient(to right,
          rgba(${r}, ${g}, ${b}, 1) 0%,
          rgba(${r}, ${g}, ${b}, 0.95) 50%,
          rgba(${r}, ${g}, ${b}, 0.9) 80%,
          rgba(0, 0, 0, 1) 100%
        )
      `;
    } catch (e) {
      console.warn("No se pudo extraer color:", e);
    }

    aplicarFondoSuave(gradiente);
    requestAnimationFrame(() => {
      if (token === tokenPortadaActual) {
        elementoPortada.classList.remove("cambiando");
      }
    });
  };

  elementoPortada.onerror = () => {
    if (token !== tokenPortadaActual) return;
    aplicarFondoSuave("#222");
    elementoPortada.classList.remove("cambiando");
  };

  elementoPortada.src = cancion.portada;
};

class ControladorAudio {
  constructor(elementoAudio, songs) {
    this.audio = elementoAudio;
    this.canciones = songs;
    this.indiceActual = 0;
    this.isDragging = false;
    this.porcentajeArrastre = 0;
    this.bucleActivo = false;
    this.temporizadorTransicion = null;
    this.tokenCarga = 0;

    this.elementosDOM = {
      datosCancion: document.querySelector(".datos-cancion"),
      titulo: document.querySelector(".titulo-cancion"),
      artista: document.querySelector(".artista"),
      album: document.querySelector(".subtitulo-informacion"),
      duracion: document.querySelector(".duracion"),
      tiempoActual: document.querySelector(".tiempo-actual"),
      barraProgreso: document.querySelector(".barra-progreso"),
      progreso: document.querySelector(".progreso-actual"),
      progresoMover: document.querySelector(".progreso-mover"),
      playBtn: document.querySelector(".playpause"),
      prevBtn: document.querySelector(".prev"),
      nextBtn: document.querySelector(".next"),
      loopBtn: document.querySelector(".btn-bucle"),
    };

    this.cargarCancion(0, false, true);
    this.escucharEventosAudio();
    this.escucharEventosBotones();
  }

  aplicarDatosCancion = (cancion) => {
    this.elementosDOM.titulo.textContent = cancion.titulo;
    this.elementosDOM.artista.textContent = cancion.artista;
    this.elementosDOM.album.textContent = cancion.album;
    this.elementosDOM.duracion.textContent = this.formatoTiempo(
      this.audio.duration,
    );
    this.elementosDOM.tiempoActual.textContent = "00:00";
    this.establecerVisualProgreso(0);
  };

  cargarCancion = (indice, reproducirAuto = false, inmediato = false) => {
    const token = ++this.tokenCarga;
    this.indiceActual =
      (indice + this.canciones.length) % this.canciones.length;
    const cancion = this.canciones[this.indiceActual];
    const urlResuelta = new URL(cancion.ruta, window.location.href).href;
    const mismaFuente = this.audio.currentSrc === urlResuelta;

    clearTimeout(this.temporizadorTransicion);
    this.audio.pause();

    if (!mismaFuente || this.audio.readyState === 0) {
      this.audio.src = cancion.ruta;
      this.audio.load();
    } else {
      this.audio.currentTime = 0;
    }

    cargarPortada(this.indiceActual);

    if (inmediato || !this.elementosDOM.datosCancion) {
      this.aplicarDatosCancion(cancion);
      this.elementosDOM.datosCancion?.classList.remove("cambiando");
    } else {
      this.elementosDOM.datosCancion.classList.add("cambiando");
      this.temporizadorTransicion = setTimeout(() => {
        if (token !== this.tokenCarga) return;
        this.aplicarDatosCancion(cancion);
        requestAnimationFrame(() => {
          if (token === this.tokenCarga) {
            this.elementosDOM.datosCancion?.classList.remove("cambiando");
          }
        });
      }, 180);
    }

    if (reproducirAuto) {
      this.reproducir(token);
    }
  };

  reproducir = async (token = this.tokenCarga) => {
    if (token !== this.tokenCarga) return;
    try {
      await this.audio.play();
    } catch (err) {
      if (err.name !== "AbortError" && token === this.tokenCarga) {
        console.warn("No se pudo iniciar la reproducción:", err);
      }
    }
  };

  pausar = () => {
    this.audio.pause();
  };

  alternarPlayPause = () => {
    if (this.audio.paused) {
      this.reproducir(this.tokenCarga);
    } else {
      this.pausar();
    }
  };

  alternarBucle = () => {
    this.bucleActivo = !this.bucleActivo;
    this.audio.loop = this.bucleActivo;
    this.elementosDOM.loopBtn?.classList.toggle("activo", this.bucleActivo);
    this.elementosDOM.loopBtn?.classList.toggle("active", this.bucleActivo);
    this.elementosDOM.loopBtn?.setAttribute(
      "aria-pressed",
      String(this.bucleActivo),
    );
  };

  cancionAnterior = () => {
    const mantenerReproduccion = !this.audio.paused;
    this.cargarCancion(this.indiceActual - 1, mantenerReproduccion);
  };

  siguienteCancion = () => {
    const mantenerReproduccion = !this.audio.paused;
    this.cargarCancion(this.indiceActual + 1, mantenerReproduccion);
  };

  establecerVisualProgreso = (porcentaje) => {
    const clamped = Math.max(0, Math.min(1, porcentaje));
    const porc = clamped * 100;
    this.elementosDOM.progreso.style.width = `${porc}%`;
    this.elementosDOM.progresoMover.style.left = `${porc}%`;
  };

  calcularPorcentajeDesdeEvento = (event, barra) => {
    const punto = event.touches?.[0] ?? event.changedTouches?.[0] ?? event;
    const rect = barra.getBoundingClientRect();
    if (!rect.width) return 0;
    const offsetX = Math.max(
      0,
      Math.min(punto.clientX - rect.left, rect.width),
    );
    return offsetX / rect.width;
  };

  aplicarTiempoDesdePorcentaje = (porcentaje) => {
    if (!Number.isFinite(this.audio.duration) || this.audio.duration <= 0) {
      return;
    }
    this.audio.currentTime = porcentaje * this.audio.duration;
    this.elementosDOM.tiempoActual.textContent = this.formatoTiempo(
      this.audio.currentTime,
    );
  };

  actualizarProgreso = () => {
    if (!Number.isFinite(this.audio.duration) || this.audio.duration <= 0) {
      return;
    }
    const porcentaje = this.audio.currentTime / this.audio.duration;
    this.establecerVisualProgreso(porcentaje);
    this.elementosDOM.tiempoActual.textContent = this.formatoTiempo(
      this.audio.currentTime,
    );
  };

  formatoTiempo = (tiempo) => {
    if (!Number.isFinite(tiempo) || tiempo < 0) {
      return "00:00";
    }
    const minutos = Math.floor(tiempo / 60);
    const segundos = Math.floor(tiempo % 60);
    return `${minutos.toString().padStart(2, "0")}:${segundos
      .toString()
      .padStart(2, "0")}`;
  };

  escucharEventosAudio = () => {
    this.audio.addEventListener("play", () => {
      this.elementosDOM.playBtn?.classList.add("playing");
    });

    this.audio.addEventListener("pause", () => {
      this.elementosDOM.playBtn?.classList.remove("playing");
    });

    this.audio.addEventListener("timeupdate", () => {
      if (!this.isDragging) {
        this.actualizarProgreso();
      }
    });

    this.audio.addEventListener("loadedmetadata", () => {
      this.elementosDOM.duracion.textContent = this.formatoTiempo(
        this.audio.duration,
      );
    });

    this.audio.addEventListener("ended", () => {
      if (this.bucleActivo) return;
      this.cargarCancion(this.indiceActual + 1, true);
    });

    const barra = this.elementosDOM.barraProgreso;

    const iniciarArrastre = (e) => {
      this.isDragging = true;
      this.porcentajeArrastre = this.calcularPorcentajeDesdeEvento(e, barra);
      this.establecerVisualProgreso(this.porcentajeArrastre);
      if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
        this.elementosDOM.tiempoActual.textContent = this.formatoTiempo(
          this.porcentajeArrastre * this.audio.duration,
        );
      }
    };

    const moverArrastre = (e) => {
      if (!this.isDragging) return;
      this.porcentajeArrastre = this.calcularPorcentajeDesdeEvento(e, barra);
      this.establecerVisualProgreso(this.porcentajeArrastre);
      if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
        this.elementosDOM.tiempoActual.textContent = this.formatoTiempo(
          this.porcentajeArrastre * this.audio.duration,
        );
      }
    };

    const finalizarArrastre = (e) => {
      if (!this.isDragging) return;
      if (e) {
        this.porcentajeArrastre = this.calcularPorcentajeDesdeEvento(e, barra);
      }
      this.isDragging = false;
      this.establecerVisualProgreso(this.porcentajeArrastre);
      this.aplicarTiempoDesdePorcentaje(this.porcentajeArrastre);
    };

    barra.addEventListener("mousedown", iniciarArrastre);
    barra.addEventListener("touchstart", iniciarArrastre, { passive: true });

    window.addEventListener("mousemove", moverArrastre);
    window.addEventListener("touchmove", moverArrastre, { passive: true });

    window.addEventListener("mouseup", finalizarArrastre);
    window.addEventListener("touchend", finalizarArrastre);
  };

  escucharEventosBotones = () => {
    this.elementosDOM.playBtn?.addEventListener("click", () => {
      this.alternarPlayPause();
    });

    this.elementosDOM.prevBtn?.addEventListener("click", () => {
      this.cancionAnterior();
    });

    this.elementosDOM.nextBtn?.addEventListener("click", () => {
      this.siguienteCancion();
    });

    this.elementosDOM.loopBtn?.addEventListener("click", () => {
      this.alternarBucle();
    });
  };
}

const elementoAudio = document.querySelector(".audio-player");
const clase = new ControladorAudio(elementoAudio, canciones);
