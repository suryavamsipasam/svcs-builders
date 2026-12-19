import { Linking, Alert, Platform } from 'react-native';
import { SVCS_COMPANY_INFO } from '../data/projectsData';
import { trackEvent } from './analytics';

export const openWhatsApp = async (customMessage) => {
  const phone = SVCS_COMPANY_INFO.whatsapp;
  const message = customMessage || `Hello Sri Venkateswara Constructions, I am interested in your projects and landowner partnership.`;
  const encodedText = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phone}?text=${encodedText}`;
  trackEvent('whatsapp_click');

  try {
    const supported = await Linking.canOpenURL(whatsappUrl);
    if (supported || Platform.OS === 'web') {
      await Linking.openURL(whatsappUrl);
    } else {
      Alert.alert(
        'WhatsApp Not Available',
        `Please contact us directly by phone: ${SVCS_COMPANY_INFO.phone}`
      );
    }
  } catch (err) {
    if (Platform.OS === 'web') {
      window.open(whatsappUrl, '_blank');
    } else {
      Alert.alert('Notice', `Please call our office at ${SVCS_COMPANY_INFO.phone}`);
    }
  }
};

export const dialPhoneNumber = async () => {
  const cleanNumber = SVCS_COMPANY_INFO.phone.replace(/[^0-9+]/g, '');
  const telUrl = `tel:${cleanNumber}`;
  trackEvent('phone_call_click');

  try {
    const supported = await Linking.canOpenURL(telUrl);
    if (supported || Platform.OS === 'web') {
      await Linking.openURL(telUrl);
    } else {
      Alert.alert('Phone Call', `Office line: ${SVCS_COMPANY_INFO.phone}`);
    }
  } catch (err) {
    Alert.alert('Phone Call', `Office line: ${SVCS_COMPANY_INFO.phone}`);
  }
};

export const openMapDirections = async () => {
  const query = encodeURIComponent(`${SVCS_COMPANY_INFO.name}, ${SVCS_COMPANY_INFO.address}`);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;
  trackEvent('map_directions_click', { target: 'office' });
  try {
    await Linking.openURL(mapUrl);
  } catch (err) {
    if (Platform.OS === 'web') {
      window.open(mapUrl, '_blank');
    } else {
      Alert.alert('Location', SVCS_COMPANY_INFO.address);
    }
  }
};

/** URL-encoded Google Maps query for a project: exact pin if known, else the address. */
export const getProjectMapQuery = (project) => {
  const mapData = project?.mapLocation;
  if (mapData?.latitude && mapData?.longitude) {
    return `${mapData.latitude},${mapData.longitude}`;
  }
  if (mapData?.address) return encodeURIComponent(mapData.address);
  return encodeURIComponent(`${project?.title || ''}, ${project?.location || ''}`);
};

export const openProjectLocationMap = async (project) => {
  if (!project) return;
  const mapData = project.mapLocation;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${getProjectMapQuery(project)}`;
  trackEvent('map_directions_click', { target: project.id });

  try {
    const supported = await Linking.canOpenURL(mapUrl);
    if (supported || Platform.OS === 'web') {
      await Linking.openURL(mapUrl);
    } else {
      Alert.alert('Project Location', mapData?.address || project.location);
    }
  } catch (err) {
    if (Platform.OS === 'web') {
      window.open(mapUrl, '_blank');
    } else {
      Alert.alert('Project Location', mapData?.address || project.location);
    }
  }
};
