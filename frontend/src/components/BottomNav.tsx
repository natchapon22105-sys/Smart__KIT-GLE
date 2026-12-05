import React from 'react';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FRAME, frameScale, icons } from '@/components/home/design';
import { homeColors } from '@/theme/tokens';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type Props = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

/** ลำดับและไอคอนของแถบเมนูล่าง 5 ปุ่มตาม Figma (ซ้าย → ขวา: Family Link · MediRemind · หน้าหลัก · Health · Setting) — name = ชื่อไฟล์ใน app/(tabs)/ */
const ITEMS: { name: string; icon: IconName; label: string }[] = [
  { name: 'family', icon: 'person', label: 'Family Link' }, // ไอคอนรูปคน = ทางเข้า Family Link
  { name: 'medi-remind', icon: 'time-outline', label: 'MediRemind' },
  { name: 'home', icon: 'home', label: 'หน้าหลัก' },
  { name: 'health', icon: 'stats-chart', label: 'Health status' },
  { name: 'device', icon: 'settings-outline', label: 'ตั้งค่า' },
];

const HOME_ICONS = [
  { name: 'family', source: icons.navperson, x: 58, w: 34 },
  { name: 'medi-remind', source: icons.navclock, x: 123, w: 34 },
  { name: 'home', source: icons.navhome, x: 190, w: 36 },
  { name: 'health', source: icons.navhealth, x: 259, w: 36 },
  { name: 'device', source: icons.navsettings, x: 329, w: 34 },
];

/**
 * แถบเมนูล่างแบบแคปซูลโปร่งแสงลอยอยู่ล่างจอ (ตาม Figma)
 * TODO(figma): ไอคอนเป็น Ionicons ชั่วคราว — แทนด้วยไอคอนจริงจาก Figma ได้
 */
export function BottomNav({ state, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  // หน้าค้นหาคน (family-search) เป็นหน้าย่อยของ Family Link → ขีดเส้นใต้ไอคอนรูปคนเหมือนกัน
  const activeName = current === 'family-search' ? 'family' : current;

  const { width, height } = useWindowDimensions();

  // หน้าหลักใช้แถบเมนูตามภาพดีไซน์ใหม่ — หน้าอื่นใช้แบบเดิม
  if (current === 'home') {
    const s = frameScale(width, height);
    // ภาพดีไซน์: แถบอยู่ที่ x=25 y=857 ขนาด 368×43 (กรอบเริ่มที่ 6,2)
    return (
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: (width - FRAME.width * s) / 2 + (25 - FRAME.x) * s,
          top: (857 - FRAME.y) * s - (43 * (1 - s)) / 2,
          width: 368,
          height: 43,
          transformOrigin: 'left center',
          transform: [{ scale: s }],
        }}
      >
        <View style={styles.homeBar}>
          {HOME_ICONS.map((icon) => {
            const item = ITEMS.find((i) => i.name === icon.name)!;
            const route = state.routes.find((r) => r.name === icon.name);
            if (!route) return null;
            return (
              <Pressable
                key={icon.name}
                onPress={() => navigateToTab(route.key)}
                accessibilityRole="tab"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: icon.name === 'home' }}
                style={{ position: 'absolute', left: icon.x - 25 - 1, top: 4, width: icon.w, height: 32 }}
                hitSlop={10}
              >
                <Image source={icon.source} style={{ width: icon.w, height: 32 }} />
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View pointerEvents="box-none" style={[styles.outer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar}>
        {ITEMS.map((item) => {
          const route = state.routes.find((r) => r.name === item.name);
          if (!route) return null;
          const active = activeName === item.name;
          return (
            <Pressable
              key={item.name}
              onPress={() => navigateToTab(route.key)}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: active }}
              style={styles.item}
              hitSlop={6}
            >
              <Ionicons name={item.icon} size={30} color={homeColors.navIcon} />
              <View style={[styles.underline, { opacity: active ? 1 : 0 }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  homeBar: { width: 368, height: 43, borderRadius: 22, backgroundColor: 'rgba(145,151,152,0.65)', borderWidth: 1, borderColor: 'rgba(230,240,235,0.55)' },
  outer: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 22 },
  bar: {
    width: '100%',
    maxWidth: 440,
    height: 48,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: homeColors.navBg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  item: { alignItems: 'center', justifyContent: 'center', width: 52, height: 44 },
  underline: { marginTop: 1, width: 24, height: 2, borderRadius: 1, backgroundColor: homeColors.navIcon },
});
