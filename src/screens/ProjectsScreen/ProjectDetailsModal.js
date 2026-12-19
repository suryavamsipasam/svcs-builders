import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  Share,
  Platform,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { openWhatsApp, dialPhoneNumber, openProjectLocationMap } from '../../services/contactService';
import { trackEvent } from '../../services/analytics';
import { buildShareUrl } from '../../navigation/routes';
import { useLanguage } from '../../i18n/LanguageContext';
import { UnitAvailability } from '../../components/UnitAvailability/UnitAvailability';
import { EmiCalculator } from '../../components/EmiCalculator/EmiCalculator';
import { SiteMapEmbed } from '../../components/SiteMapEmbed/SiteMapEmbed';
import { theme } from '../../theme/theme';
import styles from './ProjectDetailsModal.styles';
import { Icon } from '../../components/Icon/Icon';

// Three.js is heavy (~150 kB gzipped); load the 3D tour only when its tab is opened.
const Tour360Viewer = lazy(() => import('../../components/Tour360Viewer/Tour360Viewer'));

export const ProjectDetailsModal = ({
  project,
  visible,
  onClose,
  initialTab = 'overview',
  onTabChange,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTabState] = useState(initialTab);
  const [selectedPlanIdx, setSelectedPlanIdx] = useState(0);
  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [zoomImage, setZoomImage] = useState(null);
  const [toast, setToast] = useState('');

  // Reset everything when a different project is opened
  useEffect(() => {
    setSelectedPlanIdx(0);
    setSelectedPageIdx(0);
    setZoomImage(null);
  }, [project?.id, visible]);

  // Follow the tab from the URL (e.g. a shared link or browser back/forward)
  useEffect(() => {
    setActiveTabState(initialTab || 'overview');
  }, [project?.id, initialTab]);

  useEffect(() => {
    if (project?.id && visible) {
      trackEvent('project_tab_view', { project: project.id, tab: activeTab });
    }
  }, [project?.id, visible, activeTab]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    if (onTabChange) onTabChange(tab);
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || !visible) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (zoomImage) {
          setZoomImage(null);
        } else if (onClose) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, zoomImage, onClose]);

  if (!project || !visible) return null;

  const brochurePages =
    project.brochurePages && project.brochurePages.length > 0
      ? project.brochurePages
      : (project.images || [project.heroImage]).map((img, i) => ({
          key: `img-${i}`,
          title: i === 0 ? 'Project View' : `Brochure Page ${i + 1}`,
          subtitle: project.title,
          image: img,
        }));

  const activeBrochurePage = brochurePages[selectedPageIdx] || brochurePages[0];
  const floorPlanSheet =
    brochurePages.find((p) => p.key === 'floor-plan') || brochurePages[0];

  const handleShare = async () => {
    const url = buildShareUrl({ projectId: project.id, projectTab: activeTab });
    const message = `Check out ${project.title} by Sri Venkateswara Constructions in ${project.location}.`;
    trackEvent('share', { project: project.id, tab: activeTab });

    if (Platform.OS === 'web') {
      // Phones: native share sheet. Desktop browsers usually lack it -> copy link.
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({ title: project.title, text: message, url });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return; // user closed the sheet
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        setToast(t('project.linkCopied'));
      } catch (err) {
        window.prompt('Copy this link:', url); // eslint-disable-line no-alert
      }
      return;
    }

    try {
      await Share.share({ title: project.title, message: `${message} ${url}`.trim() });
    } catch (err) {
      // ignore
    }
  };

  const handleBookVisit = () => {
    const text = `Hello Sri Venkateswara Constructions, I would like to schedule a site visit for *${project.title}* at *${project.location}*.`;
    openWhatsApp(text);
  };

  const currentPlan = project.floorPlans && project.floorPlans[selectedPlanIdx];

  const modalBody = (
      <SafeAreaView style={styles.safeArea}>
        {/* Sticky Header with Back & Share */}
        <View style={styles.modalHeader}>
          <TouchableOpacity style={styles.headerBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.headerBtnText}>{t('project.back')}</Text>
          </TouchableOpacity>
          <Text style={styles.modalHeaderTitle} numberOfLines={1}>
            {project.title}
          </Text>
          <TouchableOpacity style={styles.headerBtn} onPress={handleShare} activeOpacity={0.7}>
            <Text style={styles.headerBtnText}>{t('project.share')}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Main Hero Gallery */}
          <TouchableOpacity
            style={styles.heroWrapper}
            activeOpacity={0.94}
            onPress={() =>
              setZoomImage({
                uri: activeBrochurePage?.image || project.heroImage,
                title: activeBrochurePage?.title || project.title,
              })
            }
          >
            <Image
              source={{ uri: activeBrochurePage?.image || project.heroImage }}
              style={styles.heroImage}
              resizeMode={activeBrochurePage?.key === 'exterior' ? 'cover' : 'contain'}
            />
            <View style={styles.heroStatusBadge}>
              <Text style={styles.heroStatusText}>
                {project.status} · {project.category}
              </Text>
            </View>
            <View style={styles.heroReraBadge}>
              <Text style={styles.heroReraText}>
                {project.badgeText || (project.reraId ? `RERA: ${project.reraId}` : project.city)} • Tap to Zoom
              </Text>
            </View>
          </TouchableOpacity>

          {/* Title & Key Highlights Card */}
          <View style={styles.mainInfoCard}>
            <Text style={styles.projectMainTitle}>{project.title}</Text>
            <Text style={styles.projectSubtitle}>{project.subtitle}</Text>

            <TouchableOpacity
              style={styles.locationPillBtn}
              onPress={() => openProjectLocationMap(project)}
              activeOpacity={0.75}
            >
              <Text style={styles.locationDetail}><Icon name="place" gap />{project.location}</Text>
              <View style={styles.mapBadge}>
                <Text style={styles.mapBadgeText}>Open Maps ↗</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.priceRow}>
              <View>
                <Text style={styles.priceLabel}>Price Guide</Text>
                <Text style={styles.priceValue}>{project.priceFull}</Text>
              </View>
              <View style={styles.possessionBadge}>
                <Text style={styles.possessionLabel}>Structure</Text>
                <Text style={styles.possessionValue}>{project.totalFloors || project.possession}</Text>
              </View>
            </View>
            {project.priceNote ? (
              <Text style={styles.priceNoteText}>{project.priceNote}</Text>
            ) : null}

            <TouchableOpacity
              style={styles.tourLaunchBtn}
              onPress={() => setActiveTab('tour360')}
              activeOpacity={0.88}
            >
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.tourLaunchTitle}><Icon name="videocam" gap />360° 3D & Guided Video Tour</Text>
                <Text style={styles.tourLaunchSub}>
                  Explore 2 BHK (1164 Sft) & 3 BHK (1632 / 1641 Sft) in 360° with measurements
                </Text>
              </View>
              <Text style={styles.tourLaunchArrow}>Open 360° →</Text>
            </TouchableOpacity>
          </View>

          {/* Brochure Pages Selector Strip */}
          {brochurePages.length > 1 && (
            <View style={styles.gallerySection}>
              <Text style={styles.galleryTitle}>
                Official Brochure Sheets ({brochurePages.length}) — Tap to View
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.galleryStrip}
              >
                {brochurePages.map((page, idx) => {
                  const isActive = selectedPageIdx === idx;
                  return (
                    <TouchableOpacity
                      key={page.key || idx}
                      style={[
                        styles.galleryThumbCard,
                        isActive && styles.galleryThumbCardActive,
                      ]}
                      onPress={() => setSelectedPageIdx(idx)}
                      activeOpacity={0.85}
                    >
                      <Image
                        source={{ uri: page.image }}
                        style={styles.galleryThumbImg}
                        resizeMode="cover"
                      />
                      <Text style={styles.galleryThumbLabel} numberOfLines={1}>
                        {page.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Sub Navigation Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subTabsContainer}>
            {[
              { key: 'overview', label: t('project.tabOverview') },
              project.unitInventory && { key: 'units', label: t('project.tabUnits') },
              project.floorPlans?.length && { key: 'pricing', label: t('project.tabPricing') },
              { key: 'tour360', label: t('project.tabTour') },
              { key: 'floorPlans', label: t('project.tabFloorPlans') },
              { key: 'drawings', label: t('project.tabDrawings') },
              { key: 'amenities', label: t('project.tabAmenities') },
              { key: 'progress', label: t('project.tabProgress') },
              { key: 'location', label: t('project.tabLocation') },
            ].filter(Boolean).map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.subTabItem, isActive && styles.subTabItemActive]}
                  onPress={() => setActiveTab(tab.key)}
                >
                  <Text style={[styles.subTabLabel, isActive && styles.subTabLabelActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <View style={styles.tabContentCard}>
              <Text style={styles.cardSectionHeading}>About the Project</Text>
              <Text style={styles.paragraphText}>{project.about}</Text>

              <Text style={[styles.cardSectionHeading, { marginTop: 18 }]}>Structural Specifications</Text>
              <View style={styles.specsList}>
                {project.specifications &&
                  project.specifications.map((spec, i) => (
                    <View key={i} style={styles.specItem}>
                      <Text style={styles.specLabel}>{spec.label}:</Text>
                      <Text style={styles.specVal}>{spec.val}</Text>
                    </View>
                  ))}
              </View>

              <View style={styles.quickMetricsGrid}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricVal}>{project.totalFloors}</Text>
                  <Text style={styles.metricTitle}>Structure</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricVal}>{project.totalUnits}</Text>
                  <Text style={styles.metricTitle}>Total Units</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricVal}>{project.openSpace || '70%'}</Text>
                  <Text style={styles.metricTitle}>Open Space</Text>
                </View>
              </View>
            </View>
          )}

          {/* Flat Availability */}
          {activeTab === 'units' && project.unitInventory && (
            <View style={styles.tabContentCard}>
              <UnitAvailability project={project} />
            </View>
          )}

          {/* Price & EMI Calculator */}
          {activeTab === 'pricing' && (
            <View style={styles.tabContentCard}>
              <EmiCalculator project={project} />
            </View>
          )}

          {/* Tab 1b: 360° 3D & Guided Video Tour */}
          {activeTab === 'tour360' && (
            <View style={styles.tabContentCard}>
              <Text style={styles.cardSectionHeading}>360° Virtual Walkthrough & Video Tour</Text>
              <Text style={styles.paragraphText}>
                Spin the proportional 3D apartment model 360° with exact brochure measurements, or play the guided architectural tour.
              </Text>
              <Suspense
                fallback={
                  <View style={{ paddingVertical: 48, alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#0F5F3B" />
                  </View>
                }
              >
                <Tour360Viewer initialUnitId={currentPlan?.id || 'royal-1164-sft'} />
              </Suspense>
            </View>
          )}

          {/* Tab 2: Floor Plans */}
          {activeTab === 'floorPlans' && (
            <View style={styles.tabContentCard}>
              <Text style={styles.cardSectionHeading}>Typical Floor Plan & Unit Layouts</Text>
              <Text style={styles.paragraphText}>
                Tap the brochure floor plan below to zoom in and view full measurements, or select a unit type for room-by-room dimensions.
              </Text>

              {floorPlanSheet?.image && (
                <TouchableOpacity
                  style={styles.sheetPreviewBox}
                  activeOpacity={0.9}
                  onPress={() =>
                    setZoomImage({
                      uri: floorPlanSheet.image,
                      title: floorPlanSheet.title || 'Typical Floor Plan',
                    })
                  }
                >
                  <Image
                    source={{ uri: floorPlanSheet.image }}
                    style={styles.sheetPreviewImage}
                    resizeMode="contain"
                  />
                  <View style={styles.sheetPreviewCaptionRow}>
                    <Text style={styles.sheetPreviewCaption} numberOfLines={1}>
                      {floorPlanSheet.subtitle || 'Typical Floor Plan'}
                    </Text>
                    <Text style={styles.sheetZoomHint}>Full View ↗</Text>
                  </View>
                </TouchableOpacity>
              )}

              {project.floorPlans && project.floorPlans.length > 0 ? (
                <>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.planChipsRow}>
                      {project.floorPlans.map((plan, idx) => (
                        <TouchableOpacity
                          key={plan.id}
                          style={[
                            styles.planSelectorChip,
                            selectedPlanIdx === idx && styles.planSelectorChipActive,
                          ]}
                          onPress={() => setSelectedPlanIdx(idx)}
                        >
                          <Text
                            style={[
                              styles.planSelectorText,
                              selectedPlanIdx === idx && styles.planSelectorTextActive,
                            ]}
                          >
                            {plan.bhk}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>

                  {currentPlan && (
                    <View style={styles.activePlanBox}>
                      <View style={styles.planHeader}>
                        <Text style={styles.planTitle}>{currentPlan.name}</Text>
                        <Text style={styles.planFacing}>{currentPlan.facing}</Text>
                      </View>

                      <View style={styles.diagramCanvas}>
                        <View style={styles.diagramGrid}>
                          <View style={styles.diagramRoomBig}>
                            <Text style={styles.roomText}>Living & Dining</Text>
                            <Text style={styles.roomDimText}>{currentPlan.dimensions?.livingRoom || "20'0\" x 13'6\""}</Text>
                          </View>
                          <View style={styles.diagramRoomSide}>
                            <View style={styles.roomSmall}>
                              <Text style={styles.roomText}>Kitchen</Text>
                              <Text style={styles.roomDimText}>{currentPlan.dimensions?.kitchen || "13'8\" x 13'6\""}</Text>
                            </View>
                            <View style={styles.roomSmall}>
                              <Text style={styles.roomText}>Balcony</Text>
                              <Text style={styles.roomDimText}>{currentPlan.dimensions?.balcony || "14'0\" x 4'8\""}</Text>
                            </View>
                          </View>
                        </View>
                        <View style={styles.diagramBedroomsRow}>
                          <View style={styles.diagramBedMaster}>
                            <Text style={styles.roomText}>Master Bedroom</Text>
                            <Text style={styles.roomDimText}>{currentPlan.dimensions?.masterBedroom || "14' x 12'"}</Text>
                          </View>
                          <View style={styles.diagramBedSec}>
                            <Text style={styles.roomText}>Bedroom 2</Text>
                            <Text style={styles.roomDimText}>{currentPlan.dimensions?.bedroom2 || "12' x 11'"}</Text>
                          </View>
                        </View>
                        {(currentPlan.dimensions?.bedroom3 || currentPlan.dimensions?.toilets) && (
                          <View style={[styles.diagramBedroomsRow, { marginTop: 8 }]}>
                            {currentPlan.dimensions?.bedroom3 ? (
                              <View style={styles.diagramBedSec}>
                                <Text style={styles.roomText}>Bedroom 3</Text>
                                <Text style={styles.roomDimText}>{currentPlan.dimensions.bedroom3}</Text>
                              </View>
                            ) : null}
                            {currentPlan.dimensions?.toilets ? (
                              <View style={styles.diagramBedSec}>
                                <Text style={styles.roomText}>Toilets</Text>
                                <Text style={styles.roomDimText}>{currentPlan.dimensions.toilets}</Text>
                              </View>
                            ) : null}
                          </View>
                        )}
                      </View>

                      <View style={styles.areaRow}>
                        <View style={styles.areaItem}>
                          <Text style={styles.areaNum}>{currentPlan.sqft} Sft</Text>
                          <Text style={styles.areaLabel}>Built-up Area</Text>
                        </View>
                        <View style={styles.areaDivider} />
                        <View style={styles.areaItem}>
                          <Text style={styles.areaNum}>
                            {currentPlan.carpetSqft
                              ? `${currentPlan.carpetSqft} Sft`
                              : currentPlan.unitNumbers || currentPlan.bhk}
                          </Text>
                          <Text style={styles.areaLabel}>
                            {currentPlan.carpetSqft ? 'Usable Carpet Area' : 'Typical Floor Units'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  )}
                </>
              ) : (
                <View style={styles.emptyTabBox}>
                  <Text style={styles.emptyTabText}>Floor plans available upon request.</Text>
                </View>
              )}
            </View>
          )}

          {/* Tab 3: Drawings & Approvals */}
          {activeTab === 'drawings' && (
            <View style={styles.tabContentCard}>
              <Text style={styles.cardSectionHeading}>Sanctioned Drawings & Certifications</Text>
              <Text style={styles.paragraphText}>
                All projects are verified and sanctioned with complete municipal and fire approvals.
              </Text>

              <View style={styles.drawingsList}>
                {project.drawings && project.drawings.length > 0 ? (
                  project.drawings.map((doc, idx) => (
                    <View key={idx} style={styles.drawingItem}>
                      <View style={styles.docIconBox}>
                        <Text style={styles.docIcon}><Icon name="document" /></Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.docTitle}>{doc.title}</Text>
                        <Text style={styles.docType}>{doc.type} • {doc.pages}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.docActionBtn}
                        onPress={() => {
                          if (doc.image) {
                            setZoomImage({ uri: doc.image, title: doc.title });
                          } else {
                            const msg = `Hello SVCS, please send me the drawing copy for: ${doc.title} (${project.title}).`;
                            openWhatsApp(msg);
                          }
                        }}
                      >
                        <Text style={styles.docActionText}>{doc.image ? 'View Sheet' : 'Request PDF'}</Text>
                      </TouchableOpacity>
                    </View>
                  ))
                ) : (
                  <View style={styles.emptyTabBox}>
                    <Text style={styles.emptyTabText}>Approvals and sanctioned layout available on request.</Text>
                  </View>
                )}
              </View>

              {/* Download Full Brochure Banner */}
              <TouchableOpacity
                style={styles.brochureBanner}
                onPress={() => {
                  if (project.brochurePdfUrl) {
                    trackEvent('brochure_download', { project: project.id });
                    if (Platform.OS === 'web') {
                      window.open(project.brochurePdfUrl, '_blank', 'noopener');
                    } else {
                      Linking.openURL(project.brochurePdfUrl);
                    }
                    return;
                  }
                  const msg = `Hello Sri Venkateswara Constructions, please send me the full brochure PDF for *${project.title}*.`;
                  openWhatsApp(msg);
                }}
              >
                <Text style={styles.brochureIcon}><Icon name={project.brochurePdfUrl ? 'download' : 'whatsapp'} /></Text>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.brochureTitle}>
                    {project.brochurePdfUrl ? t('project.brochureDownload') : t('project.brochureRequest')}
                  </Text>
                  <Text style={styles.brochureSub}>
                    {project.brochurePdfUrl ? t('project.brochureDownloadSub') : t('project.brochureRequestSub')}
                  </Text>
                </View>
                <Text style={styles.brochureArrow}>→</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Tab 4: Amenities */}
          {activeTab === 'amenities' && (
            <View style={styles.tabContentCard}>
              <Text style={styles.cardSectionHeading}>World-Class Amenities</Text>
              <Text style={styles.paragraphText}>
                Carefully planned facilities designed for community wellness, safety, and modern convenience.
              </Text>

              <View style={styles.amenitiesGrid}>
                {project.amenities &&
                  project.amenities.map((amenity, i) => (
                    <View key={i} style={styles.amenityCard}>
                      <Text style={styles.amenityStar}><Icon name="check" /></Text>
                      <Text style={styles.amenityName}>{amenity.name}</Text>
                      <Text style={styles.amenityDesc}>{amenity.desc}</Text>
                    </View>
                  ))}
              </View>
            </View>
          )}

          {/* Tab 5: Construction Progress */}
          {activeTab === 'progress' && (
            <View style={styles.tabContentCard}>
              <Text style={styles.cardSectionHeading}>{t('project.progressHeading')}</Text>
              <Text style={styles.paragraphText}>{t('project.progressSub')}</Text>

              <View style={styles.progressTimeline}>
                {project.constructionProgress &&
                  project.constructionProgress.map((item, idx) => (
                    <View key={idx} style={styles.timelineItem}>
                      <View style={styles.timelinePoint}>
                        <View
                          style={[
                            styles.timelineDot,
                            item.percent === 100
                              ? { backgroundColor: '#1B8755' }
                              : item.percent > 0
                              ? { backgroundColor: '#1B8755' }
                              : { backgroundColor: '#E1EBE5' },
                          ]}
                        />
                        {idx !== project.constructionProgress.length - 1 && (
                          <View style={styles.timelineLine} />
                        )}
                      </View>

                      <View style={styles.timelineContent}>
                        <View style={styles.timelineTitleRow}>
                          <Text style={styles.timelineStageTitle}>{item.title}</Text>
                          <Text
                            style={[
                              styles.timelinePercent,
                              item.percent === 100 && { color: '#1B8755' },
                            ]}
                          >
                            {item.percent}%
                          </Text>
                        </View>
                        <Text style={styles.timelineDate}>
                          Status: {item.status} ({item.date})
                        </Text>
                        <View style={styles.progressBarBg}>
                          <View
                            style={[
                              styles.progressBarFill,
                              {
                                width: `${item.percent}%`,
                                backgroundColor:
                                  item.percent === 100 ? '#1B8755' : '#1B8755',
                              },
                            ]}
                          />
                        </View>
                      </View>
                    </View>
                  ))}
              </View>

              {/* Dated site photo updates */}
              <Text style={[styles.cardSectionHeading, { marginTop: 18 }]}>{t('project.sitePhotos')}</Text>
              {project.progressPhotos && project.progressPhotos.length > 0 ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
                  {project.progressPhotos.map((photo, idx) => (
                    <TouchableOpacity
                      key={photo.image || idx}
                      style={{ width: '50%', padding: 4 }}
                      activeOpacity={0.9}
                      onPress={() =>
                        setZoomImage({ uri: photo.image, title: `${photo.date || ''} ${photo.caption || ''}`.trim() })
                      }
                    >
                      <Image
                        source={{ uri: photo.image }}
                        style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 8, backgroundColor: '#EAF3EE' }}
                        resizeMode="cover"
                      />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F5F3B', marginTop: 4 }}>
                        {photo.date}
                      </Text>
                      {photo.caption ? (
                        <Text style={{ fontSize: 11, color: '#3F5148' }} numberOfLines={2}>
                          {photo.caption}
                        </Text>
                      ) : null}
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View>
                  <Text style={styles.paragraphText}>{t('project.sitePhotosEmpty')}</Text>
                  <TouchableOpacity
                    onPress={() =>
                      openWhatsApp(`Hello SVCS, please share the latest construction site photos of *${project.title}*.`)
                    }
                  >
                    <Text style={{ color: '#128C7E', fontWeight: '800', fontSize: 13, marginTop: 6 }}>
                      {t('project.requestPhotos')}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* Tab 6: Google Maps Location & Connectivity */}
          {activeTab === 'location' && (
            <View style={styles.tabContentCard}>
              <Text style={styles.cardSectionHeading}>{t('project.locationHeading')}</Text>
              {project.mapLocation?.landmark ? (
                <Text style={styles.paragraphText}>{project.mapLocation.landmark}</Text>
              ) : null}

              {/* Dedicated Interactive Map Card */}
              <View style={styles.mapCard}>
                <View style={styles.mapCardHeader}>
                  <View style={styles.mapIconCircle}>
                    <Text style={styles.mapIcon}><Icon name="place" /></Text>
                  </View>
                  <View style={styles.mapInfoCol}>
                    <Text style={styles.mapSiteTitle}>{project.title} Site Location</Text>
                    <Text style={styles.mapAddressText}>
                      {project.mapLocation?.address || project.location}
                    </Text>
                    {project.mapLocation?.landmark ? (
                      <Text style={styles.mapLandmarkText}>
                        {t('project.landmark')}: {project.mapLocation.landmark}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.googleMapsButton}
                  onPress={() => openProjectLocationMap(project)}
                  activeOpacity={0.88}
                >
                  <Text style={styles.googleMapsBtnIcon}><Icon name="map" /></Text>
                  <Text style={styles.googleMapsBtnText}>{t('project.directions')}</Text>
                </TouchableOpacity>

                <SiteMapEmbed project={project} />
              </View>

              {/* Nearby Transit & Distance Guide */}
              {project.mapLocation?.nearbyLandmarks && (
                <View style={styles.nearbySection}>
                  <Text style={styles.nearbySectionHeading}>{t('project.nearby')}</Text>
                  <View style={styles.nearbyList}>
                    {project.mapLocation.nearbyLandmarks.map((landmark, idx) => (
                      <View key={idx} style={styles.nearbyItem}>
                        <View style={styles.nearbyDot} />
                        <Text style={styles.nearbyName}>{landmark.name}</Text>
                        <Text style={styles.nearbyTime}>{landmark.distance}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          <View style={{ height: 90 }} />
        </ScrollView>

        {/* Sticky Bottom Actions Bar */}
        <View style={styles.stickyBottomBar}>
          <TouchableOpacity
            style={styles.actionWhatsappBtn}
            onPress={() => {
              const msg = `Hello SVCS, I am interested in *${project.title}* at *${project.location}*. Please send pricing and floor plans.`;
              openWhatsApp(msg);
            }}
            activeOpacity={0.88}
          >
            <Text style={[styles.actionIcon, { color: '#FFFFFF' }]}><Icon name="whatsapp" /></Text>
            <Text style={styles.actionWhatsappText}>{t('project.whatsapp')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCallBtn}
            onPress={dialPhoneNumber}
            activeOpacity={0.88}
          >
            <Text style={[styles.actionIcon, { color: theme.colors.primary }]}><Icon name="phone" /></Text>
            <Text style={styles.actionCallText}>{t('project.call')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionVisitBtn}
            onPress={handleBookVisit}
            activeOpacity={0.88}
          >
            <Text style={styles.actionVisitText}>{t('project.bookVisit')}</Text>
          </TouchableOpacity>
        </View>

        {/* "Link copied" toast */}
        {toast ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 64,
              alignSelf: 'center',
              backgroundColor: 'rgba(10, 61, 39, 0.92)',
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 999,
              zIndex: 50,
            }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>✓ {toast}</Text>
          </View>
        ) : null}

        {/* Full-Screen Brochure Sheet Lightbox */}
        {zoomImage ? (() => {
          const lightboxInner = (
            <SafeAreaView style={Platform.OS === 'web' ? { flex: 1 } : styles.lightboxOverlay}>
              <View style={styles.lightboxHeader}>
                <Text style={styles.lightboxTitle} numberOfLines={1}>
                  {zoomImage?.title || project.title}
                </Text>
                <TouchableOpacity
                  style={styles.lightboxCloseBtn}
                  onPress={() => setZoomImage(null)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.lightboxCloseText}>✕ Close</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.lightboxImageWrap}>
                <Image
                  source={{ uri: zoomImage.uri }}
                  style={styles.lightboxImage}
                  resizeMode="contain"
                />
              </View>
            </SafeAreaView>
          );

          return Platform.OS === 'web' ? (
            <View style={styles.webLightboxOverlay}>{lightboxInner}</View>
          ) : (
            <Modal
              visible={Boolean(zoomImage)}
              transparent
              animationType="fade"
              onRequestClose={() => setZoomImage(null)}
            >
              {lightboxInner}
            </Modal>
          );
        })() : null}
      </SafeAreaView>
  );

  if (Platform.OS === 'web') {
    return <View style={styles.webModalOverlay}>{modalBody}</View>;
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {modalBody}
    </Modal>
  );
};

export default ProjectDetailsModal;
