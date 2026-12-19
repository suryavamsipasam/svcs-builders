import React from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { getProjectMapQuery } from '../../services/contactService';

/**
 * Embedded Google Map of the project site (web only; no API key needed).
 * Shows the exact pin when mapLocation.latitude/longitude are set.
 */
export const SiteMapEmbed = ({ project, height = 220 }) => {
  if (Platform.OS !== 'web' || !project) return null;
  const query = getProjectMapQuery(project);
  const src = `https://www.google.com/maps?q=${query}&z=16&output=embed`;

  return (
    <View style={[styles.wrap, { height }]}>
      {React.createElement('iframe', {
        title: `${project.title} location map`,
        src,
        loading: 'lazy',
        referrerPolicy: 'no-referrer-when-downgrade',
        style: { border: 0, width: '100%', height: '100%' },
        allowFullScreen: true,
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E1EBE5',
    marginTop: 12,
    backgroundColor: '#EAF3EE',
  },
});

export default SiteMapEmbed;
