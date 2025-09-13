// === FUNCIONES RGB ===
const getAverageColor = (img, callback) => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  img.crossOrigin = "Anonymous";
  img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0, img.width, img.height);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let r = 0,
      g = 0,
      b = 0,
      count = 0;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      count++;
    }
    r = Math.floor(r / count);
    g = Math.floor(g / count);
    b = Math.floor(b / count);
    callback([r, g, b]);
  };
  img.onerror = () => callback([145, 71, 255]); // fallback morado
};

const applyCoverColor = (src, boton, indice) => {
  const img = new Image();
  img.src = src;
  getAverageColor(img, (rgb) => {
    const [r, g, b] = rgb;
    const miniaturaReproduciendo = document.querySelectorAll(".miniatura");
    boton.style.background = `linear-gradient(-90deg, rgba(${r}, ${g}, ${b}, 1), rgba(0, 0, 0, 1))`;
    miniaturaReproduciendo[
      indice
    ].style.boxShadow = `20px 0px 14px 0px rgba(${r}, ${g}, ${b}, 1) inset`;

    boton.style.color = "#fff";
    boton.style.boxShadow = `0 0 20px rgba(${r}, ${g}, ${b}, 0.7)`;
  });
};

const clearButtonColor = (boton, indice) => {
  boton.style.background = "";
  boton.style.color = "";
  boton.style.boxShadow = "";
};

// === DATOS ===
const cancionesBlurryface = [
  {
    nombre: "Heavydirtysoul",
    url: "https://open.spotify.com/intl-es/track/7i9763l5SSfOnqZ35VOcfy?si=766aa0a2fd7e4c90",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Stressed Out",
    url: "https://open.spotify.com/intl-es/track/3CRDbSIZ4r5MsZ0YwxuEkn?si=83fbc6f832154640",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Ride",
    url: "https://open.spotify.com/intl-es/track/2Z8WuEywRWYTKe1NybPQEW?si=e8df53eccd6f4e3d",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Fairly Local",
    url: "https://open.spotify.com/intl-es/track/1s9xuJxhYM0LdVqksjegcg?si=3ba8efb652e049eb",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Tear in My Heart",
    url: "https://open.spotify.com/intl-es/track/3bnVBN67NBEzedqQuWrpP4?si=282796fa2dce4a75",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Lane Boy",
    url: "https://open.spotify.com/intl-es/track/2P61EK6DMGyVyssLWS4fKy?si=12a9a46e03544192",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "The Judge",
    url: "https://open.spotify.com/intl-es/track/1lguQJjlNrIOoOylYVZN3M?si=846f266e005b475a",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Doubt",
    url: "https://open.spotify.com/intl-es/track/57yL3161hUMuw06zzzUCHi?si=b7e6d498ff104a06",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Polarize",
    url: "https://open.spotify.com/intl-es/track/6GmkJJMe9U1tEcrJ3Hq3A1?si=6f287487d9024c15",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "We Don't Believe What's on TV",
    url: "https://open.spotify.com/intl-es/track/22OqansuvEMQu9W0EfiGTI?si=43353b8b99804c18",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Message Man",
    url: "https://open.spotify.com/intl-es/track/4Oyl6oYSNeeZZP0OAxPVaU?si=d4eace1e1f9f4233",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Hometown",
    url: "https://open.spotify.com/intl-es/track/40sRwFjfrRnaTdYPJIg4CP?si=0d2476843f7a43d1",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Not Today",
    url: "https://open.spotify.com/intl-es/track/7qxjGHW485TL8ciwkHD5MK?si=0e6ee6713421466a",
    imagen: "/Blurryface.png",
  },
  {
    nombre: "Goner",
    url: "https://open.spotify.com/intl-es/track/5P3yUXUC9rZPJPNmYGKEAz?si=302f5e3b15c4489f",
    imagen: "/Blurryface.png",
  },
];

const clasesLaterales = [
  "lateral-izquierdo",
  "lateral-inferior",
  "esquina-superior",
  "esquina-inferior",
];

const titulos = ["titulo", "tiempo", "duracion"];
let indiceActual = 0;

