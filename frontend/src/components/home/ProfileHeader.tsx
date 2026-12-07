import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { homeColors } from '@/theme/tokens';

const icons = {
  avatar: require('../../../assets/images/home/ic_avatar.png'),
  addFamily: require('../../../assets/images/home/ic_addfamily.png'),
};

/** ความสูงส่วนหัวในหน่วยพิกเซลของภาพดีไซน์ (กว้าง 424) */
export const PROFILE_HEADER_HEIGHT = 151;

/**
 * ส่วนหัวหน้าหลักตามดีไซน์ (กว้าง 424): รูปโปรไฟล์ + UserName / @UserName + ปุ่มเพิ่มคนในครอบครัว
 * + ป้าย Status + Version — scale = ความกว้างจริง / 424
 * TODO(profile): รูปโปรไฟล์จริงยังไม่มีระบบอัปโหลด ถ้าไม่มีจะแสดงรูปคนเทา
 */
export function ProfileHeader({
  username,
  active,
  version,
  onAddFamily,
  avatarUri,
  scale: k = 1,
  bleed = 0,
}: {
  username: string;
  active: boolean;
  version: string;
  onAddFamily: () => void;
  /** รูปโปรไฟล์ (data URI) — ไม่มีก็แสดงรูปคนเทา */
  avatarUri?: string | null;
  scale?: number;
  /** ระยะที่แถบตกแต่งยื่นออกไปชนขอบจอซ้าย/ขวา (px) เมื่อจอกว้างกว่าคอลัมน์ */
  bleed?: number;
}) {
  // พิกัดวัดจากภาพดีไซน์ โดยจุดบนสุดของส่วนหัวอยู่ที่ y = 60
  const at = (x: number, y: number, w: number, h: number) => ({
    position: 'absolute' as const,
    left: x * k,
    top: (y - 60) * k,
    width: w * k,
    height: h * k,
  });
  return (
    <View style={{ width: 424 * k, height: PROFILE_HEADER_HEIGHT * k }}>
      <View pointerEvents="none" style={[at(0, 65, 100, 99), styles.band, { left: -bleed, width: 100 * k + bleed }]} />
      <View pointerEvents="none" style={[at(283, 68, 141, 9), styles.bar, { width: 141 * k + bleed, borderTopLeftRadius: 5 * k, borderBottomLeftRadius: 5 * k }]} />
      <View pointerEvents="none" style={[at(367, 132, 57, 8), styles.bar, { width: 57 * k + bleed, borderTopLeftRadius: 4 * k, borderBottomLeftRadius: 4 * k }]} />
      <View pointerEvents="none" style={[at(267, 197, 157, 5), styles.bar, { width: 157 * k + bleed, borderTopLeftRadius: 3 * k, borderBottomLeftRadius: 3 * k }]} />

      <View style={[at(33, 66, 98, 98), styles.avatarRing, { borderRadius: 49 * k, overflow: 'hidden' }]}>
        <View style={{ width: 98 * k, height: 98 * k, borderRadius: 49 * k, overflow: 'hidden' }}>
          <Image
            source={avatarUri ? { uri: avatarUri } : icons.avatar}
            style={{ width: 98 * k, height: 98 * k }}
            resizeMode="cover"
          />
        </View>
      </View>

      <Text allowFontScaling={false} style={[at(142, 80, 190, 40), styles.username, { fontSize: 31 * k, lineHeight: 40 * k }]} numberOfLines={1} adjustsFontSizeToFit>
        {username}
      </Text>
      <View pointerEvents="none" style={[at(141, 113, 171, 5), styles.underline]} />
      <Text allowFontScaling={false} style={[at(153, 120, 180, 16), styles.handle, { fontSize: 12 * k, lineHeight: 16 * k }]} numberOfLines={1}>
        @{username}
      </Text>

      <Pressable
        onPress={onAddFamily}
        accessibilityRole="button"
        accessibilityLabel="เพิ่มสมาชิกครอบครัว"
        hitSlop={8}
        style={[at(343, 83, 81, 46), styles.addBtn, { width: 81 * k + bleed, borderTopLeftRadius: 23 * k, borderBottomLeftRadius: 23 * k }]}
      >
        <Image source={icons.addFamily} style={{ width: 38 * k, height: 38 * k, marginLeft: 14 * k }} resizeMode="contain" />
      </Pressable>

      <View style={[at(18, 187, 168, 24), styles.statusPill, { borderRadius: 12 * k }]}>
        <Text allowFontScaling={false} style={[styles.statusText, { fontSize: 13 * k }]} numberOfLines={1}>
          Status: {active ? 'active' : 'inactive'}
        </Text>
        <View
          style={{
            position: 'absolute',
            right: 9 * k,
            width: 15 * k,
            height: 15 * k,
            borderRadius: 8 * k,
            backgroundColor: active ? '#00FF00' : homeColors.danger,
            borderWidth: Math.max(1, k),
            borderColor: '#111',
          }}
        />
      </View>
      <Text allowFontScaling={false} style={[at(240, 181, 161, 16), styles.version, { fontSize: 12 * k, lineHeight: 16 * k }]} numberOfLines={1}>
        Version: {version}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: 'rgba(20,45,30,0.28)', borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(160,200,180,0.3)' },
  bar: { backgroundColor: 'rgba(30,60,42,0.55)', borderTopWidth: 1, borderColor: 'rgba(150,195,175,0.35)' },
  avatarRing: {
    backgroundColor: 'rgba(180, 215, 190, 0.35)',
    borderWidth: 2,
    borderColor: '#03280c',
    shadowColor: '#03280c',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 10px rgba(0,0,0,0.4)',
  },
  username: { fontWeight: '800', color: '#B4BCB6' },
  underline: { borderRadius: 3, backgroundColor: 'rgba(30,70,52,0.55)', borderTopWidth: 1, borderColor: 'rgba(150,195,175,0.4)' },
  handle: { color: '#8F9B93' },
  addBtn: { backgroundColor: 'rgba(20,45,32,0.3)', borderWidth: 1, borderRightWidth: 0, borderColor: 'rgba(160,200,180,0.45)', justifyContent: 'center' },
  statusPill: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#111', justifyContent: 'center', paddingLeft: 10, boxShadow: '0px 3px 5px rgba(0,0,0,0.35)' },
  statusText: { fontWeight: '800', color: '#111' },
  version: { textAlign: 'right', color: '#8F9B93' },
});
