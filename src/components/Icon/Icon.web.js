// Web icons: Material (MUI) rounded icons as inline SVG.
// By default an icon inherits the surrounding text's colour and size (1em),
// so <Text style={styles.someIcon}><Icon name="phone" /></Text> just works.
// Native builds use Icon.js (emoji fallback) because MUI needs a browser DOM.
import React from 'react';
import HomeRounded from '@mui/icons-material/HomeRounded';
import ApartmentRounded from '@mui/icons-material/ApartmentRounded';
import HandshakeRounded from '@mui/icons-material/HandshakeRounded';
import SupportAgentRounded from '@mui/icons-material/SupportAgentRounded';
import PhoneRounded from '@mui/icons-material/PhoneRounded';
import WhatsApp from '@mui/icons-material/WhatsApp';
import PlaceRounded from '@mui/icons-material/PlaceRounded';
import TranslateRounded from '@mui/icons-material/TranslateRounded';
import VillaRounded from '@mui/icons-material/VillaRounded';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';
import PauseRounded from '@mui/icons-material/PauseRounded';
import FullscreenRounded from '@mui/icons-material/FullscreenRounded';
import ThreeSixtyRounded from '@mui/icons-material/ThreeSixtyRounded';
import VideocamRounded from '@mui/icons-material/VideocamRounded';
import MovieRounded from '@mui/icons-material/MovieRounded';
import PanoramaPhotosphereRounded from '@mui/icons-material/PanoramaPhotosphereRounded';
import DownloadRounded from '@mui/icons-material/DownloadRounded';
import CollectionsRounded from '@mui/icons-material/CollectionsRounded';
import MapRounded from '@mui/icons-material/MapRounded';
import ExploreRounded from '@mui/icons-material/ExploreRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import DescriptionRounded from '@mui/icons-material/DescriptionRounded';
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded';
import SquareFootRounded from '@mui/icons-material/SquareFootRounded';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import BusinessRounded from '@mui/icons-material/BusinessRounded';

const ICONS = {
  home: HomeRounded,
  apartment: ApartmentRounded,
  handshake: HandshakeRounded,
  contact: SupportAgentRounded,
  phone: PhoneRounded,
  whatsapp: WhatsApp,
  place: PlaceRounded,
  translate: TranslateRounded,
  villa: VillaRounded,
  play: PlayArrowRounded,
  pause: PauseRounded,
  fullscreen: FullscreenRounded,
  rotate: ThreeSixtyRounded,
  videocam: VideocamRounded,
  movie: MovieRounded,
  panorama: PanoramaPhotosphereRounded,
  download: DownloadRounded,
  gallery: CollectionsRounded,
  map: MapRounded,
  compass: ExploreRounded,
  search: SearchRounded,
  document: DescriptionRounded,
  sparkle: AutoAwesomeRounded,
  floorplan: SquareFootRounded,
  check: CheckCircleRounded,
  office: BusinessRounded,
};

/**
 * @param {string} name   key from ICONS
 * @param {number|string} [size='1.15em']  px number, or CSS size relative to text
 * @param {string} [color='currentColor']
 * @param {boolean} [gap]  add space after the icon (for "icon + label" text)
 */
export const Icon = ({ name, size = '1.15em', color = 'currentColor', gap = false, style }) => {
  const Component = ICONS[name];
  if (!Component) return null;
  return (
    <Component
      aria-hidden="true"
      focusable="false"
      style={{
        fontSize: size,
        color,
        verticalAlign: '-0.2em',
        flexShrink: 0,
        marginRight: gap ? '0.35em' : 0,
        ...style,
      }}
    />
  );
};

export default Icon;
