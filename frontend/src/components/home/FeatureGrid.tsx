import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassPanel } from './GlassPanel';
import type { MedicationDoseStatus, UpcomingMedicationDose } from '@/services/medications';
import { homeColors } from '@/theme/tokens';

const DESIGN_WIDTH = 812;
const DESIGN_TILE_WIDTH = 354.4;
const COMPACT_BREAKPOINT = 550;
const tileIcons = {
  medication: require('../../../assets/images/home/navclock.png'),
  health: require('../../../assets/images/home/navhealth.png'),
  chat: require('../../../assets/images/home/chat.png'),
  family: require('../../../assets/images/home/familylink.png'),
};

function Tile({
  icon,
  title,
  onPress,
  badge,
  children,
  scale,
  compact,
  shiftX = 0,
  headerOffset = 0,
  headerGap = 8,
  iconScale = 1,
  iconTintColor,
  iconOutlineColor,
  iconBackground = false,
}: {
  icon: number;
  title: string;
  onPress: () => void;
  /** จุดแจ้งเตือนสีแดงมุมขวาบนของช่อง (0/undefined = ไม่แสดง) */
  badge?: number;
  children: React.ReactNode;
  scale: number;
  compact: boolean;
  shiftX?: number;
  headerOffset?: number;
  headerGap?: number;
  iconScale?: number;
  iconTintColor?: string;
  iconOutlineColor?: string;
  iconBackground?: boolean;
}) {
  const iconFrame = (
    <View style={[styles.iconFrame, { width: 42 * scale, height: 42 * scale }]}>
      {iconOutlineColor ? (
        <Image
          source={icon}
          resizeMode="contain"
          style={[
            styles.iconImage,
            {
              width: 42 * scale,
              height: 42 * scale,
              transform: [{ scale: iconScale + 0.1 }],
              tintColor: iconOutlineColor,
            },
          ]}
        />
      ) : null}
      <Image
        source={icon}
        resizeMode="contain"
        style={[
          styles.iconImage,
          {
            width: 42 * scale,
            height: 42 * scale,
            transform: [{ scale: iconScale }],
            tintColor: iconTintColor,
          },
        ]}
      />
    </View>
  );

  return (
    <Pressable
      style={[
        styles.tileWrap,
        {
          width: compact ? '100%' : '48.23%',
          height: 220 * scale,
          transform: [{ translateX: compact ? 0 : shiftX * scale }],
        },
      ]}
      onPress={onPress}
      accessibilityLabel={title}
    >
      <View
        style={[
          styles.tile,
          {
            borderRadius: 52 * scale,
            borderWidth: 2 * scale,
            paddingHorizontal: 18 * scale,
            paddingTop: 10 * scale,
            paddingBottom: 18 * scale,
          },
        ]}
      >
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(67, 112, 83, 0.72)', 'rgba(30, 65, 46, 0.82)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            styles.tileHead,
            headerOffset ? { transform: [{ translateX: headerOffset * scale }] } : null,
          ]}
        >
          {iconBackground ? (
            <View
              style={[
                styles.iconBackground,
                { width: 42 * scale, height: 42 * scale, borderRadius: 21 * scale },
              ]}
            >
              {iconFrame}
            </View>
          ) : (
            iconFrame
          )}
          <Text style={[styles.tileTitle, { fontSize: 32 * scale, marginLeft: headerGap * scale }]} numberOfLines={1}>
            {title}
          </Text>
        </View>
        <View
          style={[
            styles.tileLine,
            { height: 1.5 * scale, marginTop: 6 * scale, marginBottom: 8 * scale, marginHorizontal: 6 * scale },
          ]}
        />
        {children}
        {badge ? (
          <View
            style={[
              styles.badge,
              {
                top: -6 * scale,
                right: -6 * scale,
                minWidth: 22 * scale,
                height: 22 * scale,
                paddingHorizontal: 5 * scale,
                borderRadius: 11 * scale,
                borderWidth: 1.5 * scale,
              },
            ]}
            accessibilityLabel={`${badge} คำขอใหม่`}
          >
            <Text style={[styles.badgeText, { fontSize: 12 * scale }]}>{badge > 9 ? '9+' : badge}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function Bar({ pct, colors, scale }: { pct: number; colors: [string, string]; scale: number }) {
  const w = `${Math.max(0, Math.min(100, pct))}%` as `${number}%`;
  return (
    <View style={[styles.track, { height: 18 * scale, borderRadius: 9 * scale }]}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ width: w, height: '100%' }}
      />
    </View>
  );
}

