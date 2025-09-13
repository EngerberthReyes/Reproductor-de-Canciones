const cancionesBlurryface = [
  {
    nombre: "Heavydirtysoul",
    url: "https://open.spotify.com/intl-es/track/7i9763l5SSfOnqZ35VOcfy?si=766aa0a2fd7e4c90",
  },
  {
    nombre: "Stressed Out",
    url: "https://open.spotify.com/intl-es/track/3CRDbSIZ4r5MsZ0YwxuEkn?si=83fbc6f832154640",
  },
  {
    nombre: "Ride",
    url: "https://open.spotify.com/intl-es/track/2Z8WuEywRWYTKe1NybPQEW?si=e8df53eccd6f4e3d",
  },
  {
    nombre: "Fairly Local",
    url: "https://open.spotify.com/intl-es/track/1s9xuJxhYM0LdVqksjegcg?si=3ba8efb652e049eb",
  },
  {
    nombre: "Tear in My Heart",
    url: "https://open.spotify.com/intl-es/track/3bnVBN67NBEzedqQuWrpP4?si=282796fa2dce4a75",
  },
  {
    nombre: "Lane Boy",
    url: "https://open.spotify.com/intl-es/track/2P61EK6DMGyVyssLWS4fKy?si=12a9a46e03544192",
  },
  {
    nombre: "The Judge",
    url: "https://open.spotify.com/intl-es/track/1lguQJjlNrIOoOylYVZN3M?si=846f266e005b475a",
  },
  {
    nombre: "Doubt",
    url: "https://open.spotify.com/intl-es/track/57yL3161hUMuw06zzzUCHi?si=b7e6d498ff104a06",
  },
  {
    nombre: "Polarize",
    url: "https://open.spotify.com/intl-es/track/6GmkJJMe9U1tEcrJ3Hq3A1?si=6f287487d9024c15",
  },
  {
    nombre: "We Don't Believe What's on TV",
    url: "https://open.spotify.com/intl-es/track/22OqansuvEMQu9W0EfiGTI?si=43353b8b99804c18",
  },
  {
    nombre: "Message Man",
    url: "https://open.spotify.com/intl-es/track/4Oyl6oYSNeeZZP0OAxPVaU?si=d4eace1e1f9f4233",
  },
  {
    nombre: "Hometown",
    url: "https://open.spotify.com/intl-es/track/40sRwFjfrRnaTdYPJIg4CP?si=0d2476843f7a43d1",
  },
  {
    nombre: "Not Today",
    url: "https://open.spotify.com/intl-es/track/7qxjGHW485TL8ciwkHD5MK?si=0e6ee6713421466a",
  },
  {
    nombre: "Goner",
    url: "https://open.spotify.com/intl-es/track/5P3yUXUC9rZPJPNmYGKEAz?si=302f5e3b15c4489f",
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

const coloresBotones = {};

const formatearTiempo = (segundos) => {
  const m = Math.floor(segundos / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(segundos % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
};

// Aplica estilos solo al botón activo y limpia los demás
const actualizarEstilosBotonesUnicoActivo = (botonActivoId) => {
  document.querySelectorAll(".tarjeta-envoltura > button").forEach((boton) => {
    if (boton.id === botonActivoId) {
      const color = coloresBotones[boton.id];
      if (color) {
        setAccentColor(color.r, color.g, color.b, boton);
      }
    } else {
      boton.style.background = "";
      boton.style.color = "";
      boton.style.boxShadow = "";
    }
  });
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

  titulos.forEach((clase) =>
    document.querySelectorAll(`.${clase}`).forEach((el) => {
      el.style.transform = "";
    })
  );

  document
    .querySelectorAll(".tarjeta-envoltura > button")
    .forEach((boton, idx) => {
      if (idx !== excluirIndice) {
        boton.style.background = "";
        boton.style.color = "";
        boton.style.boxShadow = "";
      }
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

      if (overlay && idx !== excluirIndice) {
        overlay.style.background = "";
      }

      if (idx !== excluirIndice) {
        const h1 = boton.querySelector("h1");
        if (h1) {
          h1.textContent = `${cancionesBlurryface[idx].nombre}`;
        }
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

  const h1 = overlay.querySelector("h1");
  h1.textContent = `▶️ ${cancionesBlurryface[indice].nombre}`;

  // Pausar otros audios y limpiar sus estilos
  document.querySelectorAll("audio").forEach((a) => {
    if (a !== audio) {
      a.pause();
      a.currentTime = 0;
      const b = a.parentElement.querySelector("button");
      if (b) {
        b.style.background = "";
        b.style.color = "";
        b.style.boxShadow = "";
      }
    }
  });

  // Aplicar estilo solo al botón activo
  actualizarEstilosBotonesUnicoActivo(boton.id);

  audio.play();
  indiceActual = indice;
};

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

function setAccentColor(r, g, b, boton) {
  const rgb = `rgb(${r}, ${g}, ${b})`;
  if (boton) {
    boton.style.background = `linear-gradient(-90deg, ${rgb}, #000)`;
    boton.style.boxShadow = `0 10px 30px rgba(${r}, ${g}, ${b}, 0.15)`;
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    boton.style.color = luminance > 0.55 ? "#000" : "#fff";
    boton.style.transition =
      "background 0.5s ease, box-shadow 0.5s ease, color 0.5s ease";
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const clone = new Image();
    try {
      const srcUrl = new URL(src, location.href);
      if (srcUrl.origin !== location.origin && location.protocol !== "file:") {
        clone.crossOrigin = "Anonymous";
      }
    } catch (e) {}
    clone.onload = () => resolve(clone);
    clone.onerror = () =>
      reject(
        new Error("No se pudo cargar la imagen. Comprueba la ruta en src.")
      );
    clone.src = src;
    if (clone.complete && clone.naturalWidth) resolve(clone);
  });
}

function getAverageColor(imgEl, size = 40) {
  const w = size;
  const ratio = imgEl.naturalWidth
    ? imgEl.naturalHeight / imgEl.naturalWidth
    : 1;
  const h = Math.max(1, Math.round(size * ratio));
  canvas.width = w;
  canvas.height = h;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(imgEl, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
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
  return {
    r: Math.round(r / count),
    g: Math.round(g / count),
    b: Math.round(b / count),
  };
}

async function applyCoverColor(src, boton) {
  try {
    const loaded = await loadImage(src);
    const { r, g, b } = getAverageColor(loaded, 40);
    coloresBotones[boton.id] = { r, g, b };
    setAccentColor(r, g, b, boton);
  } catch (err) {
    console.error(err);
    coloresBotones[boton.id] = { r: 30, g: 144, b: 255 }; // fallback DodgerBlue
    setAccentColor(30, 144, 255, boton);
  }
}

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
  imagen.style.boxShadow = "-10px 0 15px -5px rgba(0,0,0,0.5)";
  miniatura.appendChild(imagen);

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

  overlay.appendChild(h1Overlay);
  overlay.appendChild(tiempo);
  overlay.appendChild(duracion);

  tarjetaEnvoltura.style.position = "relative";

  overlay.addEventListener("click", () => {
    applyCoverColor(imagen.src, boton);
    boton.click();
  });

  tarjetaEnvoltura.append(boton, audio, tarjeta, overlay);

  return { tarjetaEnvoltura, boton, audio, duracion, tarjeta, overlay };
};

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
      resetearEstado(); // limpiar todo

      activarAudio(audio, boton, duracion, tarjeta, i, overlay);
    } else {
      audio.pause();
      const h1Overlay = overlay.querySelector("h1");
      h1Overlay.textContent = `⏸️ ${cancionesBlurryface[i].nombre}`;
      const progreso = (audio.currentTime / audio.duration) * 100 || 0;
      overlay.style.background = `linear-gradient(to right, #9147ff88 ${progreso}%, transparent ${progreso}%)`;

      resetearEstado(i);
      boton.style.background = "";
      boton.style.color = "";
      boton.style.boxShadow = "";
    }
  });

  audio.addEventListener("ended", () => {
    const h1 = overlay.querySelector("h1");

    h1.textContent = `▶️ ${cancionesBlurryface[i].nombre}`;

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
