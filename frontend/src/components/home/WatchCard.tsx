import React from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { box, icons } from './design';
import { homeColors } from '@/theme/tokens';

/**
 * การ์ดสถานะนาฬิกา: "YOUR WATCH IS DISCONNECTED" + ปุ่ม connect มุมขวาบน (ตามดีไซน์)
 * สถานะกำลังค้นหา / เชื่อมต่อแล้ว / ผิดพลาด ไม่มีในดีไซน์ — ใช้การ์ดเดิมเปลี่ยนข้อความ
 */
export function WatchCard({
  connected,
  busy,
  state,
  error,
  onConnect,
  onDisconnect,
}: {
  connected: boolean;
  busy: boolean;
  state: string;
  error: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  const message = busy
    ? state === 'scanning'
      ? 'SEARCHING FOR YOUR WATCH...'
      : 'CONNECTING TO YOUR WATCH...'
    : connected
      ? 'YOUR WATCH IS CONNECTED'
      : 'YOUR WATCH IS DISCONNECTED';

  return (
    <>
      <View style={[box(46, 540, 334, 144), styles.card]} />
      <Image
        source={icons.bluetooth}
        style={[box(194, 578, 34, 46), connected && { tintColor: homeColors.ok }]}
      />
      <Text style={[box(46, 627, 330, 18), styles.message]} numberOfLines={1}>
        {message}
      </Text>
      {error ? (
        <Text style={[box(56, 650, 314, 30), styles.error]} numberOfLines={2}>
          {error}
        </Text>
      ) : null}
      <Pressable
        onPress={connected ? onDisconnect : onConnect}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={connected ? 'Disconnect' : 'Connect'}
        hitSlop={14}
        style={[box(297, 548, 71, 13), styles.btn]}
      >
        {busy ? (
          <ActivityIndicator size="small" color="#fff" style={{ transform: [{ scale: 0.5 }] }} />
        ) : (
          <Text style={styles.btnText}>{connected ? 'disconnect' : 'connect'}</Text>
        )}
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 6, borderWidth: 1, borderColor: 'rgba(10,15,12,0.75)', backgroundColor: 'rgba(205,212,209,0.4)', boxShadow: '0px 4px 8px rgba(0,0,0,0.3)' },
  message: { textAlign: 'center', fontSize: 14, lineHeight: 18, fontWeight: '900', color: '#4B514F' },
  error: { textAlign: 'center', fontSize: 11, color: '#7A0D0D' },
  btn: { borderRadius: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: '#24561C', borderWidth: 1, borderColor: '#0C1F09' },
  btnText: { fontSize: 10, lineHeight: 11, fontWeight: '600', color: '#fff' },
});
