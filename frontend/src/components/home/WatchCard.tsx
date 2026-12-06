import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassPanel } from './GlassPanel';
import { homeColors } from '@/theme/tokens';

/** ขนาดในหน่วยพิกเซลของภาพดีไซน์ (กว้าง 424): การ์ด 340×238 + ปุ่มใต้การ์ด 147×34 */
export const WATCH_CARD = { cardW: 340, cardH: 238, btnW: 147, btnH: 34, btnGap: 29 };

/**
 * การ์ดสถานะนาฬิกา + ปุ่ม CONNECT / DISCONNECT ตามดีไซน์
 * TODO(watch): ยังไม่ใส่รูปนาฬิกาตามที่ขอ — ตอนนี้แสดงไอคอนบลูทูธและข้อความสถานะแทน
 * TODO(firmware): บรรทัด "Version: XXX -XXXX-XXX" เป็นข้อความตัวอย่างจากดีไซน์ รอรูปแบบเลขเวอร์ชันเฟิร์มแวร์
 */
export function WatchCard({
  connected,
  busy,
  state,
  error,
  isMock,
  version,
  onConnect,
  onDisconnect,
  scale: k = 1,
}: {
  connected: boolean;
  busy: boolean;
  state: string;
  error: string | null;
  isMock: boolean;
  version: string;
  onConnect: () => void;
  onDisconnect: () => void;
  scale?: number;
}) {
  const message = busy
    ? state === 'scanning'
      ? 'Searching for your watch...'
      : 'Connecting to your watch...'
    : connected
      ? 'Your watch is connected.'
      : 'Your watch is disconnected.';
  const { cardW, cardH, btnW, btnH, btnGap } = WATCH_CARD;

  return (
    <View style={{ width: cardW * k, alignItems: 'center' }}>
      <GlassPanel
        radius={34 * k}
        tint="rgba(205,222,212,0.2)"
        border="rgba(225,240,232,0.38)"
        style={[styles.card, { width: cardW * k, height: cardH * k }]}
      >
        <Ionicons name="bluetooth" size={56 * k} color={connected ? homeColors.ok : 'rgba(255,255,255,0.5)'} />
        <Text allowFontScaling={false} style={[styles.message, { fontSize: 14 * k, marginTop: 8 * k }]}>{message}</Text>
        {error ? <Text allowFontScaling={false} style={[styles.error, { fontSize: 12 * k }]}>{error}</Text> : null}
        {isMock ? <Text allowFontScaling={false} style={[styles.mock, { fontSize: 10 * k }]}>โหมดนาฬิกาจำลอง (ไม่ใช่ Bluetooth จริง)</Text> : null}
        <Text allowFontScaling={false} style={[styles.version, { fontSize: 11 * k, lineHeight: 15 * k, bottom: 22 * k }]}>
          Version: XXX -XXXX-XXX{'\n'}
          {version}
        </Text>
      </GlassPanel>

      <Pressable
        onPress={connected ? onDisconnect : onConnect}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={connected ? 'Disconnect' : 'Connect'}
        style={[
          styles.btn,
          {
            width: btnW * k,
            height: btnH * k,
            borderRadius: (btnH * k) / 2,
            marginTop: btnGap * k,
            backgroundColor: connected ? '#701B1B' : '#1F5C2B',
          },
          busy && { opacity: 0.7 },
        ]}
      >
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text allowFontScaling={false} style={[styles.btnText, { fontSize: 12 * k }]}>{connected ? 'DISCONNECT' : 'CONNECT'}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  message: { color: 'rgba(255,255,255,0.62)', textAlign: 'center' },
  error: { marginTop: 10, textAlign: 'center', color: '#FFB4A8' },
  mock: { marginTop: 8, color: 'rgba(255,255,255,0.62)' },
  version: { position: 'absolute', textAlign: 'center', fontWeight: '800', color: 'rgba(235,240,237,0.62)' },
  btn: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#111' },
  btnText: { fontWeight: '900', color: '#fff' },
});
