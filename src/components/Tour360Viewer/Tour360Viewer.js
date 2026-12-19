import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import {
  TOUR_3D_LAYOUTS,
  GUIDED_TOUR_SCENES,
  REAL_MEDIA_SLOTS,
} from '../../data/tour3dLayouts';
import { openWhatsApp } from '../../services/contactService';
import { buildApartment3D, disposeObject3D } from './buildApartment3D';
import { MiniFloorMapHUD } from './MiniFloorMapHUD';
import { RealMediaPanel } from './RealMediaPanel';
import styles from './Tour360Viewer.styles';
import { Icon } from '../Icon/Icon';

const UNIT_KEYS = ['royal-1164-sft', 'royal-1632-sft', 'royal-1641-sft'];
const STOP_DURATION_MS = 3400;

export const Tour360Viewer = ({ initialUnitId = 'royal-1164-sft' }) => {
  const [selectedUnitId, setSelectedUnitId] = useState(
    TOUR_3D_LAYOUTS[initialUnitId] ? initialUnitId : 'royal-1164-sft'
  );
  // 'walkthrough' (Door-to-Balcony 3D Video) | '3d' (360° Cutaway Model) | 'renders' (HD Views)
  const [mode, setMode] = useState('walkthrough');
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [portalEl, setPortalEl] = useState(null);
  const [webglError, setWebglError] = useState(null);

  // Walkthrough Video state
  const [stopIdx, setStopIdx] = useState(0);
  const [isWalkPlaying, setIsWalkPlaying] = useState(true);

  // Renders slideshow state moved into RealMediaPanel

  const mountRef = useRef(null);
  const sceneCtxRef = useRef(null);
  const savedCameraRef = useRef(null);
  const autoRotateRef = useRef(isAutoRotate);
  const walkStateRef = useRef({
    stopIdx: 0,
    isPlaying: true,
    arrived: false,
    userDragged: false,
    targetCamPos: new THREE.Vector3(),
    targetLookAt: new THREE.Vector3(),
    currentLookAt: new THREE.Vector3(),
  });

  // StrictMode-safe document.body portal host for true full-screen on web
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const host = document.createElement('div');
    host.setAttribute('data-svcs-fullscreen-tour', 'true');
    document.body.appendChild(host);
    setPortalEl(host);
    return () => {
      if (host.parentNode) {
        host.parentNode.removeChild(host);
      }
      setPortalEl(null);
    };
  }, []);

  useEffect(() => {
    autoRotateRef.current = isAutoRotate;
    if (isAutoRotate) {
      walkStateRef.current.userDragged = false;
    }
    const ctx = sceneCtxRef.current;
    if (ctx?.controls && mode === '3d') {
      ctx.controls.autoRotate = isAutoRotate;
    }
  }, [isAutoRotate, mode]);

  useEffect(() => {
    if (sceneCtxRef.current?.labelsGroup) {
      sceneCtxRef.current.labelsGroup.visible = mode === '3d' ? showLabels : false;
    }
  }, [showLabels, mode]);

  useEffect(() => {
    if (initialUnitId && TOUR_3D_LAYOUTS[initialUnitId]) {
      savedCameraRef.current = null;
      setSelectedUnitId(initialUnitId);
      setStopIdx(0);
    }
  }, [initialUnitId]);

  // Escape key closes full-screen video overlay
  useEffect(() => {
    if (Platform.OS !== 'web' || !isFullScreen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isFullScreen]);

  const activeLayout = TOUR_3D_LAYOUTS[selectedUnitId] || TOUR_3D_LAYOUTS['royal-1164-sft'];
  const walkStops = useMemo(
    () => activeLayout.walkthroughStops || [],
    [activeLayout]
  );
  const currentStop = walkStops[stopIdx] || walkStops[0];
  const scenes = GUIDED_TOUR_SCENES[selectedUnitId] || GUIDED_TOUR_SCENES['royal-1164-sft'];
  const mediaSlot = REAL_MEDIA_SLOTS[selectedUnitId] || REAL_MEDIA_SLOTS['royal-1164-sft'];

  // Sync camera target whenever stopIdx, play state, or unit changes
  useEffect(() => {
    walkStateRef.current.stopIdx = stopIdx;
    walkStateRef.current.isPlaying = isWalkPlaying;

    const ctx = sceneCtxRef.current;
    const stop = walkStops[stopIdx];
    if (ctx && stop && mode === 'walkthrough') {
      const { cx, cz } = ctx;
      walkStateRef.current.arrived = false;
      walkStateRef.current.userDragged = false;
      walkStateRef.current.targetCamPos.set(
        stop.cameraPos[0] - cx,
        stop.cameraPos[1],
        stop.cameraPos[2] - cz
      );
      walkStateRef.current.targetLookAt.set(
        stop.lookAt[0] - cx,
        stop.lookAt[1],
        stop.lookAt[2] - cz
      );
      if (ctx.controls) {
        ctx.controls.autoRotate = !isWalkPlaying && autoRotateRef.current;
      }
    }
  }, [stopIdx, isWalkPlaying, walkStops, mode]);

  // Mount & cleanly rebuild Three.js scene when unit, mode, or full-screen container changes
  useEffect(() => {
    if (Platform.OS !== 'web' || mode === 'renders') return undefined;
    if (isFullScreen && !portalEl) return undefined;

    const container = mountRef.current;
    if (!container) return undefined;

    setWebglError(null);
    const isWalk = mode === 'walkthrough';
    const width = container.clientWidth || (isFullScreen ? window.innerWidth : 360);
    const height = container.clientHeight || (isFullScreen ? window.innerHeight : 360);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    } catch (err) {
      setWebglError('Could not initialize 3D WebGL view in this browser.');
      return undefined;
    }

    const bgHex = isWalk ? 0xdbe9f4 : 0xf4f2ec;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    if (isWalk) {
      scene.fog = new THREE.Fog(bgHex, 45, 130);
    }

    const camera = new THREE.PerspectiveCamera(isWalk ? 58 : 42, width / height, 0.1, 300);
    const { root, labelsGroup, ceilingGroup, textures, centerOffset, boundingRadius } =
      buildApartment3D(activeLayout, { walkthroughMode: isWalk });
    labelsGroup.visible = !isWalk && showLabels;
    scene.add(root);

    const cx = centerOffset.x;
    const cz = centerOffset.z;
    const dist = Math.max(36, boundingRadius * 1.15);

    if (savedCameraRef.current && savedCameraRef.current.mode === mode && savedCameraRef.current.unit === selectedUnitId) {
      camera.position.copy(savedCameraRef.current.pos);
      walkStateRef.current.currentLookAt.copy(savedCameraRef.current.target);
    } else if (isWalk && walkStops[0]) {
      const activeStop = walkStops[stopIdx] || walkStops[0];
      // Start slightly pulled back on Main Door so forward glide motion starts immediately
      const startPullBack = stopIdx === 0 ? 3.5 : 0;
      camera.position.set(
        activeStop.cameraPos[0] - cx,
        activeStop.cameraPos[1] + (stopIdx === 0 ? 0.6 : 0),
        activeStop.cameraPos[2] - cz + (activeStop.cameraPos[2] < activeStop.lookAt[2] ? -startPullBack : startPullBack)
      );
      walkStateRef.current.targetCamPos.set(
        activeStop.cameraPos[0] - cx,
        activeStop.cameraPos[1],
        activeStop.cameraPos[2] - cz
      );
      walkStateRef.current.targetLookAt.set(
        activeStop.lookAt[0] - cx,
        activeStop.lookAt[1],
        activeStop.lookAt[2] - cz
      );
      walkStateRef.current.currentLookAt.copy(walkStateRef.current.targetLookAt);
      walkStateRef.current.arrived = false;
    } else {
      camera.position.set(dist * 0.72, dist * 0.72, dist * 0.86);
      walkStateRef.current.currentLookAt.set(0, 0, 0);
    }

    renderer.setClearColor(bgHex, 1);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xfffdf8, 0x9aa39c, isWalk ? 1.25 : 1.15);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 0.95);
    dir.position.set(28, 42, 24);
    dir.castShadow = true;
    dir.shadow.mapSize.width = 1024;
    dir.shadow.mapSize.height = 1024;
    scene.add(dir);
    if (isWalk) {
      const interiorFill = new THREE.PointLight(0xfff5e0, 0.75, 60);
      interiorFill.position.set(0, 7.2, 0);
      scene.add(interiorFill);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = isWalk ? 2.5 : 18;
    controls.maxDistance = 88;
    controls.autoRotateSpeed = 1.65;
    // In walkthrough mode, we do smooth in-room head pan instead of orbiting through walls
    controls.autoRotate = !isWalk && autoRotateRef.current;

    if (isWalk) {
      controls.target.copy(walkStateRef.current.currentLookAt);
      controls.addEventListener('start', () => {
        walkStateRef.current.arrived = true;
        walkStateRef.current.userDragged = true;
        if (walkStateRef.current.isPlaying) {
          setIsWalkPlaying(false);
        }
      });
    } else if (savedCameraRef.current?.mode === '3d' && savedCameraRef.current?.unit === selectedUnitId) {
      controls.target.copy(savedCameraRef.current.target);
    }

    sceneCtxRef.current = {
      scene,
      camera,
      renderer,
      controls,
      labelsGroup,
      ceilingGroup,
      dist,
      cx,
      cz,
    };

    controls.update();
    renderer.render(scene, camera);

    let rafId = null;
    let panPhase = 0;
    const upAxis = new THREE.Vector3(0, 1, 0);
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (isWalk) {
        const ws = walkStateRef.current;
        const activeStop = walkStops[ws.stopIdx];
        if (ceilingGroup) {
          ceilingGroup.visible = activeStop?.id !== 'overview';
        }
        if (ws.isPlaying && !ws.arrived) {
          camera.position.lerp(ws.targetCamPos, 0.065);
          ws.currentLookAt.lerp(ws.targetLookAt, 0.085);
          controls.target.copy(ws.currentLookAt);
          if (camera.position.distanceTo(ws.targetCamPos) < 0.45) {
            ws.arrived = true;
            panPhase = 0;
          }
        } else if (autoRotateRef.current && !ws.userDragged && activeStop?.id !== 'overview') {
          // Gentle in-room look-around pan (±24°) without moving camera through walls
          panPhase += 0.015;
          const offset = ws.targetLookAt.clone().sub(camera.position);
          const angle = Math.sin(panPhase) * 0.36;
          const rotated = offset.applyAxisAngle(upAxis, angle);
          controls.target.copy(camera.position).add(rotated);
        } else if (activeStop?.id === 'overview') {
          controls.autoRotate = autoRotateRef.current;
        }
        if (activeStop?.id !== 'overview') {
          controls.autoRotate = false;
        }
      } else {
        controls.autoRotate = autoRotateRef.current;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth || 360;
      const h = container.clientHeight || window.innerHeight || 360;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      savedCameraRef.current = {
        mode,
        unit: selectedUnitId,
        pos: camera.position.clone(),
        target: controls.target.clone(),
      };
      cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      disposeObject3D(root, textures);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      sceneCtxRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUnitId, mode, isFullScreen, portalEl]);

  // Auto-advance Walkthrough stops when playing
  useEffect(() => {
    if (mode !== 'walkthrough' || !isWalkPlaying || walkStops.length === 0) return undefined;
    const timer = setInterval(() => {
      setStopIdx((prev) => (prev + 1) % walkStops.length);
    }, STOP_DURATION_MS);
    return () => clearInterval(timer);
  }, [mode, isWalkPlaying, walkStops.length]);

  const setCameraPreset = (preset) => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    const { camera, controls, dist } = ctx;
    if (preset === 'top') {
      setIsAutoRotate(false);
      camera.position.set(0, dist * 1.12, 0.01);
    } else if (preset === 'balcony') {
      setIsAutoRotate(false);
      camera.position.set(0, dist * 0.42, dist * 0.96);
    } else {
      camera.position.set(dist * 0.72, dist * 0.72, dist * 0.86);
    }
    controls.target.set(0, 0, 0);
    controls.update();
  };

  const adjustZoom = (factor) => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    ctx.camera.position.multiplyScalar(factor);
    ctx.controls.update();
  };

  const handleRecordWebm = () => {
    if (Platform.OS !== 'web' || !sceneCtxRef.current?.renderer) return;
    const canvas = sceneCtxRef.current.renderer.domElement;
    if (!canvas.captureStream || typeof MediaRecorder === 'undefined') {
      Alert.alert(
        'Recording Not Supported',
        'Your browser does not support WebM video capture. You can still play and rotate the live walkthrough.'
      );
      return;
    }

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `svcs-royal-residency-${selectedUnitId}-${mode}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setIsRecording(false);
      };

      const recordMs = mode === 'walkthrough' ? walkStops.length * STOP_DURATION_MS : 6500;
      if (mode === 'walkthrough') {
        setStopIdx(0);
        setIsWalkPlaying(true);
      } else {
        setIsAutoRotate(true);
      }

      setIsRecording(true);
      recorder.start();
      setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, recordMs);
    } catch (err) {
      setIsRecording(false);
      Alert.alert('Recording Error', 'Could not record video in this browser.');
    }
  };

  const jumpToWalkStop = (idx) => {
    setStopIdx(idx);
    walkStateRef.current.arrived = false;
    const ctx = sceneCtxRef.current;
    const stop = walkStops[idx];
    if (ctx && stop) {
      const { cx, cz } = ctx;
      walkStateRef.current.targetCamPos.set(
        stop.cameraPos[0] - cx,
        stop.cameraPos[1],
        stop.cameraPos[2] - cz
      );
      walkStateRef.current.targetLookAt.set(
        stop.lookAt[0] - cx,
        stop.lookAt[1],
        stop.lookAt[2] - cz
      );
      if (!isWalkPlaying) {
        ctx.camera.position.copy(walkStateRef.current.targetCamPos);
        ctx.controls.target.copy(walkStateRef.current.targetLookAt);
        walkStateRef.current.arrived = true;
        ctx.controls.update();
      }
    }
  };

  const handleBookVisit = () => {
    openWhatsApp(
      `Hello Sri Venkateswara Constructions, I just viewed the *${activeLayout.label}* virtual tour for *SVC's Royal Residency* in Addanki and would like to book a site visit.`
    );
  };

  const handleSelectMiniMapRoom = (roomId) => {
    const idx = walkStops.findIndex((s) => s.activeRoomId === roomId);
    if (idx !== -1) {
      if (mode !== 'walkthrough') setMode('walkthrough');
      jumpToWalkStop(idx);
    }
  };

  const handleTogglePlayVideo = () => {
    setIsWalkPlaying((prev) => {
      const next = !prev;
      if (next) {
        walkStateRef.current.arrived = false;
        setStopIdx((idx) => (idx + 1) % walkStops.length);
      }
      return next;
    });
  };

  // Interactive Three.js Viewport (renders inline OR via document.body portal in true Full Screen)
  const renderInteractiveViewport = () => {
    const canvasNode =
      Platform.OS === 'web' ? (
        webglError ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
            <Text style={{ color: '#333', fontWeight: '700' }}>{webglError}</Text>
          </View>
        ) : (
          <div
            ref={mountRef}
            style={{ width: '100%', height: '100%', touchAction: 'none', cursor: 'grab' }}
          />
        )
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
          <Text>3D WebGL walkthrough runs in mobile & desktop browsers.</Text>
        </View>
      );

    const innerOverlay = (
      <>
        {canvasNode}

        {/* Top HUD Bar */}
        <View style={styles.topOverlayPill}>
          <View style={styles.badgeDark}>
            <Text style={styles.badgeDarkText}>
              {mode === 'walkthrough'
                ? `Stop ${stopIdx + 1}/${walkStops.length} • ${currentStop?.shortLabel || ''}`
                : activeLayout.title}
            </Text>
          </View>

          <View style={styles.viewportTopRightRow}>
            {!isFullScreen && (
              <View style={styles.badgeGold}>
                <Text style={styles.badgeGoldText}>
                  {mode === 'walkthrough'
                    ? isWalkPlaying
                      ? <><Icon name="play" gap />VIDEO</>
                      : <><Icon name="pause" gap />PAUSED</>
                    : '360° MODEL'}
                </Text>
              </View>
            )}

            {Platform.OS === 'web' &&
              (isFullScreen ? (
                <TouchableOpacity
                  style={styles.fsCloseBtn}
                  onPress={() => setIsFullScreen(false)}
                  activeOpacity={0.85}
                  accessibilityLabel="Close full screen video"
                >
                  <Text style={styles.fsCloseIcon}>✕</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.fullScreenFloatBtn}
                  onPress={() => setIsFullScreen(true)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.fullScreenFloatText}><Icon name="fullscreen" gap />Full Screen</Text>
                </TouchableOpacity>
              ))}
          </View>
        </View>

        {/* Live Mini-Map & Vastu North Compass Overlay */}
        {mode === 'walkthrough' && (
          <View style={isFullScreen ? styles.miniMapCornerFS : styles.miniMapCornerInline}>
            <MiniFloorMapHUD
              layout={activeLayout}
              activeRoomId={currentStop?.activeRoomId}
              onSelectRoom={handleSelectMiniMapRoom}
              compact={!isFullScreen}
            />
          </View>
        )}

        {/* Bottom HUD inside Full Screen OR Walkthrough Inline */}
        {isFullScreen ? (
          <View style={styles.fsBottomPanel}>
            {mode === 'walkthrough' && currentStop ? (
              <>
                <Text style={styles.videoSceneTitle}>{currentStop.roomName}</Text>
                <Text style={styles.videoSceneRoom}>{currentStop.dim}</Text>
                <Text style={styles.videoSceneMeasure}>{currentStop.spec}</Text>
                <View style={styles.videoProgressBarBg}>
                  <View
                    style={[
                      styles.videoProgressBarFill,
                      { width: `${((stopIdx + 1) / walkStops.length) * 100}%` },
                    ]}
                  />
                </View>
              </>
            ) : (
              <Text style={styles.videoSceneTitle}>
                {activeLayout.label} — Drag anywhere to rotate 360°
              </Text>
            )}

            {mode === 'walkthrough' && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {walkStops.map((st, idx) => (
                    <TouchableOpacity
                      key={st.id}
                      style={[
                        styles.fsCtrlBtn,
                        stopIdx === idx && styles.fsCtrlBtnActive,
                      ]}
                      onPress={() => jumpToWalkStop(idx)}
                    >
                      <Text
                        style={[
                          styles.fsCtrlText,
                          stopIdx === idx && styles.fsCtrlTextDark,
                        ]}
                      >
                        {idx + 1}. {st.shortLabel}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            )}

            <View style={styles.fsControlsRow}>
              {mode === 'walkthrough' && (
                <TouchableOpacity
                  style={[styles.fsCtrlBtn, isWalkPlaying && styles.fsCtrlBtnActive]}
                  onPress={handleTogglePlayVideo}
                >
                  <Text style={[styles.fsCtrlText, isWalkPlaying && styles.fsCtrlTextDark]}>
                    <Icon name={isWalkPlaying ? 'pause' : 'play'} gap />{isWalkPlaying ? 'Pause Tour' : 'Play Tour'}
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.fsCtrlBtn, isAutoRotate && styles.fsCtrlBtnActive]}
                onPress={() => setIsAutoRotate((v) => !v)}
              >
                <Text style={[styles.fsCtrlText, isAutoRotate && styles.fsCtrlTextDark]}>
                  <Icon name="rotate" gap />{isAutoRotate ? 'Auto Rotate: On' : 'Auto Rotate: Off'}
                </Text>
              </TouchableOpacity>

              {mode === 'walkthrough' && (
                <>
                  <TouchableOpacity
                    style={styles.fsCtrlBtn}
                    onPress={() =>
                      jumpToWalkStop((stopIdx - 1 + walkStops.length) % walkStops.length)
                    }
                  >
                    <Text style={styles.fsCtrlText}>← Prev</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.fsCtrlBtn}
                    onPress={() => jumpToWalkStop((stopIdx + 1) % walkStops.length)}
                  >
                    <Text style={styles.fsCtrlText}>Next →</Text>
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity style={styles.fsCtrlBtn} onPress={() => adjustZoom(0.84)}>
                <Text style={styles.fsCtrlText}>Zoom +</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.fsCtrlBtn} onPress={() => adjustZoom(1.18)}>
                <Text style={styles.fsCtrlText}>Zoom -</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.fsCtrlBtn}
                onPress={() => setMode(mode === 'walkthrough' ? '3d' : 'walkthrough')}
              >
                <Text style={styles.fsCtrlText}>
                  {mode === 'walkthrough' ? '360° Cutaway' : 'Walkthrough'}
                </Text>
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
          </View>
        ) : (
          mode === 'walkthrough' &&
          currentStop && (
            <View style={styles.videoOverlayBottom}>
              <Text style={styles.videoSceneTitle}>{currentStop.roomName}</Text>
              <Text style={styles.videoSceneRoom}>{currentStop.dim}</Text>
              <Text style={styles.videoSceneMeasure}>{currentStop.spec}</Text>
              <View style={styles.videoProgressBarBg}>
                <View
                  style={[
                    styles.videoProgressBarFill,
                    { width: `${((stopIdx + 1) / walkStops.length) * 100}%` },
                  ]}
                />
              </View>
            </View>
          )
        )}
      </>
    );

    if (Platform.OS === 'web' && isFullScreen && portalEl) {
      return (
        <>
          <View style={styles.viewportBox} />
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
                backgroundColor: '#111815',
                overflow: 'hidden',
              }}
            >
              {innerOverlay}
            </div>,
            portalEl
          )}
        </>
      );
    }

    return <View style={styles.viewportBox}>{innerOverlay}</View>;
  };

  return (
    <View style={styles.wrapper}>
      {/* Unit Switcher */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.unitTabsRow}>
          {UNIT_KEYS.map((key) => {
            const u = TOUR_3D_LAYOUTS[key];
            const active = selectedUnitId === key;
            return (
              <TouchableOpacity
                key={key}
                style={[styles.unitChip, active && styles.unitChipActive]}
                onPress={() => {
                  savedCameraRef.current = null;
                  setSelectedUnitId(key);
                  setStopIdx(0);
                }}
              >
                <Text style={[styles.unitChipText, active && styles.unitChipTextActive]}>
                  {u.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Mode Toggle */}
      <View style={styles.modeSwitchRow}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'walkthrough' && styles.modeBtnActive]}
          onPress={() => {
            savedCameraRef.current = null;
            setMode('walkthrough');
            setStopIdx(0);
            setIsWalkPlaying(true);
          }}
        >
          <Text style={[styles.modeBtnText, mode === 'walkthrough' && styles.modeBtnTextActive]}>
            <Icon name="videocam" gap />Walkthrough Video
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === '3d' && styles.modeBtnActive]}
          onPress={() => {
            savedCameraRef.current = null;
            setMode('3d');
          }}
        >
          <Text style={[styles.modeBtnText, mode === '3d' && styles.modeBtnTextActive]}>
            <Icon name="rotate" gap />360° Model
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'renders' && styles.modeBtnActive]}
          onPress={() => setMode('renders')}
        >
          <Text style={[styles.modeBtnText, mode === 'renders' && styles.modeBtnTextActive]}>
            <Icon name="gallery" gap />HD & Video
          </Text>
        </TouchableOpacity>
      </View>

      {/* MODE 1 & 2: Three.js Canvas */}
      {mode !== 'renders' ? (
        <View>
          {renderInteractiveViewport()}

          {mode === 'walkthrough' ? (
            <>
              <Text style={styles.hintStrip}>
                Drag anywhere to rotate 360° • Tap <Icon name="fullscreen" gap />Full Screen for true full-screen view
              </Text>

              <View style={styles.controlsRow}>
                <TouchableOpacity
                  style={[styles.ctrlBtn, styles.ctrlBtnPrimary]}
                  onPress={handleTogglePlayVideo}
                >
                  <Text style={[styles.ctrlBtnText, styles.ctrlBtnTextLight]}>
                    <Icon name={isWalkPlaying ? 'pause' : 'play'} gap />{isWalkPlaying ? 'Pause Video' : 'Play Video'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.ctrlBtn, isAutoRotate && styles.ctrlBtnPrimary]}
                  onPress={() => setIsAutoRotate((v) => !v)}
                >
                  <Text style={[styles.ctrlBtnText, isAutoRotate && styles.ctrlBtnTextLight]}>
                    <Icon name="rotate" gap />{isAutoRotate ? 'Auto Rotate: On' : 'Auto Rotate: Off'}
                  </Text>
                </TouchableOpacity>
                {Platform.OS === 'web' && (
                  <TouchableOpacity
                    style={styles.ctrlBtn}
                    onPress={() => setIsFullScreen(true)}
                  >
                    <Text style={styles.ctrlBtnText}><Icon name="fullscreen" gap />Full Screen</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.ctrlBtn}
                  onPress={() =>
                    jumpToWalkStop((stopIdx - 1 + walkStops.length) % walkStops.length)
                  }
                >
                  <Text style={styles.ctrlBtnText}>← Prev</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.ctrlBtn}
                  onPress={() => jumpToWalkStop((stopIdx + 1) % walkStops.length)}
                >
                  <Text style={styles.ctrlBtnText}>Next →</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.ctrlBtn, isRecording && styles.ctrlBtnRecording]}
                  onPress={handleRecordWebm}
                  disabled={isRecording}
                >
                  <Text style={[styles.ctrlBtnText, isRecording && styles.ctrlBtnTextLight]}>
                    {isRecording ? '● Recording Tour...' : <><Icon name="download" gap />Save Full Video</>}
                  </Text>
                </TouchableOpacity>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.scenePillsRow}>
                  {walkStops.map((st, idx) => (
                    <TouchableOpacity
                      key={st.id}
                      style={[styles.scenePill, stopIdx === idx && styles.scenePillActive]}
                      onPress={() => jumpToWalkStop(idx)}
                    >
                      <Text
                        style={[
                          styles.scenePillText,
                          stopIdx === idx && styles.scenePillTextActive,
                        ]}
                      >
                        {idx + 1}. {st.shortLabel}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </>
          ) : (
            <>
              <Text style={styles.hintStrip}>
                Drag with finger/mouse to rotate 360° • Tap <Icon name="fullscreen" gap />Full Screen for true full view
              </Text>

              <View style={styles.controlsRow}>
                <TouchableOpacity
                  style={[styles.ctrlBtn, isAutoRotate && styles.ctrlBtnPrimary]}
                  onPress={() => setIsAutoRotate((v) => !v)}
                >
                  <Text style={[styles.ctrlBtnText, isAutoRotate && styles.ctrlBtnTextLight]}>
                    <Icon name={isAutoRotate ? 'pause' : 'play'} gap />{isAutoRotate ? 'Pause Auto Rotate' : 'Auto Rotate'}
                  </Text>
                </TouchableOpacity>
                {Platform.OS === 'web' && (
                  <TouchableOpacity
                    style={styles.ctrlBtn}
                    onPress={() => setIsFullScreen(true)}
                  >
                    <Text style={styles.ctrlBtnText}><Icon name="fullscreen" gap />Full Screen</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.ctrlBtn} onPress={() => setCameraPreset('iso')}>
                  <Text style={styles.ctrlBtnText}>3D View</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.ctrlBtn} onPress={() => setCameraPreset('top')}>
                  <Text style={styles.ctrlBtnText}>Top Plan</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.ctrlBtn} onPress={() => setCameraPreset('balcony')}>
                  <Text style={styles.ctrlBtnText}>Balcony</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.ctrlBtn} onPress={() => adjustZoom(0.84)}>
                  <Text style={styles.ctrlBtnText}>Zoom +</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.ctrlBtn} onPress={() => adjustZoom(1.18)}>
                  <Text style={styles.ctrlBtnText}>Zoom -</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.ctrlBtn} onPress={() => setShowLabels((v) => !v)}>
                  <Text style={styles.ctrlBtnText}>{showLabels ? 'Labels: On' : 'Labels: Off'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.ctrlBtn, isRecording && styles.ctrlBtnRecording]}
                  onPress={handleRecordWebm}
                  disabled={isRecording}
                >
                  <Text style={[styles.ctrlBtnText, isRecording && styles.ctrlBtnTextLight]}>
                    {isRecording ? '● Recording 6s...' : <><Icon name="download" gap />Save 360° Video</>}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      ) : (
        /* MODE 3: HD Cinema, Real Video (.mp4 / YouTube) & 360° Panorama Panel */
        <RealMediaPanel
          unitId={selectedUnitId}
          unitLabel={activeLayout.shortLabel}
          scenes={scenes}
          mediaSlot={mediaSlot}
          portalEl={portalEl}
        />
      )}

      {/* Room-by-Room Exact Measurements Reference */}
      <View style={styles.roomLegendCard}>
        <Text style={styles.roomLegendTitle}>
          {activeLayout.label} — Exact Brochure Room Measurements ({activeLayout.roadNote})
        </Text>
        <View style={styles.roomLegendGrid}>
          {activeLayout.rooms.map((r) => (
            <View key={r.id} style={styles.roomLegendItem}>
              <Text style={styles.roomLegendName}>{r.name}</Text>
              <Text style={styles.roomLegendDim}>{r.dim}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default Tour360Viewer;
