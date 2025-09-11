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

let indiceActual = 0;

// Utilidad para formatear tiempo mm:ss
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
  document
    .querySelectorAll(".tarjeta-envoltura > button")
    .forEach((boton, idx) => {
      boton.style.background = "";
      boton.style.transform = "";

      const audio = boton.parentElement.querySelector("audio");
      const duracionElem = boton.parentElement.querySelector(".duracion");

      if (audio) {
        audio.pause();
        audio.currentTime = 0;

        if (audio._timeUpdateFunc) {
          audio.removeEventListener("timeupdate", audio._timeUpdateFunc);
          audio._timeUpdateFunc = null;
        }

        // Reiniciar visualmente la duración,
        // excepto en el que sigue reproduciéndose
        if (duracionElem && idx !== excluirIndice) {
          const total = isNaN(audio.duration)
            ? "00:00"
            : formatearTiempo(audio.duration);
          duracionElem.textContent = `00:00 / ${total}`;
        }
      }

      if (idx !== excluirIndice) {
        const h1 = boton.querySelector("h1");
        if (h1) {
          h1.textContent = `${(idx + 1).toString().padStart(2, "0")} > ${
            cancionesBlurryface[idx].nombre
          } <`;
        }
      }
    });
};

// Configurar progreso y estilo de un audio+botón
const activarAudio = (audio, boton, duracionElem, tarjeta, indice) => {
  const duracionTotal = formatearTiempo(audio.duration || 0);

  const actualizarProgreso = () => {
    const actual = formatearTiempo(audio.currentTime);
    duracionElem.textContent = `${actual} / ${duracionTotal}`;
    const progreso = (audio.currentTime / audio.duration) * 100 || 0;
    boton.style.background = `linear-gradient(to right, #ff000066 ${progreso}%, transparent ${progreso}%)`;
  };
  audio._timeUpdateFunc = actualizarProgreso;
  audio.addEventListener("timeupdate", actualizarProgreso);

  boton.style.background = "linear-gradient(to right, red 0%, transparent 0%)";
  boton.style.transform = "translate3d(0.4rem, -0.4rem, 0)";
  tarjeta.style.transform = "translate3d(0.4rem, -0.4rem, 0)";

  const esquinasSup = document.querySelectorAll(".esquina-superior");
  const esquinasInf = document.querySelectorAll(".esquina-inferior");
  esquinasSup[indice].style.transform = "translateY(-0.4rem) scale(1)";
  esquinasInf[indice].style.transform = "translateX(0.4rem) scale(1)";

  const h1 = boton.querySelector("h1");
  h1.textContent = `▶️ > ${(indice + 1).toString().padStart(2, "0")} > ${
    cancionesBlurryface[indice].nombre
  }`;

  audio.currentTime = 0;
  audio.play();
  indiceActual = indice;
};

// Crear tarjeta de canción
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

  const enlace = document.createElement("a");
  enlace.href = cancionesBlurryface[indice].url;
  enlace.target = "_blank";
  enlace.title = `${cancionesBlurryface[indice].nombre} en Spotify`;

  const miniatura = document.createElement("section");
  miniatura.classList.add("miniatura");

  const imagen = document.createElement("img");
  imagen.src = "/Blurryface.png";
  imagen.alt = "clip thumbnail";

  const tiempo = document.createElement("span");
  tiempo.classList.add("tiempo");
  tiempo.textContent = "2015";

  const duracion = document.createElement("span");
  duracion.classList.add("duracion");
  duracion.textContent = "Cargando...";

  miniatura.append(imagen, tiempo, duracion);
  enlace.appendChild(miniatura);
  tarjeta.appendChild(enlace);

  const boton = document.createElement("button");
  const id = cancion.nombre.toLowerCase().replace(/ /g, "_");
  boton.id = id;

  const h1 = document.createElement("h1");
  h1.textContent = `${(indice + 1).toString().padStart(2, "0")} > ${
    cancion.nombre
  } <`;
  boton.appendChild(h1);

  const audio = document.createElement("audio");
  audio.id = id + "_audio";
  audio.src = `twenty one pilots - ${cancion.nombre}.mp3`;

  audio.addEventListener("loadedmetadata", () => {
    duracion.textContent = `00:00 / ${formatearTiempo(audio.duration)}`;
  });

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
      resetearEstado(indice);
      activarAudio(audio, boton, duracion, tarjeta, indice);
    } else {
      resetearEstado();
    }
  });

  audio.addEventListener("ended", () => {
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
      activarAudio(
        siguienteAudio,
        siguienteBoton,
        duracionSig,
        siguienteBoton.parentElement.querySelector(".tarjeta"),
        siguienteIndice
      );
    }
  });

  tarjetaEnvoltura.append(boton, audio, tarjeta);
  return tarjetaEnvoltura;
};

// Construcción principal
const seccion = document.createElement("section");
seccion.classList.add("seccion");

const seccionPrincipal = document.createElement("section");
seccionPrincipal.classList.add("seccionPrincipal");

cancionesBlurryface.forEach((cancion, i) => {
  seccionPrincipal.appendChild(crearTarjeta(cancion, i));
});

seccion.appendChild(seccionPrincipal);
document.body.appendChild(seccion);