function AvatarStack({ scale }: { scale: number }) {
  return (
    <View style={styles.stack}>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={[
            styles.stackDot,
            {
              width: 64 * scale,
              height: 64 * scale,
              borderRadius: 32 * scale,
              borderWidth: 3 * scale,
              marginLeft: i === 0 ? 0 : -44 * scale,
            },
          ]}
        />
      ))}
    </View>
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
}) {
  const { width: viewportWidth } = useWindowDimensions();
  const panelWidth = Math.min(Math.max(viewportWidth - 44, 0), DESIGN_WIDTH);
  const panelScale = panelWidth / DESIGN_WIDTH;
  const compact = viewportWidth < COMPACT_BREAKPOINT;
  const tileScale = compact ? Math.min(Math.max((panelWidth - 35) / DESIGN_TILE_WIDTH, 0.6), 1) : panelScale;
  const scale = tileScale;
  const doseSubtitle = medicationError
    ? 'โหลดคิวไม่สำเร็จ'
    : medicationLoading
      ? 'กำลังโหลดคิวยา...'
      : nextDose
        ? `${formatDoseDate(nextDose.scheduledAt, now)}${nextDose.medication.details ? ` · ${nextDose.medication.details}` : ''}`
        : 'ยังไม่มีรายการยาที่จะถึง';

  return (
    <GlassPanel
      radius={compact ? 30 : 52 * panelScale}
      tint="rgba(174, 218, 198, 0.13)"
      border="rgba(36, 193, 128, 0.85)"
      style={[
        styles.panel,
        {
          width: panelWidth,
          alignSelf: 'center',
          transform: [{ translateX: compact ? 0 : -8 * panelScale }],
          borderWidth: compact ? 1.5 : 2 * panelScale,
          paddingLeft: compact ? 16 : 33 * panelScale,
          paddingRight: compact ? 16 : 41 * panelScale,
          paddingTop: compact ? 20 : 66 * panelScale,
          paddingBottom: compact ? 24 : 52 * panelScale,
        },
      ]}
    >
      <View style={[styles.grid, { rowGap: compact ? Math.max(16, 18 * tileScale) : 78 * panelScale }]}>
        <Tile icon={tileIcons.medication} title="MediRemind" onPress={onMedi} scale={tileScale} compact={compact} iconBackground>
          <Text style={[styles.clock, { fontSize: 30 * scale, lineHeight: 34 * scale, letterSpacing: 2 * scale }]}>
            {nextDose
              ? `${pad(nextDose.scheduledAt.getHours(), 2)} : ${pad(nextDose.scheduledAt.getMinutes(), 2)}`
              : '00 : 00'}
          </Text>
          <View
            style={[
              styles.detailBox,
              { width: '80%', height: 52 * scale, marginTop: 0, padding: 6 * scale },
            ]}
          >
            <Text style={[styles.detailText, { fontSize: 12 * scale }]} numberOfLines={1}>
              Medication Details:
            </Text>
            <Text style={[styles.detailSubText, { fontSize: 10 * scale, marginTop: 3 * scale }]} numberOfLines={1}>
              {nextDose ? `${nextDose.medication.name} · ${doseSubtitle}` : ''}
            </Text>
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
            style={[styles.mediRow, { width: '77%', height: 20 * scale, marginTop: 19 * scale }]}
          >
            <LinearGradient
              colors={
                doseStatus === 'taken'
                  ? ['#0EAA68', '#25D77B']
                  : doseStatus === 'pending'
                    ? ['#D64A4A', '#FF1E1E']
                    : [homeColors.medi, '#00D83B']
              }
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[
                styles.mediBar,
                {
                  height: 12 * scale,
                  borderRadius: 6 * scale,
                  borderWidth: 1 * scale,
                  borderColor: 'rgba(7, 28, 16, 0.92)',
                },
              ]}
            />
            <View
              style={[
                styles.mediDot,
                {
                  width: 20 * scale,
                  height: 20 * scale,
                  borderRadius: 10 * scale,
                  marginLeft: 10 * scale,
                  backgroundColor: doseStatus === 'pending' ? homeColors.danger : '#00D83B',
                  borderWidth: 1 * scale,
                  borderColor: 'rgba(7, 28, 16, 0.92)',
                },
              ]}
            />
          </Pressable>
        </Tile>

        <Tile
          icon={tileIcons.health}
          title="Health status"
          onPress={onHealth}
          scale={tileScale}
          compact={compact}
          iconScale={1}
          iconTintColor="#E9E9E9"
          iconOutlineColor="#15231A"
        >
          <View style={[styles.metricHead, { marginTop: 2 * scale }]}>
            <View style={[styles.metricDot, { width: 18 * scale, height: 18 * scale, borderRadius: 9 * scale, backgroundColor: homeColors.steps }]} />
            <Text style={[styles.metricLabel, { marginLeft: 10 * scale, fontSize: 22 * scale }]}>Count steps</Text>
          </View>
          <View style={[styles.metricRow, { width: '82%', alignSelf: 'flex-start', marginLeft: 22 * scale, marginTop: 4 * scale }]}>
            <View style={{ flex: 1 }}>
              <Bar pct={100} colors={['#F2762E', '#B74C16']} scale={scale} />
            </View>
            <Text style={[styles.metricValue, { marginLeft: 6 * scale, minWidth: 58 * scale, fontSize: 22 * scale }]}>
              {pad(Math.min(steps, 99999), 4)}
            </Text>
          </View>
          <View style={[styles.metricHead, { marginTop: 12 * scale }]}>
            <View style={[styles.metricDot, { width: 18 * scale, height: 18 * scale, borderRadius: 9 * scale, backgroundColor: homeColors.spo2 }]} />
            <Text style={[styles.metricLabel, { marginLeft: 10 * scale, fontSize: 22 * scale }]}>SpO2</Text>
          </View>
          <View style={[styles.metricRow, { width: '82%', alignSelf: 'flex-start', marginLeft: 22 * scale, marginTop: 4 * scale }]}>
            <View style={{ flex: 1 }}>
              <Bar pct={100} colors={['#0A84FF', '#005A67']} scale={scale} />
            </View>
            <Text style={[styles.metricValue, { marginLeft: 6 * scale, minWidth: 58 * scale, fontSize: 22 * scale }]}>
              {pad(Math.min(spo2, 100), 2)}%
            </Text>
          </View>
        </Tile>

        <Tile
          icon={tileIcons.chat}
          title="Chat for family"
          onPress={onChat}
          scale={tileScale}
          compact={compact}
          shiftX={compact ? 0 : 10}
          headerOffset={compact ? 0 : 7}
          headerGap={compact ? 8 : 14}
        >
          <View
            style={[
              styles.inner,
              {
                height: 104 * scale,
                marginLeft: 6 * scale,
                marginRight: 12 * scale,
                marginTop: 8 * scale,
                paddingTop: 14 * scale,
                paddingBottom: 14 * scale,
                paddingLeft: 16 * scale,
                paddingRight: 12 * scale,
                borderRadius: 20 * scale,
                borderWidth: 1 * scale,
              },
            ]}
          >
            <AvatarStack scale={scale} />
            <View style={[styles.pill, { height: 48 * scale, minWidth: 56 * scale, marginLeft: 5 * scale, borderRadius: 16 * scale }]} />
          </View>
        </Tile>

        <Tile
          icon={tileIcons.family}
          title="Family Link"
          onPress={onFamily}
          badge={familyIncoming}
          scale={tileScale}
          compact={compact}
          iconTintColor="#E9E9E9"
          iconOutlineColor="#15231A"
        >
          <View
            style={[
              styles.familyInner,
              {
                height: 62 * scale,
                marginLeft: 6 * scale,
                marginRight: 11 * scale,
                marginTop: 8 * scale,
                paddingLeft: 2 * scale,
                paddingRight: 2 * scale,
              },
            ]}
          >
            <AvatarStack scale={scale} />
            <View style={[styles.pill, { height: 48 * scale, minWidth: 56 * scale, marginLeft: 4 * scale, borderRadius: 16 * scale }]} />
          </View>
          <View
            style={[
              styles.skel,
              { width: '61%', height: 12 * scale, marginLeft: 8 * scale, marginTop: 8 * scale, borderRadius: 6 * scale },
            ]}
            accessibilityLabel={familyIncoming ? `${familyIncoming} คำขอใหม่` : 'ไม่มีคำขอใหม่'}
          />
          <View
            style={[
              styles.skel,
              { width: '61%', height: 12 * scale, marginRight: 5 * scale, marginTop: 11 * scale, alignSelf: 'flex-end', borderRadius: 6 * scale },
            ]}
            accessibilityLabel={familyConnected === null ? 'กำลังโหลดสมาชิกที่เชื่อมต่อ' : `เชื่อมต่อแล้ว ${familyConnected} คน`}
          >
            {familyConnected !== null && familyConnected > 0 ? (
              <Text style={[styles.familyText, { fontSize: 9 * scale, marginTop: 0 }]} numberOfLines={1}>
                {familyConnected} connected
              </Text>
            ) : null}
          </View>
        </Tile>
      </View>
    </GlassPanel>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  tileWrap: { flexShrink: 0 },
  tile: {
    height: '100%',
    overflow: 'hidden',
    backgroundColor: 'rgba(42, 84, 61, 0.84)',
    borderColor: 'rgba(18, 54, 37, 0.92)',
    shadowColor: '#0A2417',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  tileHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  iconFrame: { alignItems: 'center', justifyContent: 'center' },
  iconImage: { position: 'absolute' },
  iconBackground: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#DADADA' },
  tileTitle: { flexShrink: 1, fontWeight: '900', color: homeColors.textMain },
  tileLine: { backgroundColor: 'rgba(12, 31, 21, 0.78)' },

  clock: { fontWeight: '800', color: homeColors.textMain, textAlign: 'center' },
  detailBox: {
    alignSelf: 'center',
    justifyContent: 'flex-start',
    borderWidth: 1,
    borderRadius: 4,
    borderColor: 'rgba(220, 244, 232, 0.45)',
    backgroundColor: 'rgba(218, 237, 228, 0.25)',
  },
  detailText: { fontWeight: '800', color: homeColors.textMain },
  detailSubText: { color: homeColors.textDim },
  mediRow: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center' },
  mediBar: { flex: 1 },
  mediDot: { backgroundColor: homeColors.medi },

  metricHead: { flexDirection: 'row', alignItems: 'center' },
  metricDot: {},
  metricLabel: { fontWeight: '700', color: homeColors.textMain },
  metricRow: { flexDirection: 'row', alignItems: 'center' },
  metricValue: { textAlign: 'left', color: homeColors.textMain },
  track: { backgroundColor: homeColors.track, overflow: 'hidden' },

  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(210, 232, 220, 0.12)',
    borderColor: 'rgba(220, 244, 232, 0.2)',
  },
  familyInner: { flexDirection: 'row', alignItems: 'center' },
  stack: { flexDirection: 'row', alignItems: 'center' },
  stackDot: {
    backgroundColor: '#DADADA',
    borderColor: '#111A14',
  },
  pill: { flex: 1, backgroundColor: 'rgba(224, 224, 224, 0.94)' },
  badge: {
    position: 'absolute',
    backgroundColor: homeColors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'rgba(255,255,255,0.9)',
  },
  badgeText: { color: '#fff', fontWeight: '900' },
  familyText: { color: '#365242', fontWeight: '800' },
  skel: { backgroundColor: 'rgba(220, 232, 225, 0.74)' },
});
