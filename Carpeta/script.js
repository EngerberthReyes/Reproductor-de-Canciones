const songs = [
  {
    title: "Lavish",
    artist: "Twenty One Pilots",
    album: "Lotus",
    cover: "./Clancy.png",
    duration: "02:38",
  },
  {
    title: "Stressed Out",
    artist: "Twenty One Pilots",
    album: "Blurryface",
    cover: "./Algo Tiene Que Cambiar.png",
    duration: "03:22",
  },
  {
    title: "Heathens",
    artist: "Twenty One Pilots",
    album: "Suicide Squad OST",
    cover: "./Blurryface.png",
    duration: "03:15",
  },
];

let current = 0;
const colorThief = new ColorThief();

function loadSong(i) {
  const song = songs[i];
  const cover = document.getElementById("cover-img");
  const bg = document.getElementById("bg");

  document.getElementById("title").innerText = song.title;
  document.getElementById("artist").innerText = song.artist;
  document.getElementById("album").innerText = song.album;
  document.getElementById("duration").innerText = song.duration;

  // Cambiar la carátula
  cover.crossOrigin = "Anonymous";
  cover.src = song.cover;

  cover.onload = () => {
    try {
      const color = colorThief.getColor(cover); // color principal
      const [r, g, b] = color;

      // Fondo más fuerte y extendido hacia la derecha
      bg.style.background = `
  linear-gradient(to right,
    rgba(${r},${g},${b},1) 0%,
    rgba(${r},${g},${b},0.95) 50%,
    rgba(${r},${g},${b},0.9) 80%,
    rgba(0,0,0,1) 100%)
`;
    } catch (e) {
      console.warn("No se pudo extraer color:", e);
      bg.style.background = "#222";
    }
  };
}

class ControladorAudio {
  constructor(elementoAudio) {
    this.audio = elementoAudio;
    this.estaReproduciendo = false;
    this.canciones = ["cancion1.mp3", "cancion2.mp3", "cancion3.mp3"];
    this.indiceActual = 0;
  }

  cancionAnterior() {
    this.indiceActual =
      (this.indiceActual - 1 + this.canciones.length) % this.canciones.length;
    this.audio.src = this.canciones[this.indiceActual];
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
    this.audio.src = this.canciones[this.indiceActual];
    this.reproducir();
  }

  reproducir() {
    this.audio.play();
    this.estaReproduciendo = true;
  }

  pausar() {
    this.audio.pause();
    this.estaReproduciendo = false;
  }
}

const elementoAudio = document.getElementById("audioPlayer");
const controlador = new ControladorAudio(elementoAudio);

document
  .querySelector(".prev")
  .addEventListener("click", () => controlador.cancionAnterior());
document
  .querySelector(".play")
  .addEventListener("click", () => controlador.alternarReproduccion());
document
  .querySelector(".next")
  .addEventListener("click", () => controlador.siguienteCancion());

loadSong(current);
