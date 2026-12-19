// Native (iOS/Android via Expo) fallback for Icon.web.js.
// MUI icons need a browser DOM, so native builds show a simple emoji instead.
// To get vector icons on native later, swap this for @expo/vector-icons (MaterialIcons).
import React from 'react';
import { Text } from 'react-native';

const EMOJI = {
  home: '🏠',
  apartment: '🏢',
  handshake: '🤝',
  contact: '👤',
  phone: '📞',
  whatsapp: '💬',
  place: '📍',
  translate: '🌐',
  villa: '🏡',
  play: '▶',
  pause: '⏸',
  fullscreen: '⛶',
  rotate: '🔄',
  videocam: '🎥',
  movie: '🎬',
  panorama: '🌐',
  download: '⬇',
  gallery: '🖼️',
  map: '🗺️',
  compass: '🧭',
  search: '🔍',
  document: '📄',
  sparkle: '✨',
  floorplan: '📐',
  check: '✓',
  office: '🏢',
};

export const Icon = ({ name, size, color, gap = false, style }) => {
  const glyph = EMOJI[name];
  if (!glyph) return null;
  return (
    <Text style={[typeof size === 'number' && { fontSize: size }, color && { color }, style]}>
      {glyph}
      {gap ? ' ' : ''}
    </Text>
  );
};

export default Icon;
