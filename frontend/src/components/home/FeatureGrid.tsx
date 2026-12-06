import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassPanel } from './GlassPanel';
import type { MedicationDoseStatus, UpcomingMedicationDose } from '@/services/medications';
import { homeColors } from '@/theme/tokens';

/**
 * พิกัดทั้งหมดวัดจากภาพดีไซน์ของแผง 4 ช่อง (หน่วยพิกเซลของภาพ):
 * แผงกว้าง 812 × สูง 640, ช่องละ 352 × 220 — ย่อ/ขยายด้วย scale เดียวกันทั้งแผง
 * ทุกขนาดจอคงรูปแบบ 2 คอลัมน์ × 2 แถว
 */
const DESIGN_WIDTH = 812;
const DESIGN_HEIGHT = 640;
const TILE_W = 352;
const TILE_H = 220;

const tileIcons = {
  // ไอคอนวาดเป็นเวกเตอร์แล้วเรนเดอร์เป็น PNG 400×400 พื้นหลังโปร่งใส
  medication: require('../../../assets/images/home/ic_medi.png'),
  health: require('../../../assets/images/home/ic_health.png'),
  chat: require('../../../assets/images/home/ic_chat.png'),
  family: require('../../../assets/images/home/ic_family.png'),
};

const C = {
  title: '#E2E3E3',
  divider: '#3F4642',
  tileBorder: '#2F4434',
  steps: '#FC733D',
  spo2: '#0186FB',
  pill: '#D9D9D9',
  skeleton: '#B2BDBA',
};

type Box = [left: number, top: number, width: number, height: number];

