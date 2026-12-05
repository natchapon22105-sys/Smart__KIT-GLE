import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { homeColors } from '@/theme/tokens';

/**
 * การ์ดสถานะนาฬิกา: "YOUR WATCH IS DISCONNECTED" + ปุ่ม connect มุมขวาบน (ตามดีไซน์)
 * สถานะอื่น (กำลังค้นหา / เชื่อมต่อแล้ว / ผิดพลาด) ไม่มีใน Figma — ผมเพิ่มข้อความ/ปุ่มพื้นฐานเพื่อให้ใช้งานได้จริง
 * TODO(figma): ขอดีไซน์สถานะ connected / scanning จากเจ้าของ
 */
export function WatchCard({
  connected,
  busy,
  state,
  error,
  isMock,
  onConnect,
  onDisconnect,
}: {
  connected: boolean;
  busy: boolean;
  state: string;
  error: string | null;
  isMock: boolean;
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
    <View style={styles.card}>
      <Pressable
        onPress={connected ? onDisconnect : onConnect}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={connected ? 'Disconnect' : 'Connect'}
        hitSlop={12}
        style={[styles.btn, busy && { opacity: 0.7 }]}
      >
        {busy ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.btnText}>{connected ? 'disconnect' : 'connect'}</Text>
        )}
      </Pressable>

      <Ionicons name="bluetooth" size={50} color={connected ? homeColors.ok : '#5F6663'} />
      <Text style={styles.message}>{message}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {isMock ? <Text style={styles.mock}>โหมดนาฬิกาจำลอง (ไม่ใช่ Bluetooth จริง)</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minHeight: 144,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 30,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.55)',
    backgroundColor: 'rgba(255,255,255,0.32)',
  },
  btn: {
    position: 'absolute',
    top: 7,
    right: 10,
    minWidth: 72,
    height: 18,
    paddingHorizontal: 10,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#24561C',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.5)',
  },
  btnText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  message: { marginTop: 8, textAlign: 'center', fontSize: 14, fontWeight: '900', color: '#4E5552' },
  error: { marginTop: 8, textAlign: 'center', fontSize: 12, color: '#8E1212' },
  mock: { marginTop: 6, fontSize: 10, color: '#3C423F' },
});
