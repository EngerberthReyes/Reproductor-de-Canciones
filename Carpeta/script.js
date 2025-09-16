const canciones = [
  {
    titulo: "Lavish",
    artista: "Twenty One Pilots",
    album: "Clancy",
    ruta: "./Lavish.mp3",
    portada: "./Clancy.png",
    duracion: "00:00",
  },
  {
    titulo: "La Mochila del Mundo",
    ruta: "La Mochila del Mundo.mp3",
    artista: "Alan Sutton",
    album: "Algo Tiene Que Cambiar",
    portada: "./Algo Tiene Que Cambiar.png",
    duracion: "00:00",
  },
  {
    titulo: "Ride",
    ruta: "./Ride.mp3",
    artista: "Twenty One Pilots",
    album: "Blurryface",
    portada: "./Blurryface.png",
    duracion: "00:00",
  },
];

const ladronColor = new ColorThief();

function cargarPortada(indice) {
  const cancion = canciones[indice];
  const elementoPortada = document.getElementById("cover-img");
  const fondo = document.getElementById("bg");
  elementoPortada.crossOrigin = "Anonymous";
  elementoPortada.src = cancion?.portada;
  elementoPortada.onload = () => {
    try {
      const link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = cancion?.portada;
      const color = ladronColor.getColor(elementoPortada);
      const [r, g, b] = color;
      fondo.style.background = `
linear-gradient(to right,
rgba(${r},${g},${b},1) 0%,
rgba(${r},${g},${b},0.95) 50%,
rgba(${r},${g},${b},0.9) 80%,
rgba(0,0,0,1) 100%)
`;
    } catch (e) {
      console.warn("No se pudo extraer color:", e);
      fondo.style.background = "#222";
    }
  };
}

class ControladorAudio {
  constructor(elementoAudio, songs) {
    this.audio = elementoAudio;
    this.canciones = songs;
    this.indiceActual = 0;
    this.isDragging = false;
    this.elementosDOM = {
      titulo: document.getElementById("title"),
      artista: document.getElementById("artist"),
      album: document.getElementById("album"),
      duracion: document.getElementById("duracion"),
      tiempoActual: document.getElementById("tiempo-actual"),
      barraProgreso: document.getElementById("barra-progreso"),
      progreso: document.getElementById("progreso"),
      progresoMover: document.getElementById("progreso-mover"),
      playBtn: document.querySelector(".playpause"),
    };
    this.actualizarDetallesCancion();
    this.escucharEventosAudio();
    this.escucharEventosBotones();
  }

  actualizarDetallesCancion() {
    const cancion = this.canciones[this.indiceActual];
    this.elementosDOM.titulo.innerText = cancion.titulo;
    this.elementosDOM.artista.innerText = cancion.artista;
    this.elementosDOM.album.innerText = cancion.album;
    this.elementosDOM.duracion.innerText = "00:00";
    this.elementosDOM.tiempoActual.innerText = "00:00";
    this.elementosDOM.progreso.style.width = "0%";
    this.elementosDOM.progresoMover.style.left = "0%";
    this.audio.src = cancion.ruta;
    cargarPortada(this.indiceActual);
  }

  cancionAnterior() {
    this.indiceActual =
      (this.indiceActual - 1 + this.canciones.length) % this.canciones.length;
    this.actualizarDetallesCancion();
    this.reproducir();
  }

  reproducir() {
    this.audio.play();
  }

  pausar() {
    this.audio.pause();
  }

  siguienteCancion() {
    this.indiceActual = (this.indiceActual + 1) % this.canciones.length;
    this.actualizarDetallesCancion();
    this.reproducir();
  }

  escucharEventosAudio() {
    this.audio.addEventListener("timeupdate", () => {
      if (!this.isDragging) {
        this.actualizarProgreso();
      }
    });

    this.audio.addEventListener("loadedmetadata", () => {
      this.elementosDOM.duracion.innerText = this.formatoTiempo(
        this.audio.duration
      );
    });

    const barra = this.elementosDOM.barraProgreso;

    const handleDrag = (e) => {
      if (this.isDragging) {
        this.actualizarTiempo(e, barra);
      }
    };

    barra.addEventListener("mousedown", (e) => {
      this.isDragging = true;
      this.actualizarTiempo(e, barra);
    });

    barra.addEventListener("touchstart", (e) => {
      this.isDragging = true;
      this.actualizarTiempo(e.touches[0], barra);
    });

    window.addEventListener("mousemove", handleDrag);
    window.addEventListener("touchmove", handleDrag);

    window.addEventListener("mouseup", () => {
      this.isDragging = false;
    });

    window.addEventListener("touchend", () => {
      this.isDragging = false;
    });

    this.audio.addEventListener("ended", () => {
      this.siguienteCancion();
    });
  }

  actualizarProgreso() {
    const progresoPorc = (this.audio.currentTime / this.audio.duration) * 100;
    this.elementosDOM.progreso.style.width = `${progresoPorc}%`;
    this.elementosDOM.progresoMover.style.left = `${progresoPorc}%`;
    this.elementosDOM.tiempoActual.innerText = this.formatoTiempo(
      this.audio.currentTime
    );
  }

  actualizarTiempo(event, barra) {
    const rect = barra.getBoundingClientRect();
    let offsetX = event.clientX - rect.left;
    if (event.touches) {
      offsetX = event.touches[0].clientX - rect.left;
    }

    offsetX = Math.max(0, Math.min(offsetX, rect.width));
    const porcentaje = offsetX / rect.width;

    this.elementosDOM.progreso.style.width = `${porcentaje * 100}%`;
    this.elementosDOM.progresoMover.style.left = `${porcentaje * 100}%`;
    this.audio.currentTime = porcentaje * this.audio.duration;
    this.elementosDOM.tiempoActual.innerText = this.formatoTiempo(
      this.audio.currentTime
    );
  }

  formatoTiempo(tiempo) {
    const minutos = Math.floor(tiempo / 60);
    const segundos = Math.floor(tiempo % 60);
    return `${minutos.toString().padStart(2, "0")}:${segundos
      .toString()
      .padStart(2, "0")}`;
  }
  escucharEventosBotones() {
    this.elementosDOM.playBtn.addEventListener("click", () => {
      this.elementosDOM.playBtn.classList.toggle("playing");
      if (!this.elementosDOM.playBtn.classList.contains("playing")) {
        this.pausar();
      } else {
        this.reproducir();
      }
    });

    this.audio.addEventListener("ended", () => this.siguienteCancion());
    document.querySelector(".prev").addEventListener("click", () => {
      if (!this.elementosDOM.playBtn.classList.contains("playing")) {
        this.cancionAnterior();
        this.pausar();
      } else {
        this.cancionAnterior();
      }
    });
    document.querySelector(".next").addEventListener("click", () => {
      if (!this.elementosDOM.playBtn.classList.contains("playing")) {
        this.siguienteCancion();
        this.pausar();
      } else {
        this.siguienteCancion();
      }
    });
  }
}

const elementoAudio = document.getElementById("audioPlayer");
const controlador = new ControladorAudio(elementoAudio, canciones);