function Tile({
  title,
  icon,
  iconBox,
  titleLeft,
  titleCenterY,
  x,
  y,
  scale,
  verticalScale,
  borderInset,
  onPress,
  badge,
  children,
}: {
  title: string;
  icon: number;
  iconBox: Box;
  titleLeft: number;
  titleCenterY: number;
  /** ตำแหน่งช่องในแผง (จอกว้าง) หน่วยพิกเซลของภาพดีไซน์ */
  x: number;
  y: number;
  scale: number;
  verticalScale: number;
  /** ความหนาขอบแผงที่ต้องหักออกจากพิกัด (จอกว้าง) */
  borderInset: number;
  onPress: () => void;
  /** จุดแจ้งเตือนสีแดงมุมขวาบนของช่อง (0/undefined = ไม่แสดง) */
  badge?: number;
  children: React.ReactNode;
}) {
  const u = (n: number) => n * scale;
  const v = (n: number) => n * verticalScale;
  const place = { position: 'absolute', left: u(x) - borderInset, top: u(y) - borderInset } as const;
  const [il, it, iw, ih] = iconBox;
  return (
    <Pressable
      style={[place, { width: u(TILE_W), height: v(TILE_H) }]}
      onPress={onPress}
      accessibilityLabel={title}
    >
      <View
        style={[
          styles.tile,
          { borderRadius: u(52), borderWidth: Math.max(1, u(2)), shadowRadius: u(14), shadowOffset: { width: 0, height: v(9) } },
        ]}
      >
        <LinearGradient
          pointerEvents="none"
          colors={['#3E6552', '#355846', '#315140']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.35, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={{ position: 'absolute', left: u(il) - u(2), top: v(it) - v(2), width: u(iw), height: v(ih) }}>
          <Image source={icon} resizeMode="contain" style={{ width: u(iw), height: v(ih) }} />
        </View>
        <Text allowFontScaling={false}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.65}
          style={[styles.title, { left: u(titleLeft) - u(2), top: v(titleCenterY) - v(18), width: u(TILE_W - titleLeft + 2), height: v(36), lineHeight: v(36), fontSize: v(title.length > 13 ? 27 : 31) }]}
        >
          {title}
        </Text>
        <View style={[styles.divider, { left: u(28) - u(2), top: v(59.5) - v(2), width: u(296), height: Math.max(1, v(2)) }]} />
        {children}
      </View>
      {badge ? (
        <View
          style={[
            styles.badge,
            { top: -6 * verticalScale, right: -6 * scale, minWidth: 22 * scale, height: 22 * verticalScale, paddingHorizontal: 5 * scale, borderRadius: 11 * Math.min(scale, verticalScale), borderWidth: Math.max(1, 1.5 * scale) },
          ]}
          accessibilityLabel={`${badge} คำขอใหม่`}
        >
          <Text allowFontScaling={false} style={[styles.badgeText, { fontSize: 12 * verticalScale }]}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** แถบความคืบหน้า (เต็มหลอด) ไล่สีตามภาพดีไซน์ */
function Bar({
  colors,
  locations,
  box,
  scale,
  verticalScale,
}: {
  colors: [string, string, ...string[]];
  locations: [number, number, ...number[]];
  box: Box;
  scale: number;
  verticalScale: number;
}) {
  const [l, t, w, h] = box;
  return (
    <View style={[styles.abs, { left: l * scale - 2 * scale, top: t * verticalScale - 2 * verticalScale, width: w * scale, height: h * verticalScale, borderRadius: (h * verticalScale) / 2, overflow: 'hidden' }]}>
      <LinearGradient colors={colors} locations={locations} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
    </View>
  );
}

/** วงกลมซ้อนกัน 3 วง (วงซ้ายสุดจางกว่า) — left เป็นพิกัดในช่อง */
function Avatars({ lefts, top, size, scale, verticalScale }: { lefts: [number, number, number]; top: number; size: number; scale: number; verticalScale: number }) {
  const fills = ['#B3C1BC', '#D2D8D6', C.pill];
  const diameter = size * Math.min(scale, verticalScale);
  return (
    <>
      {lefts.map((left, i) => (
        <View
          key={left}
          style={[
            styles.abs,
            {
              left: left * scale - 2 * scale,
              top: top * verticalScale - 2 * verticalScale,
              width: diameter,
              height: diameter,
              borderRadius: diameter / 2,
              borderWidth: Math.max(1, 2 * Math.min(scale, verticalScale)),
              backgroundColor: fills[i],
              borderColor: '#0B0B0B',
            },
          ]}
        />
      ))}
    </>
  );
}

const pad = (n: number, len: number) => String(Math.max(0, Math.round(n))).padStart(len, '0');
const WEEKDAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

function formatDoseDate(date: Date, now: Date) {
  const dayStart = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const dayOffset = Math.round((dayStart(date) - dayStart(now)) / 86_400_000);
  if (dayOffset === 0) return 'วันนี้';
  if (dayOffset === 1) return 'พรุ่งนี้';
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()}/${date.getMonth() + 1}`;
}

/**
 * ช่อง 4 ฟีเจอร์ในแผงขอบเขียวอมฟ้า (ตาม Figma): MediRemind · Health status · Chat for family · Family Link
 * - Health status ใช้ค่าจริงจากนาฬิกา (หรือจำลอง); เป้าหมายก้าวสำหรับหลอดแถบ = 10,000
 * - MediRemind แสดงคิวยาที่จะถึงจาก /api/medications; Chat / Family ยังเป็นโครงตามดีไซน์
 */
export function FeatureGrid({
  steps,
  spo2,
  nextDose,
  doseStatus,
  doseStatusSaving,
  medicationLoading,
  medicationError,
  now,
  onToggleDoseStatus,
  onMedi,
  onHealth,
  onChat,
  onFamily,
  familyIncoming = 0,
  familyConnected = null,
  width,
}: {
  steps: number;
  spo2: number;
  nextDose: UpcomingMedicationDose | null;
  doseStatus: MedicationDoseStatus | null;
  doseStatusSaving: boolean;
  medicationLoading: boolean;
  medicationError: boolean;
  now: Date;
  onToggleDoseStatus: () => void;
  onMedi: () => void;
  onHealth: () => void;
  onChat: () => void;
  onFamily: () => void;
  /** จำนวนคำขอเชื่อมต่อ Family Link ที่รอฉันตอบ (แสดงเป็นแจ้งเตือนที่ช่อง) */
  familyIncoming?: number;
  /** จำนวนคนที่เชื่อมต่อแล้ว (null = ยังโหลดไม่เสร็จ/โหลดไม่ได้) */
  familyConnected?: number | null;
  /** ความกว้างแผงที่ต้องการ (ไม่ระบุ = กว้างจอ − 56, สูงสุด 812) */
  width?: number;
}) {
  const { width: viewportWidth } = useWindowDimensions();
  const panelWidth = Math.min(Math.max(width ?? viewportWidth - 56, 0), DESIGN_WIDTH);
  const panelScale = panelWidth / DESIGN_WIDTH;
  const scale = panelScale;
  const verticalScale = Math.max(scale, 0.42);
  const u = (n: number) => n * scale;
  const v = (n: number) => n * verticalScale;
  // พิกัดลูกในช่องวัดจากขอบนอกช่อง แต่ลูกอยู่ในขอบ (border) จึงต้องหักขอบ 2 หน่วย
  const at = (b: Box) => ({ left: u(b[0] - 2), top: v(b[1] - 2), width: u(b[2]), height: v(b[3]) });
  const borderInset = u(2);
  const doseSubtitle = medicationError
    ? 'โหลดคิวไม่สำเร็จ'
    : medicationLoading
      ? 'กำลังโหลดคิวยา...'
      : nextDose
        ? `${formatDoseDate(nextDose.scheduledAt, now)}${nextDose.medication.details ? ` · ${nextDose.medication.details}` : ''}`
        : 'ยังไม่มีรายการยาที่จะถึง';


  const mediColors: [string, string] =
    doseStatus === 'taken' ? ['#0EAA68', '#25D77B'] : doseStatus === 'pending' ? ['#D64A4A', '#FF1E1E'] : ['#12DB7F', '#10C370'];
  const mediDot = doseStatus === 'pending' ? homeColors.danger : '#10D819';

  const tiles = (
    <>
      <Tile
        title="MediRemind"
        icon={tileIcons.medication}
        iconBox={[47, 9.5, 46, 46]}
        titleLeft={101.7}
        titleCenterY={34.5}
        x={36}
        y={66}
        scale={scale}
        verticalScale={verticalScale}
        borderInset={borderInset}
        onPress={onMedi}
      >
        <Text allowFontScaling={false} style={[styles.clock, { left: u(8 - 2), top: v(63 - 2), width: u(TILE_W), height: v(44), lineHeight: v(44), fontSize: v(31) }]}>
          {nextDose ? `${pad(nextDose.scheduledAt.getHours(), 2)} : ${pad(nextDose.scheduledAt.getMinutes(), 2)}` : '00 : 00'}
        </Text>
        <View style={[styles.detailBox, at([50, 111, 250, 53]), { borderRadius: Math.max(2, v(4)), borderWidth: Math.max(1, u(1.5)) }]}>
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(255,255,255,0.16)', 'rgba(255,255,255,0.27)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text allowFontScaling={false} style={[styles.detailText, { left: u(6), top: v(3), fontSize: v(12), lineHeight: v(16) }]} numberOfLines={1}>
            Medication Details :
          </Text>
          {nextDose ? (
            <Text allowFontScaling={false} style={[styles.detailSubText, { left: u(6), top: v(21), width: u(236), fontSize: v(10), lineHeight: v(14) }]} numberOfLines={2}>
              {`${nextDose.medication.name} · ${doseSubtitle}`}
            </Text>
          ) : medicationError ? (
            <Text allowFontScaling={false} style={[styles.detailSubText, { left: u(6), top: v(21), width: u(236), fontSize: v(10), lineHeight: v(14) }]} numberOfLines={1}>
              {doseSubtitle}
            </Text>
          ) : null}
        </View>
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onToggleDoseStatus();
          }}
          disabled={!nextDose || !doseStatus || doseStatusSaving || medicationLoading || medicationError}
          accessibilityRole="button"
          accessibilityLabel={
            doseStatus === 'taken'
              ? 'กินยาแล้ว แตะเพื่อยกเลิกสถานะ'
              : 'ยังไม่ได้กินยา แตะเพื่อบันทึกว่ากินแล้ว'
          }
          hitSlop={8}
          style={[styles.abs, at([49, 166, 252, 34])]}
        >
          <View
            style={[
              styles.abs,
              { left: u(4), top: v(9), width: u(211), height: v(11.7), borderRadius: v(6), borderWidth: Math.max(1, u(1.5)), borderColor: '#0B1F13', overflow: 'hidden' },
            ]}
          >
            <LinearGradient colors={mediColors} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
          </View>
          <View
            style={[
              styles.abs,
              { left: u(225), top: v(4), width: u(23), height: v(19.5), borderRadius: v(11.5), borderWidth: Math.max(1, u(1.5)), borderColor: '#0B1F13', backgroundColor: mediDot },
            ]}
          />
        </Pressable>
      </Tile>

      <Tile
        title="Health status"
        icon={tileIcons.health}
        iconBox={[52, 9.5, 44, 44]}
        titleLeft={103.4}
        titleCenterY={37}
        x={416}
        y={66}
        scale={scale}
        verticalScale={verticalScale}
        borderInset={borderInset}
        onPress={onHealth}
      >
        <View style={[styles.abs, at([17.4, 72.7, 18, 18]), { borderRadius: u(9), backgroundColor: C.steps }]} />
        <Text allowFontScaling={false} style={[styles.label, { left: u(46.7 - 2), top: v(82 - 2 - 16), height: v(32), lineHeight: v(32), fontSize: v(23) }]}>Count steps</Text>
        <Bar
          box={[41.7, 96.7, 194, 18]}
          scale={scale}
          verticalScale={verticalScale}
          colors={['#CD5916', '#CD5916', '#E37231', '#F88948', '#F98949']}
          locations={[0, 0.23, 0.49, 0.75, 1]}
        />
        <Text allowFontScaling={false} style={[styles.value, { left: u(241 - 2), top: v(102.7 - 2 - 16), height: v(32), lineHeight: v(32), fontSize: v(22) }]}>
          {pad(Math.min(steps, 99999), 4)}
        </Text>

        <View style={[styles.abs, at([17.4, 136.7, 18, 18]), { borderRadius: u(9), backgroundColor: C.spo2 }]} />
        <Text allowFontScaling={false} style={[styles.label, { left: u(44.3 - 2), top: v(142.7 - 2 - 16), height: v(32), lineHeight: v(32), fontSize: v(23) }]}>SpO2</Text>
        <Bar
          box={[41.7, 163.4, 192, 17.3]}
          scale={scale}
          verticalScale={verticalScale}
          colors={['#0087FF', '#0088FF', '#0071C3', '#005374', '#004F6A']}
          locations={[0, 0.25, 0.44, 0.65, 1]}
        />
        <Text allowFontScaling={false} style={[styles.value, { left: u(243.4 - 2), top: v(171.7 - 2 - 16), height: v(32), lineHeight: v(32), fontSize: v(22) }]}>
          {pad(Math.min(spo2, 100), 2)}%
        </Text>
      </Tile>

      <Tile
        title="Chat for family"
        icon={tileIcons.chat}
        iconBox={[38.3, 6, 53, 53]}
        titleLeft={97.3}
        titleCenterY={30}
        x={44}
        y={365}
        scale={scale}
        verticalScale={verticalScale}
        borderInset={borderInset}
        onPress={onChat}
      >
        <View
          style={[
            styles.abs,
            at([27.3, 74.7, 296.7, 105.7]),
            { borderRadius: u(20), borderWidth: Math.max(1, u(1.5)), backgroundColor: 'rgba(225,245,235,0.19)', borderColor: 'rgba(235,250,242,0.28)' },
          ]}
        />
        <Avatars lefts={[44, 61.3, 81.6]} top={95.3} size={62.4} scale={scale} verticalScale={verticalScale} />
        <View style={[styles.abs, at([151.3, 103, 159.4, 49]), { borderRadius: u(16), backgroundColor: C.pill }]} />
      </Tile>

      <Tile
        title="Family Link"
        icon={tileIcons.family}
        iconBox={[56, 6.5, 49, 49]}
        titleLeft={110.7}
        titleCenterY={30}
        x={415.3}
        y={365}
        scale={scale}
        verticalScale={verticalScale}
        borderInset={borderInset}
        onPress={onFamily}
        badge={familyIncoming}
      >
        <Avatars lefts={[28.3, 41.7, 57.7]} top={77.3} size={62.3} scale={scale} verticalScale={verticalScale} />
        <View style={[styles.abs, at([136, 85.7, 185.7, 46]), { borderRadius: u(14), backgroundColor: C.skeleton }]} />
        <View
          style={[styles.abs, at([27.7, 148, 192, 12.3]), { borderRadius: u(6.2), backgroundColor: C.skeleton }]}
          accessibilityLabel={familyIncoming ? `${familyIncoming} คำขอใหม่` : 'ไม่มีคำขอใหม่'}
        />
        <View
          style={[styles.abs, at([136, 169.7, 192.3, 13]), { borderRadius: u(6.5), backgroundColor: C.skeleton, justifyContent: 'center' }]}
          accessibilityLabel={familyConnected === null ? 'กำลังโหลดสมาชิกที่เชื่อมต่อ' : `เชื่อมต่อแล้ว ${familyConnected} คน`}
        >
          {familyConnected !== null && familyConnected > 0 ? (
            <Text allowFontScaling={false} style={[styles.familyText, { fontSize: v(9) }]} numberOfLines={1}>
              {familyConnected} connected
            </Text>
          ) : null}
        </View>
      </Tile>
    </>
  );

  return (
    <GlassPanel
      radius={52 * panelScale}
      tint={PANEL_TINT}
      border={PANEL_BORDER}
      style={{ width: panelWidth, height: DESIGN_HEIGHT * panelScale + TILE_H * (verticalScale - panelScale), alignSelf: 'center', borderWidth: Math.max(1, 2 * panelScale), overflow: 'visible' }}
    >
      {tiles}
    </GlassPanel>
  );
}

const PANEL_TINT = 'rgba(150, 225, 212, 0.2)';
const PANEL_BORDER = '#38A97B';

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  tile: {
    flex: 1,
    overflow: 'hidden',
    borderColor: C.tileBorder,
    backgroundColor: '#355846',
    shadowColor: '#06170F',
    shadowOpacity: 0.42,
    elevation: 5,
  },
  title: { position: 'absolute', fontWeight: '800', color: C.title },
  divider: { position: 'absolute', backgroundColor: C.divider },
  clock: { position: 'absolute', textAlign: 'center', fontStyle: 'italic', fontWeight: '900', color: '#fff' },
  detailBox: {
    position: 'absolute',
    overflow: 'hidden',
    borderColor: 'rgba(235, 245, 240, 0.6)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  detailText: { position: 'absolute', fontWeight: '800', color: '#fff' },
  detailSubText: { position: 'absolute', color: 'rgba(255,255,255,0.78)' },
  label: { position: 'absolute', fontWeight: '500', color: '#fff' },
  value: { position: 'absolute', fontWeight: '400', color: '#fff' },
  badge: {
    position: 'absolute',
    backgroundColor: homeColors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'rgba(255,255,255,0.9)',
  },
  badgeText: { color: '#fff', fontWeight: '900' },
  familyText: { color: '#365242', fontWeight: '800', paddingLeft: 6 },
});
