import React from 'react';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { homeColors } from '@/theme/tokens';

type Props = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

/** ลำดับและไอคอนของแถบเมนูล่าง 5 ปุ่มตาม Figma (ซ้าย → ขวา: Family Link · MediRemind · หน้าหลัก · Health · Setting) — name = ชื่อไฟล์ใน app/(tabs)/ */
const ITEMS: { name: string; icon: number; label: string }[] = [
  { name: 'family', icon: require('../../assets/images/home/ic_nav_person.png'), label: 'Family Link' }, // ไอคอนรูปคน = ทางเข้า Family Link
  { name: 'medi-remind', icon: require('../../assets/images/home/ic_nav_clock.png'), label: 'MediRemind' },
  { name: 'home', icon: require('../../assets/images/home/ic_nav_home.png'), label: 'หน้าหลัก' },
  { name: 'health', icon: require('../../assets/images/home/ic_nav_health.png'), label: 'Health status' },
  { name: 'device', icon: require('../../assets/images/home/ic_nav_settings.png'), label: 'ตั้งค่า' },
];

/**
 * แถบเมนูล่างแบบแคปซูลโปร่งแสงลอยอยู่ล่างจอ (ตาม Figma)
 * ไอคอนเป็นภาพเวกเตอร์ (PNG 400×400 โปร่งใส) วาดตามดีไซน์
 */
export function BottomNav({ state, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // ตามดีไซน์ (กว้าง 424): แถบกว้าง 368 เว้นขอบข้างละ 28
  const horizontalPadding = (Math.min(width, 440) * 28) / 424;
  const iconSize = Math.min(34, Math.max(24, (Math.min(width, 440) - horizontalPadding * 2) / 10.8));
  const current = state.routes[state.index]?.name;
  // หน้าค้นหาคน (family-search) เป็นหน้าย่อยของ Family Link → ขีดเส้นใต้ไอคอนรูปคนเหมือนกัน
  const activeName = current === 'family-search' ? 'family' : current;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outer,
        { paddingBottom: Math.max(insets.bottom, 12), paddingHorizontal: horizontalPadding },
      ]}
    >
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
              <Image source={item.icon} style={{ width: iconSize, height: iconSize }} resizeMode="contain" />
              <View style={[styles.underline, { width: iconSize * 0.8, opacity: active ? 1 : 0 }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {
    width: '100%',
    maxWidth: 382,
    height: 44,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(145,151,152,0.65)',
    borderWidth: 1,
    borderColor: 'rgba(230,240,235,0.55)',
  },
  item: { alignItems: 'center', justifyContent: 'center', flex: 1, height: 44 },
  underline: { marginTop: -1, height: 2, borderRadius: 1, backgroundColor: homeColors.navIcon },
});
