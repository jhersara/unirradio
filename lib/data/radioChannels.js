// Canales disponibles en la barra flotante.
//
// TODO: reemplazar estas URLs de prueba por los mounts reales de Centova
// Cast cuando este lista la integracion:
//   - "principal" -> mount del AutoDJ / transmision en vivo de Unirradio
//   - el resto    -> mount de cada emisora aliada (si van a sonar tambien
//                    desde la barra flotante al navegar el sitio)
//
// Se usan streams publicos de SomaFM solo para poder probar el reproductor
// (play/pause, cambio de canal y reconexion) mientras no tenemos las URLs
// reales.
export const radioChannels = [
  {
    id: 'principal',
    name: 'Unirradio · Señal Principal',
    logo: '/logo_unirradio.png',
    streamUrl: 'http://195.154.79.204:8478/index.html?sid=1',
  },
  {
    id: 'em-1',
    name: '+Radio',
    logo: '/radios/radio+Radio.jpeg',
    streamUrl: 'https://ice1.somafm.com/indiepop-128-mp3',
  },
  {
    id: 'em-2',
    name: 'BR Radio y TV',
    logo: '/radios/radioBR.jpeg',
    streamUrl: 'https://ice1.somafm.com/beatblender-128-mp3',
  },
]