// === FUNCIONES AUX ===
const formatearTiempo = (segundos) => {
  const m = Math.floor(segundos / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(segundos % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
};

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
  document.querySelectorAll(".miniatura").forEach((el, idx) => {
    if (idx !== excluirIndice) {
      el.style.boxShadow = "";
    }
  });

  titulos.forEach((clase) =>
    document.querySelectorAll(`.${clase}`).forEach((el) => {
      el.style.transform = "";
    })
  );

  document
    .querySelectorAll(".tarjeta-envoltura > button")
    .forEach((boton, idx) => {
      if (idx !== excluirIndice) clearButtonColor(boton, idx);
      boton.style.transform = "";

      const audio = boton.parentElement.querySelector("audio");
      const duracionElem = boton.parentElement.querySelector(".duracion");
      const overlay = boton.parentElement.querySelector(".overlay");

      if (audio) {
        audio.pause();
        if (idx !== excluirIndice) {
          const tituloCancion = overlay.querySelector("h1");
          tituloCancion.textContent = `${cancionesBlurryface[idx].nombre}`;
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

      if (overlay && idx !== excluirIndice) overlay.style.background = "";
      if (idx !== excluirIndice) {
        const h1 = boton.querySelector("h1");
        if (h1) h1.textContent = `${cancionesBlurryface[idx].nombre}`;
      }
    });
};

const activarAudio = (audio, boton, duracionElem, tarjeta, indice, overlay) => {
  const duracionTotal = formatearTiempo(audio.duration || 0);

  const actualizarProgreso = () => {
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
  const esquinasSup = document.querySelectorAll(".esquina-superior");
  const esquinasInf = document.querySelectorAll(".esquina-inferior");
  esquinasSup[indice].style.transform = "translateY(-0.4rem) scale(1)";
  esquinasInf[indice].style.transform = "translateX(0.4rem) scale(1)";

  h1Overlay.textContent = `▶️ ${cancionesBlurryface[indice].nombre}`;

  // aplicar RGB al botón
  applyCoverColor(cancionesBlurryface[indice].imagen, boton, indice);

  audio.play();
  indiceActual = indice;
};

// === CREAR TARJETA ===
const crearTarjeta = (cancion, indice) => {
  const tarjetaEnvoltura = document.createElement("section");
  tarjetaEnvoltura.classList.add("tarjeta-envoltura");

  clasesLaterales.forEach((clase) => {
    const lateral = document.createElement("section");
    lateral.classList.add(clase);
    tarjetaEnvoltura.appendChild(lateral);
  });

  const tarjeta = document.createElement("section");
  tarjeta.classList.add("tarjeta");

  const miniatura = document.createElement("section");
  miniatura.classList.add("miniatura");
  const imagen = document.createElement("img");
  imagen.src = "/Blurryface.png";
  imagen.alt = "clip thumbnail";
  miniatura.style.backgroundImage = `url("${cancionesBlurryface[indiceActual].imagen}")`;
  const enlace = document.createElement("a");
  enlace.href = cancionesBlurryface[indice].url;
  enlace.target = "_blank";
  enlace.title = `${cancionesBlurryface[indice].nombre} en Spotify`;

  enlace.appendChild(miniatura);
  tarjeta.appendChild(enlace);

  const boton = document.createElement("button");
  const id = cancion.nombre.toLowerCase().replace(/ /g, "_");
  boton.id = id;

  const audio = document.createElement("audio");
  audio.id = id + "_audio";
  audio.src = `twenty one pilots - ${cancion.nombre}.mp3`;
  audio.addEventListener("loadedmetadata", () => {
    duracion.textContent = `00:00 / ${formatearTiempo(audio.duration)}`;
  });

  const overlay = document.createElement("section");
  overlay.classList.add("overlay");
  Object.assign(overlay.style, {
    position: "absolute",
    top: "-6px",
    left: "6px",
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
  tiempo.textContent = `${(indice + 1).toString().padStart(2, "0")} / 2015`;
  tiempo.style.pointerEvents = "none";

  const duracion = document.createElement("span");
  duracion.classList.add("duracion");
  duracion.textContent = "Cargando...";
  duracion.style.pointerEvents = "none";

  const h1Overlay = document.createElement("h1");
  h1Overlay.classList.add("titulo");
  h1Overlay.textContent = `${cancion.nombre}`;

  overlay.append(h1Overlay, tiempo, duracion);
  tarjetaEnvoltura.style.position = "relative";
  overlay.addEventListener("click", () => boton.click());

  tarjetaEnvoltura.append(boton, audio, tarjeta, overlay);
  return { tarjetaEnvoltura, boton, audio, duracion, tarjeta, overlay };
};

// === INICIALIZAR ===
const seccion = document.createElement("section");
seccion.classList.add("seccion");
const seccionPrincipal = document.createElement("section");
seccionPrincipal.classList.add("seccionPrincipal");

cancionesBlurryface.forEach((cancion, i) => {
  const { tarjetaEnvoltura, boton, audio, duracion, tarjeta, overlay } =
    crearTarjeta(cancion, i);
  seccionPrincipal.appendChild(tarjetaEnvoltura);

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
      document.querySelectorAll(".overlay").forEach((el, idx) => {
        if (idx === indiceActual) {
          el.style.top = "-5px";
          el.style.left = "6px";
        }
      });

      resetearEstado(i);
      activarAudio(audio, boton, duracion, tarjeta, i, overlay);
    } else {
      audio.pause();
      const h1Overlay = overlay.querySelector("h1");
      h1Overlay.textContent = `⏸️ ${cancionesBlurryface[i].nombre}`;
      document.querySelectorAll(".overlay").forEach((el, idx) => {
        if (idx === indiceActual) {
          el.style.top = "0";
          el.style.left = "0";
        }
      });
      document.querySelectorAll(".miniatura").forEach((el, idx) => {
        if (idx === indiceActual) {
          el.style.boxShadow = "";
        }
      });
      clearButtonColor(boton, indiceActual);
      const progreso = (audio.currentTime / audio.duration) * 100 || 0;
      overlay.style.background = `linear-gradient(to right, #9147ff88 ${progreso}%, transparent ${progreso}%)`;
      resetearEstado(indiceActual);
    }
  });

  audio.addEventListener("ended", () => {
    const h1 = overlay.querySelector("h1");
    h1.textContent = `▶️ ${cancionesBlurryface[i].nombre}`;
    clearButtonColor(boton, indiceActual);

    const siguienteIndice = (indiceActual + 1) % cancionesBlurryface.length;
    const siguienteBoton = document.getElementById(
      cancionesBlurryface[siguienteIndice].nombre
        .toLowerCase()
        .replace(/ /g, "_")
    );
    const siguienteAudio = siguienteBoton?.parentElement.querySelector("audio");
    if (siguienteBoton && siguienteAudio) {
      resetearEstado(siguienteIndice);
      const duracionSig =
        siguienteBoton.parentElement.querySelector(".duracion");
      const tarjetaSig = siguienteBoton.parentElement.querySelector(".tarjeta");
      const overlaySig = siguienteBoton.parentElement.querySelector(".overlay");
      activarAudio(
        siguienteAudio,
        siguienteBoton,
        duracionSig,
        tarjetaSig,
        siguienteIndice,
        overlaySig
      );
    }
  });
});

seccion.appendChild(seccionPrincipal);
document.body.appendChild(seccion);
