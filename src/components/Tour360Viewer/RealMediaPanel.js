import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
} from 'react-native';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { openWhatsApp } from '../../services/contactService';
import styles from './Tour360Viewer.styles';
import { Icon } from '../Icon/Icon';

const CINEMA_DURATION_MS = 4500;

/**
 * Handles Photorealistic HD Cinema Tour + Drop-In Real Video (.mp4 / YouTube) + 360° Panorama Spheres.
 */
export const RealMediaPanel = ({
  unitId,
  unitLabel,
  scenes,
  mediaSlot,
  portalEl,
}) => {
  const hasRealVideo = Boolean(mediaSlot?.mp4Url || mediaSlot?.youtubeEmbedUrl);
  const hasPanoramas = Boolean(mediaSlot?.panoramas && mediaSlot.panoramas.length > 0);

  const [subMode, setSubMode] = useState(hasRealVideo ? 'video' : 'cinema'); // 'cinema' | 'video' | 'pano'
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [kenBurns, setKenBurns] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [panoIdx, setPanoIdx] = useState(0);

  const panoMountRef = useRef(null);

  useEffect(() => {
    setSceneIdx(0);
    setPanoIdx(0);
  }, [unitId]);

  useEffect(() => {
    if (subMode !== 'cinema') return undefined;
    setKenBurns(false);
    const kick = setTimeout(() => setKenBurns(true), 60);
    if (!isPlaying) return () => clearTimeout(kick);

    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % scenes.length);
    }, CINEMA_DURATION_MS);
    return () => {
      clearTimeout(kick);
      clearInterval(timer);
    };
  }, [subMode, isPlaying, sceneIdx, scenes.length]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !isFullScreen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isFullScreen]);

  // 360° Equirectangular Panorama sphere viewer when panorama images are configured
  useEffect(() => {
    if (Platform.OS !== 'web' || subMode !== 'pano' || !hasPanoramas) return undefined;
    const container = panoMountRef.current;
    const pano = mediaSlot.panoramas[panoIdx];
    if (!container || !pano?.image) return undefined;

    const w = container.clientWidth || 360;
    const h = container.clientHeight || 300;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(72, w / h, 0.1, 100);
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    const tex = loader.load(pano.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sphereGeo = new THREE.SphereGeometry(20, 48, 32);
    sphereGeo.scale(-1, 1, 1);
    const sphereMat = new THREE.MeshBasicMaterial({ map: tex });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(sphere);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.rotateSpeed = -0.35;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.7;

    let rafId = null;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      controls.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      tex.dispose();
      renderer.dispose();
    };
  }, [subMode, hasPanoramas, mediaSlot, panoIdx, isFullScreen]);

  const currentScene = scenes[sceneIdx] || scenes[0];
  const pan = kenBurns
    ? currentScene.panTo || { scale: 1.2, x: 3, y: -2 }
    : currentScene.panFrom || { scale: 1.04, x: -3, y: 0 };

  const handleBookVisit = () => {
    openWhatsApp(
      `Hello Sri Venkateswara Constructions, I just viewed the *${unitLabel}* tour for *SVC's Royal Residency* in Addanki and would like to schedule a site visit.`
    );
  };

  const renderCinemaContent = () => {
    const inner = (
      <>
        {Platform.OS === 'web' ? (
          <div style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative' }}>
            <img
              src={currentScene.image}
              alt={currentScene.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: isFullScreen ? 'contain' : 'cover',
                backgroundColor: '#0A3D27',
                transform: `scale(${pan.scale}) translate(${pan.x}%, ${pan.y}%)`,
                transition: 'transform 4.3s ease-in-out',
              }}
            />
          </div>
        ) : (
          <Image
            source={{ uri: currentScene.image }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        )}

        <View style={styles.topOverlayPill}>
          <View style={styles.badgeDark}>
            <Text style={styles.badgeDarkText}>
              Scene {sceneIdx + 1}/{scenes.length} • {unitLabel}
            </Text>
          </View>
          <View style={styles.viewportTopRightRow}>
            {!isFullScreen && (
              <View style={styles.badgeGold}>
                <Text style={styles.badgeGoldText}>
                  <Icon name={isPlaying ? 'play' : 'pause'} gap />{isPlaying ? 'CINEMA' : 'PAUSED'}
                </Text>
              </View>
            )}
            {Platform.OS === 'web' &&
              (isFullScreen ? (
                <TouchableOpacity
                  style={styles.fsCloseBtn}
                  onPress={() => setIsFullScreen(false)}
                >
                  <Text style={styles.fsCloseIcon}>✕</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.fullScreenFloatBtn}
                  onPress={() => setIsFullScreen(true)}
                >
                  <Text style={styles.fullScreenFloatText}><Icon name="fullscreen" gap />Full Screen</Text>
                </TouchableOpacity>
              ))}
          </View>
        </View>

        <View style={isFullScreen ? styles.fsBottomPanel : styles.videoOverlayBottom}>
          <Text style={styles.videoSceneTitle}>{currentScene.title}</Text>
          <Text style={styles.videoSceneRoom}>{currentScene.room}</Text>
          <Text style={styles.videoSceneMeasure}>
            {currentScene.measurement} • {currentScene.specNote}
          </Text>
          <View style={styles.videoProgressBarBg}>
            <View
              style={[
                styles.videoProgressBarFill,
                { width: `${((sceneIdx + 1) / scenes.length) * 100}%` },
              ]}
            />
          </View>

          {isFullScreen && (
            <View style={styles.fsControlsRow}>
              <TouchableOpacity
                style={[styles.fsCtrlBtn, isPlaying && styles.fsCtrlBtnActive]}
                onPress={() => setIsPlaying((v) => !v)}
              >
                <Text style={[styles.fsCtrlText, isPlaying && styles.fsCtrlTextDark]}>
                  <Icon name={isPlaying ? 'pause' : 'play'} gap />{isPlaying ? 'Pause' : 'Play'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.fsCtrlBtn}
                onPress={() => setSceneIdx((i) => (i - 1 + scenes.length) % scenes.length)}
              >
                <Text style={styles.fsCtrlText}>← Prev</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.fsCtrlBtn}
                onPress={() => setSceneIdx((i) => (i + 1) % scenes.length)}
              >
                <Text style={styles.fsCtrlText}>Next →</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.fsCtrlBtn, styles.fsCtrlBtnActive]}
                onPress={handleBookVisit}
              >
                <Text style={[styles.fsCtrlText, styles.fsCtrlTextDark]}>
                  <Icon name="whatsapp" gap />Book Visit
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.fsCtrlBtn}
                onPress={() => setIsFullScreen(false)}
              >
                <Text style={styles.fsCtrlText}>✕ Close</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </>
    );

    if (Platform.OS === 'web' && isFullScreen && portalEl) {
      return (
        <>
          <View style={styles.videoViewport} />
          {createPortal(
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: '100vw',
                height: '100dvh',
                zIndex: 2147483647,
                backgroundColor: '#0A3D27',
                overflow: 'hidden',
              }}
            >
              {inner}
            </div>,
            portalEl
          )}
        </>
      );
    }

    return <View style={styles.videoViewport}>{inner}</View>;
  };

  return (
    <View>
      {/* Sub-mode switcher: HD Cinema vs Real MP4 Video vs 360° Panorama */}
      <View style={styles.subMediaTabs}>
        <TouchableOpacity
          style={[styles.subMediaBtn, subMode === 'cinema' && styles.subMediaBtnActive]}
          onPress={() => setSubMode('cinema')}
        >
          <Text
            style={[
              styles.subMediaBtnText,
              subMode === 'cinema' && styles.subMediaBtnTextActive,
            ]}
          >
            <Icon name="movie" gap />HD Cinema Tour
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.subMediaBtn, subMode === 'video' && styles.subMediaBtnActive]}
          onPress={() => setSubMode('video')}
        >
          <Text
            style={[
              styles.subMediaBtnText,
              subMode === 'video' && styles.subMediaBtnTextActive,
            ]}
          >
            <Icon name="videocam" gap />Real Video {hasRealVideo ? '●' : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.subMediaBtn, subMode === 'pano' && styles.subMediaBtnActive]}
          onPress={() => setSubMode('pano')}
        >
          <Text
            style={[
              styles.subMediaBtnText,
              subMode === 'pano' && styles.subMediaBtnTextActive,
            ]}
          >
            <Icon name="panorama" gap />360° Panorama {hasPanoramas ? '●' : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {subMode === 'cinema' && (
        <View>
          {renderCinemaContent()}
          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={[styles.ctrlBtn, styles.ctrlBtnPrimary]}
              onPress={() => setIsPlaying((v) => !v)}
            >
              <Text style={[styles.ctrlBtnText, styles.ctrlBtnTextLight]}>
                <Icon name={isPlaying ? 'pause' : 'play'} gap />{isPlaying ? 'Pause' : 'Play'}
              </Text>
            </TouchableOpacity>
            {Platform.OS === 'web' && (
              <TouchableOpacity style={styles.ctrlBtn} onPress={() => setIsFullScreen(true)}>
                <Text style={styles.ctrlBtnText}><Icon name="fullscreen" gap />Full Screen</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.ctrlBtn}
              onPress={() => setSceneIdx((i) => (i - 1 + scenes.length) % scenes.length)}
            >
              <Text style={styles.ctrlBtnText}>← Prev</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.ctrlBtn}
              onPress={() => setSceneIdx((i) => (i + 1) % scenes.length)}
            >
              <Text style={styles.ctrlBtnText}>Next →</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.ctrlBtn} onPress={handleBookVisit}>
              <Text style={styles.ctrlBtnText}><Icon name="whatsapp" gap />Book Visit</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.scenePillsRow}>
              {scenes.map((sc, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.scenePill, sceneIdx === idx && styles.scenePillActive]}
                  onPress={() => {
                    setSceneIdx(idx);
                    setIsPlaying(false);
                  }}
                >
                  <Text
                    style={[
                      styles.scenePillText,
                      sceneIdx === idx && styles.scenePillTextActive,
                    ]}
                  >
                    {idx + 1}. {sc.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {subMode === 'video' && (
        <View style={styles.realMediaBox}>
          {hasRealVideo && Platform.OS === 'web' ? (
            mediaSlot.mp4Url ? (
              <video
                src={mediaSlot.mp4Url}
                controls
                playsInline
                style={{ width: '100%', height: 260, backgroundColor: '#000', borderRadius: 8 }}
              />
            ) : (
              <iframe
                src={mediaSlot.youtubeEmbedUrl}
                title={`${unitLabel} Real Video`}
                allow="autoplay; fullscreen"
                style={{ width: '100%', height: 260, border: 0, borderRadius: 8 }}
              />
            )
          ) : (
            <View style={styles.emptyMediaCard}>
              <Text style={styles.emptyMediaIcon}><Icon name="videocam" /></Text>
              <Text style={styles.emptyMediaTitle}>Real Site / Render Video Slot Ready</Text>
              <Text style={styles.emptyMediaSub}>
                Drop an exported Coohom / Homestyler or Addanki site .mp4 video into{' '}
                <Text style={{ fontWeight: '800' }}>public/videos/</Text> and link it in{' '}
                <Text style={{ fontWeight: '800' }}>REAL_MEDIA_SLOTS</Text> inside tour3dLayouts.js.
              </Text>
              <TouchableOpacity style={styles.emptyMediaBtn} onPress={handleBookVisit}>
                <Text style={styles.emptyMediaBtnText}>
                  <Icon name="whatsapp" gap />Request Sample Flat Video on WhatsApp
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {subMode === 'pano' && (
        <View style={styles.realMediaBox}>
          {hasPanoramas && Platform.OS === 'web' ? (
            <View style={styles.videoViewport}>
              <div
                ref={panoMountRef}
                style={{ width: '100%', height: '100%', touchAction: 'none', cursor: 'grab' }}
              />
            </View>
          ) : (
            <View style={styles.emptyMediaCard}>
              <Text style={styles.emptyMediaIcon}><Icon name="panorama" /></Text>
              <Text style={styles.emptyMediaTitle}>360° Equirectangular Panorama Ready</Text>
              <Text style={styles.emptyMediaSub}>
                Place 360° panorama .jpg exports from Coohom / Homestyler into{' '}
                <Text style={{ fontWeight: '800' }}>public/panoramas/</Text> and add them to{' '}
                <Text style={{ fontWeight: '800' }}>REAL_MEDIA_SLOTS</Text> for interactive 360° photo look-around.
              </Text>
              <TouchableOpacity style={styles.emptyMediaBtn} onPress={handleBookVisit}>
                <Text style={styles.emptyMediaBtnText}>
                  <Icon name="whatsapp" gap />Book In-Person Site Visit ({unitLabel})
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default RealMediaPanel;
