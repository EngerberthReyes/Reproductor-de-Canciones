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
    album: "Alto Tiene que Cambiar",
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
  elementoPortada.src = cancion.portada;
  elementoPortada.onload = () => {
    try {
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
    this.elementosDOM = {
      titulo: document.getElementById("title"),
      artista: document.getElementById("artist"),
      album: document.getElementById("album"),
      duracion: document.getElementById("duration"),
      barraProgreso: document.querySelector(".progreso"),
      tiempoActual: document.getElementById("current-time"),
    };
    this.actualizarDetallesCancion();
    this.escucharEventosAudio();
  }

  actualizarDetallesCancion() {
    const cancion = this.canciones[this.indiceActual];
    this.elementosDOM.titulo.innerText = cancion.titulo;
    this.elementosDOM.artista.innerText = cancion.artista;
    this.elementosDOM.album.innerText = cancion.album;
    this.elementosDOM.duracion.innerText = "00:00";
    this.elementosDOM.barraProgreso.value = 0;
    this.elementosDOM.tiempoActual.innerText = "00:00";
    this.audio.src = cancion.ruta;
    cargarPortada(this.indiceActual);
  }

  cancionAnterior() {
    this.indiceActual =
      (this.indiceActual - 1 + this.canciones.length) % this.canciones.length;
    this.actualizarDetallesCancion();
    this.reproducir();
  }

  alternarReproduccion() {
    if (this.audio.paused) {
      this.reproducir();
    } else {
      this.pausar();
    }
  }

  siguienteCancion() {
    this.indiceActual = (this.indiceActual + 1) % this.canciones.length;
    this.actualizarDetallesCancion();
    this.reproducir();
  }

  reproducir() {
    this.audio.play();
  }

  pausar() {
    this.audio.pause();
  }

  escucharEventosAudio() {
    this.audio.addEventListener("timeupdate", () => {
      this.actualizarProgreso();
    });

    this.audio.addEventListener("loadedmetadata", () => {
      this.elementosDOM.duracion.innerText = this.formatoTiempo(
        this.audio.duration
      );
    });

    this.elementosDOM.barraProgreso.addEventListener("input", () => {
      this.moverProgreso();
    });

    this.audio.addEventListener("ended", () => {
      this.siguienteCancion();
    });
  }

  actualizarProgreso() {
    const progreso = (this.audio.currentTime / this.audio.duration) * 100;
    this.elementosDOM.barraProgreso.value = progreso;
    this.elementosDOM.tiempoActual.innerText = this.formatoTiempo(
      this.audio.currentTime
    );
  }

  moverProgreso() {
    const nuevoTiempo =
      (this.elementosDOM.barraProgreso.value * this.audio.duration) / 100;
    this.audio.currentTime = nuevoTiempo;
  }

  formatoTiempo(tiempo) {
    const minutos = Math.floor(tiempo / 60);
    const segundos = Math.floor(tiempo % 60);
    return `${minutos.toString().padStart(2, "0")}:${segundos
      .toString()
      .padStart(2, "0")}`;
  }
}

const elementoAudio = document.getElementById("audioPlayer");
const controlador = new ControladorAudio(elementoAudio, canciones);

document
  .querySelector(".prev")
  .addEventListener("click", () => controlador.cancionAnterior());
document
  .querySelector(".play")
  .addEventListener("click", () => controlador.alternarReproduccion());
document
  .querySelector(".next")
  .addEventListener("click", () => controlador.siguienteCancion());
