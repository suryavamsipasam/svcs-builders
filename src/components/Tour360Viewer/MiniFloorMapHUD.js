import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Icon } from '../Icon/Icon';

/**
 * Compact proportional floor-plan mini-map with Vastu North compass.
 * Highlights the active room and lets viewers tap any room to jump there.
 */
export const MiniFloorMapHUD = ({
  layout,
  activeRoomId,
  onSelectRoom,
  compact = false,
}) => {
  const bounds = useMemo(() => {
    const rooms = layout?.rooms || [];
    if (rooms.length === 0) return { minX: 0, minZ: 0, w: 30, d: 30 };
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    rooms.forEach((r) => {
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.w);
      minZ = Math.min(minZ, r.z);
      maxZ = Math.max(maxZ, r.z + r.d);
    });
    return {
      minX,
      minZ,
      w: Math.max(1, maxX - minX),
      d: Math.max(1, maxZ - minZ),
    };
  }, [layout]);

  const boxW = compact ? 98 : 118;
  const boxH = compact ? 74 : 88;
  const pad = 6;
  const scale = Math.min((boxW - pad * 2) / bounds.w, (boxH - pad * 2) / bounds.d);
  const offsetX = (boxW - bounds.w * scale) / 2;
  const offsetY = (boxH - bounds.d * scale) / 2;

  return (
    <View
      style={{
        backgroundColor: 'rgba(10, 22, 18, 0.84)',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(27, 135, 85, 0.7)',
        padding: 5,
        alignItems: 'center',
      }}
    >
      {/* Vastu North Compass Indicator matching brochure compass (N pointing right) */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: boxW,
          marginBottom: 3,
          paddingHorizontal: 2,
        }}
      >
        <Text style={{ color: '#BFF0D6', fontSize: 8.5, fontWeight: '800' }}>
          RADAR
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(27, 135, 85, 0.2)',
            paddingHorizontal: 4,
            paddingVertical: 1,
            borderRadius: 4,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 8.5, fontWeight: '900' }}>
            <Icon name="compass" gap />N →
          </Text>
        </View>
      </View>

      {/* Proportional Room Boxes */}
      <View
        style={{
          width: boxW,
          height: boxH,
          position: 'relative',
          backgroundColor: 'rgba(255,255,255,0.06)',
          borderRadius: 4,
        }}
      >
        {(layout?.rooms || []).map((r) => {
          const isActive = r.id === activeRoomId;
          const left = offsetX + (r.x - bounds.minX) * scale;
          const top = offsetY + (r.z - bounds.minZ) * scale;
          const rw = Math.max(4, r.w * scale);
          const rh = Math.max(4, r.d * scale);

          return (
            <TouchableOpacity
              key={r.id}
              onPress={() => onSelectRoom && onSelectRoom(r.id)}
              activeOpacity={0.75}
              style={{
                position: 'absolute',
                left,
                top,
                width: rw,
                height: rh,
                backgroundColor: isActive
                  ? 'rgba(191, 240, 214, 0.92)'
                  : 'rgba(255, 255, 255, 0.18)',
                borderWidth: 1,
                borderColor: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.35)',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {isActive ? (
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: '#0A3D27',
                  }}
                />
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default MiniFloorMapHUD;
