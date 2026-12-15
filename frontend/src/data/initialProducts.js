/* ==========================================================================
   La Vitrola — Catálogo inicial de 17 vinilos con tracklist verificado
   Sirve como respaldo local cuando el backend no está encendido y como
   enriquecimiento editorial (sello, formato, edición y lista de canciones).
   ========================================================================== */

export const INITIAL_PRODUCTS = [
  {
    id: 1,
    nombre: "Off the Wall",
    artista: "Michael Jackson",
    descripcion:
      "Quinto álbum de estudio producido por Quincy Jones que marcó el salto solista de Michael Jackson. Prensado vintage de 1979 con clásicos como Don't Stop 'Til You Get Enough y Rock with You.",
    condicion: "vintage",
    genero: "Disco / Funk",
    anio: 1979,
    sello: "Epic Records",
    formato: 'LP 12" · Gatefold · 33 RPM',
    precio: 79900,
    stock: 4,
    destacado: true,
    enArco: true,
    edicionClase: "edition-classic",
    imagen_url: "/imagenes/PRODUCTOS/OFF THE WALL_MICHAEL JACKSON.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Don't Stop 'Til You Get Enough",
          "Rock with You",
          "Working Day and Night",
          "Get on the Floor"
        ]
      },
      {
        lado: "Lado B",
        pistas: [
          "Off the Wall",
          "Girlfriend",
          "She's Out of My Life",
          "I Can't Help It",
          "It's the Falling in Love",
          "Burn This Disco Out"
        ]
      }
    ]
  },
  {
    id: 2,
    nombre: "After Hours",
    artista: "The Weeknd",
    descripcion:
      "Cuarto álbum de estudio de The Weeknd en edición doble vinilo de 180g. Fusión de R&B contemporáneo y synth-pop ochentoso con Blinding Lights, Save Your Tears y In Your Eyes.",
    condicion: "nuevo",
    genero: "R&B",
    anio: 2020,
    sello: "XO / Republic Records",
    formato: '2xLP 12" · 180g',
    precio: 169000,
    stock: 6,
    destacado: true,
    enArco: true,
    edicionClase: "edition-deluxe",
    imagen_url: "/imagenes/PRODUCTOS/AFTER HOURS_THE_WEEKND.jpg",
    canciones: [
      {
        lado: "Disco 1 · Lado A",
        pistas: ["Alone Again", "Too Late", "Hardest to Love", "Scared to Live"]
      },
      {
        lado: "Disco 1 · Lado B",
        pistas: ["Snowchild", "Escape from LA", "Heartless", "Faith"]
      },
      {
        lado: "Disco 2 · Lado C",
        pistas: ["Blinding Lights", "In Your Eyes", "Save Your Tears"]
      },
      {
        lado: "Disco 2 · Lado D",
        pistas: ["Repeat After Me (Interlude)", "After Hours", "Until I Bleed Out"]
      }
    ]
  },
  {
    id: 3,
    nombre: "Thriller (Edición 1982)",
    artista: "Michael Jackson",
    descripcion:
      "El álbum más vendido de la historia de la música en edición vintage de época. Tapa desplegable gatefold con Billie Jean, Beat It y Thriller revisado pista por pista.",
    condicion: "vintage",
    genero: "Pop",
    anio: 1982,
    sello: "Epic Records",
    formato: 'LP 12" · Gatefold · 33 RPM',
    precio: 84900,
    stock: 3,
    destacado: true,
    enArco: true,
    edicionClase: "edition-heritage",
    imagen_url: "/imagenes/PRODUCTOS/THRILLER1982_MICHAEL_JACKSON.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Wanna Be Startin' Somethin'",
          "Baby Be Mine",
          "The Girl Is Mine (with Paul McCartney)",
          "Thriller"
        ]
      },
      {
        lado: "Lado B",
        pistas: [
          "Beat It",
          "Billie Jean",
          "Human Nature",
          "P.Y.T. (Pretty Young Thing)",
          "The Lady in My Life"
        ]
      }
    ]
  },
  {
    id: 4,
    nombre: "Hit Me Hard and Soft",
    artista: "Billie Eilish",
    descripcion:
      "Tercer álbum de estudio producido junto a Finneas en vinilo Eco-Mix 100% reciclado y empaque sustentable. Incluye Lunch, Birds of a Feather y Chihiro.",
    condicion: "nuevo",
    genero: "Pop",
    anio: 2024,
    sello: "Darkroom / Interscope",
    formato: 'LP 12" · Eco-Mix Vinyl',
    precio: 125000,
    stock: 7,
    destacado: true,
    enArco: true,
    edicionClase: "edition-ecomix",
    imagen_url: "/imagenes/PRODUCTOS/HIT ME HARD AND SOFT_BILLIE_EILISH.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: ["Skinny", "Lunch", "Chihiro", "Birds of a Feather", "Wildflower"]
      },
      {
        lado: "Lado B",
        pistas: ["The Greatest", "L'Amour de Ma Vie", "The Diner", "Bittersuite", "Blue"]
      }
    ]
  },
  {
    id: 5,
    nombre: "ARIRANG",
    artista: "BTS",
    descripcion:
      "Lanzamiento 2026 de BTS en edición especial en vinilo de colección con arte exclusivo. Prensado sellado de fábrica que celebra el regreso grupal completo.",
    condicion: "nuevo",
    genero: "K-Pop",
    anio: 2026,
    sello: "BIGHIT MUSIC / HYBE",
    formato: 'LP 12" · Edición Especial',
    precio: 92000,
    stock: 5,
    destacado: true,
    enArco: true,
    edicionClase: "edition-special",
    imagen_url: "/imagenes/PRODUCTOS/ARIRANG_BTS.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: ["Body to Body", "Hooligan", "Aliens", "FYA", "2.0", "No. 29", "SWIM"]
      },
      {
        lado: "Lado B",
        pistas: [
          "Merry Go Round",
          "NORMAL",
          "Like Animals",
          "they don't know 'bout us",
          "One More Night",
          "Please",
          "Into the Sun"
        ]
      }
    ]
  },
  {
    id: 6,
    nombre: "Starboy",
    artista: "The Weeknd",
    descripcion:
      "Doble LP en vinilo rojo translúcido del aclamado álbum de 2016 con colaboraciones de Daft Punk, Lana Del Rey y Kendrick Lamar. Sonido contundente y arte de tapa icónico.",
    condicion: "nuevo",
    genero: "R&B",
    anio: 2016,
    sello: "XO / Republic Records",
    formato: '2xLP 12" · Vinilo Rojo Translúcido',
    precio: 195000,
    stock: 5,
    destacado: false,
    enArco: false,
    edicionClase: "edition-translucent",
    imagen_url: "/imagenes/PRODUCTOS/STARBOY_THE_WEEKND.jpg",
    canciones: [
      {
        lado: "Disco 1 · Lado A",
        pistas: ["Starboy (feat. Daft Punk)", "Party Monster", "False Alarm", "Reminder", "Rockin'"]
      },
      {
        lado: "Disco 1 · Lado B",
        pistas: [
          "Secrets",
          "True Colors",
          "Stargirl Interlude (feat. Lana Del Rey)",
          "Sidewalks (feat. Kendrick Lamar)",
          "Six Feet Under"
        ]
      },
      {
        lado: "Disco 2 · Lado C",
        pistas: ["Love to Lay", "A Lonely Night", "Attention", "Ordinary Life"]
      },
      {
        lado: "Disco 2 · Lado D",
        pistas: [
          "Nothing Without You",
          "All I Know (feat. Future)",
          "Die for You",
          "I Feel It Coming (feat. Daft Punk)"
        ]
      }
    ]
  },
  {
    id: 7,
    nombre: "Espresso (Single Edition)",
    artista: "Sabrina Carpenter",
    descripcion:
      "Edición coleccionable en vinilo color marrón espresso a 45 RPM del hit mundial de Sabrina Carpenter. Ideal para coleccionistas de singles modernos.",
    condicion: "nuevo",
    genero: "Pop",
    anio: 2024,
    sello: "Island Records",
    formato: 'Single 7" · 45 RPM · Vinilo Espresso',
    precio: 58000,
    stock: 8,
    destacado: false,
    enArco: false,
    edicionClase: "edition-single",
    imagen_url: "/imagenes/PRODUCTOS/ESPRESSO_SABRINA CARPENTER.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Espresso",
          "Espresso (Double Shot Version)",
          "Espresso (On Vacation Version)"
        ]
      },
      {
        lado: "Lado B",
        pistas: [
          "Espresso (Decaf Version)",
          "Espresso (Mochapella Version)",
          "Espresso (Espressooooo Version)"
        ]
      }
    ]
  },
  {
    id: 8,
    nombre: "Petal",
    artista: "Ariana Grande",
    descripcion:
      "Octavo álbum de estudio de Ariana Grande en prensado blanco perlado translúcido, producido junto a Ilya Salmanzadeh y Max Martin. Incluye Hate That I Made You Love Me y Petal.",
    condicion: "nuevo",
    genero: "Pop",
    anio: 2026,
    sello: "Republic Records / Babydoll Music",
    formato: 'LP 12" · Translucent Pearly White',
    precio: 112000,
    stock: 2,
    destacado: false,
    enArco: false,
    edicionClase: "edition-limited",
    imagen_url: "/imagenes/PRODUCTOS/PETAL_ARIANA GRANDE.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Kiss Me",
          "Hate That I Made You Love Me",
          "Petal",
          "Stay",
          "Oh Well",
          "Big Feelings"
        ]
      },
      {
        lado: "Lado B",
        pistas: [
          "Freak",
          "Warning Signs (Interlude)",
          "Like I Do",
          "Never Get Over Me",
          "Bad Thing (Bunny Hop)",
          "Nowhere, Nobody"
        ]
      }
    ]
  },
  {
    id: 9,
    nombre: "Almendra",
    artista: "Almendra (Luis Alberto Spinetta)",
    descripcion:
      "Álbum debut homónimo y piedra angular del rock nacional argentino, con la emblemática portada del hombre de la lágrima ilustrada por Spinetta. Incluye Muchacha (Ojos de papel) y Ana no duerme.",
    condicion: "vintage",
    genero: "Rock Nacional",
    anio: 1969,
    sello: "RCA Vik",
    formato: 'LP 12" · 33 RPM · Edición de Época',
    precio: 45900,
    stock: 2,
    destacado: false,
    enArco: false,
    edicionClase: "edition-collector",
    imagen_url: "/imagenes/PRODUCTOS/ALMENDRA_Spinetta.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: ["Muchacha (Ojos de papel)", "Color humano", "Figuración", "Ana no duerme"]
      },
      {
        lado: "Lado B",
        pistas: [
          "Fermín",
          "Plegaria para un niño dormido",
          "A estos hombres tristes",
          "Que el viento borró tus manos",
          "Laura va"
        ]
      }
    ]
  },
  {
    id: 10,
    nombre: "Signos",
    artista: "Soda Stereo",
    descripcion:
      "Tercer álbum de estudio de Soda Stereo que consolidó a la banda en toda Hispanoamérica. Prensado vintage de 1986 en carpeta gatefold con Persiana americana, Prófugos, Signos y El Rito.",
    condicion: "vintage",
    genero: "Rock Nacional",
    anio: 1986,
    sello: "Discos CBS",
    formato: 'LP 12" · Gatefold · 33 RPM',
    precio: 65000,
    stock: 3,
    destacado: false,
    enArco: false,
    edicionClase: "edition-classic",
    imagen_url: "/imagenes/PRODUCTOS/SIGNOS_Soda_Stereo.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: ["Sin sobresaltos", "El rito", "Prófugos", "No existes"]
      },
      {
        lado: "Lado B",
        pistas: ["Persiana americana", "En camino", "Signos", "Final Caja Negra"]
      }
    ]
  },
  {
    id: 11,
    nombre: "The Dark Side of the Moon",
    artista: "Pink Floyd",
    descripcion:
      "Obra maestra del rock progresivo en edición vintage de 1973 bajo el legendario sello Harvest Records. Tapa desplegable gatefold con sonido profundo ideal para equipos de alta fidelidad.",
    condicion: "vintage",
    genero: "Rock",
    anio: 1973,
    sello: "Harvest Records",
    formato: 'LP 12" · Gatefold · 33 RPM',
    precio: 96500,
    stock: 0,
    destacado: false,
    enArco: false,
    edicionClase: "edition-heritage",
    imagen_url: "/imagenes/PRODUCTOS/The Dark Side Of The Moon (1973)_Pink_Floyd.jpeg",
    canciones: [
      {
        lado: "Lado A",
        pistas: ["Speak to Me", "Breathe (In the Air)", "On the Run", "Time", "The Great Gig in the Sky"]
      },
      {
        lado: "Lado B",
        pistas: ["Money", "Us and Them", "Any Colour You Like", "Brain Damage", "Eclipse"]
      }
    ]
  },
  {
    id: 12,
    nombre: "Back in Black",
    artista: "AC/DC",
    descripcion:
      "Clásico inmortal del hard rock lanzado en 1980 en homenaje a Bon Scott, con la icónica tapa negra en relieve. Incluye Hells Bells, Shoot to Thrill, Back in Black y You Shook Me All Night Long.",
    condicion: "vintage",
    genero: "Rock",
    anio: 1980,
    sello: "Atlantic Records / Albert Productions",
    formato: 'LP 12" · 33 RPM · Relieve Original',
    precio: 118000,
    stock: 4,
    destacado: false,
    enArco: false,
    edicionClase: "edition-classic",
    imagen_url: "/imagenes/PRODUCTOS/Back In Black_AC_DC.jpeg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Hells Bells",
          "Shoot to Thrill",
          "What Do You Do for Money Honey",
          "Givin the Dog a Bone",
          "Let Me Put My Love Into You"
        ]
      },
      {
        lado: "Lado B",
        pistas: [
          "Back in Black",
          "You Shook Me All Night Long",
          "Have a Drink on Me",
          "Shake a Leg",
          "Rock and Roll Ain't Noise Pollution"
        ]
      }
    ]
  },
  {
    id: 13,
    nombre: "Kiss All the Time. Disco, Occasionally.",
    artista: "Harry Styles",
    descripcion:
      "Lanzamiento de marzo de 2026 de Harry Styles que combina pop contemporáneo, groove bailable y guiños disco en vinilo nuevo de 180g sellado de fábrica.",
    condicion: "nuevo",
    genero: "Pop",
    anio: 2026,
    sello: "Erskine / Columbia Records",
    formato: 'LP 12" · 180g · Edición Estándar',
    precio: 98000,
    stock: 6,
    destacado: false,
    enArco: false,
    edicionClase: "edition-remaster",
    imagen_url: "/imagenes/PRODUCTOS/KISS ALL THE TIME . Disco, Occasionally._Harry_Styles.jpeg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Aperture",
          "American Girls",
          "Ready, Steady, Go!",
          "Are You Listening Yet?",
          "Taste Back",
          "The Waiting Game"
        ]
      },
      {
        lado: "Lado B",
        pistas: [
          "Season 2 Weight Loss",
          "Coming Up Roses",
          "Pop",
          "Dance No More",
          "Paint By Numbers",
          "Carla's Song"
        ]
      }
    ]
  },
  {
    id: 14,
    nombre: "The Romantic",
    artista: "Bruno Mars",
    descripcion:
      "Cuarto álbum solista de Bruno Mars publicado en febrero de 2026 por Atlantic Records. Prensado nuevo en vinilo rojo translúcido con arreglos de R&B, funk y soul clásico.",
    condicion: "nuevo",
    genero: "R&B",
    anio: 2026,
    sello: "Atlantic Records",
    formato: 'LP 12" · Vinilo Rojo Translúcido',
    precio: 78500,
    stock: 5,
    destacado: false,
    enArco: false,
    edicionClase: "edition-deluxe",
    imagen_url: "/imagenes/PRODUCTOS/THE ROMANTIC_Bruno_Mars.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Risk It All",
          "Cha Cha Cha",
          "I Just Might",
          "God Was Showing Off",
          "Why You Wanna Fight?"
        ]
      },
      {
        lado: "Lado B",
        pistas: ["On My Soul", "Something Serious", "Nothing Left", "Dance With Me"]
      }
    ]
  },
  {
    id: 15,
    nombre: "you seem pretty sad for a girl so in love",
    artista: "Olivia Rodrigo",
    descripcion:
      "Tercer álbum de estudio de Olivia Rodrigo editado en junio de 2026 por Geffen / Interscope Records. Fusión de pop alternativo y guitarras rock en prensado nuevo de colección.",
    condicion: "nuevo",
    genero: "Pop",
    anio: 2026,
    sello: "Geffen / Interscope Records",
    formato: 'LP 12" · Gatefold · Edición Nueva',
    precio: 105000,
    stock: 7,
    destacado: false,
    enArco: false,
    edicionClase: "edition-special",
    imagen_url: "/imagenes/PRODUCTOS/you seem pretty sad for a girl so in love_Olivia_Rodrigo.jpeg",
    canciones: [
      {
        lado: "Lado A · Girl So in Love",
        pistas: [
          "Drop Dead",
          "Stupid Song",
          "Honeybee",
          "Maggots for Brains",
          "U + Me = <3",
          "My Way",
          "Purple"
        ]
      },
      {
        lado: "Lado B · You Seem Pretty Sad",
        pistas: [
          "The Cure",
          "Begged",
          "What's Wrong with Me (feat. Robert Smith)",
          "Less",
          "Expectations",
          "Cigarette Smoke"
        ]
      }
    ]
  },
  {
    id: 16,
    nombre: "Abbey Road",
    artista: "The Beatles",
    descripcion:
      "Undécimo álbum de estudio de The Beatles, grabado en los emblemáticos estudios Abbey Road de Londres. Edición remasterizada en vinilo de 180g con Come Together, Something, Here Comes the Sun y el inolvidable medley del Lado B.",
    condicion: "nuevo",
    genero: "Rock",
    anio: 1969,
    sello: "Apple Records",
    formato: 'LP 12" · 180g · 33 RPM · Remasterizado',
    precio: 45000,
    stock: 5,
    destacado: true,
    enArco: false,
    edicionClase: "edition-remaster",
    imagen_url: "/imagenes/PRODUCTOS/ABBEY_ROAD_The_Beatles.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Come Together",
          "Something",
          "Maxwell's Silver Hammer",
          "Oh! Darling",
          "Octopus's Garden",
          "I Want You (She's So Heavy)"
        ]
      },
      {
        lado: "Lado B",
        pistas: [
          "Here Comes the Sun",
          "Because",
          "You Never Give Me Your Money",
          "Sun King",
          "Mean Mr. Mustard",
          "Polythene Pam",
          "She Came In Through the Bathroom Window",
          "Golden Slumbers",
          "Carry That Weight",
          "The End",
          "Her Majesty"
        ]
      }
    ]
  },
  {
    id: 17,
    nombre: "Clics Modernos",
    artista: "Charly García",
    descripcion:
      "Segundo álbum solista de Charly García, grabado en Nueva York en 1983 y considerado una obra cumbre del rock argentino. Reedición en vinilo de 180g con Nos siguen pegando abajo, No me dejan salir y Los dinosaurios.",
    condicion: "nuevo",
    genero: "Rock Nacional",
    anio: 1983,
    sello: "SG Discos / Interdisc",
    formato: 'LP 12" · 180g · 33 RPM · Reedición',
    precio: 42000,
    stock: 4,
    destacado: false,
    enArco: false,
    edicionClase: "edition-collector",
    imagen_url: "/imagenes/PRODUCTOS/CLICS_MODERNOS_Charly_Garcia.jpg",
    canciones: [
      {
        lado: "Lado A",
        pistas: [
          "Nos siguen pegando abajo (Pecado mortal)",
          "No soy un extraño",
          "Dos cero uno (Transas)",
          "Nuevos trapos",
          "Bancate ese defecto"
        ]
      },
      {
        lado: "Lado B",
        pistas: [
          "No me dejan salir",
          "Los dinosaurios",
          "Plateado sobre plateado (Huellas en el mar)",
          "Ojos de videotape"
        ]
      }
    ]
  }
];

