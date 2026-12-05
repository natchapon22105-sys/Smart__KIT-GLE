import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { box, icons } from './design';

/** ส่วนหัวหน้าหลัก: รูปโปรไฟล์ + UserName / @UserName + ปุ่มเพิ่มคนในครอบครัว + Version */
export function ProfileHeader({
  username,
  version,
  onAddFamily,
  avatarUri,
}: {
  username: string;
  version: string;
  onAddFamily: () => void;
  /** รูปโปรไฟล์ (data URI) — ไม่มีก็แสดงรูปคนเทา */
  avatarUri?: string | null;
}) {
  return (
    <>
      <View style={[box(6, 75, 102, 100), styles.leftPanel]} />
      <View style={[box(281, 78, 137, 9), styles.bar, { borderTopLeftRadius: 5, borderBottomLeftRadius: 5 }]} />
      <View style={[box(365, 142, 53, 8), styles.bar]} />
      <View style={[box(271, 176, 147, 5), styles.bar]} />

      <View style={[box(31, 76, 98, 98), styles.avatarRing]}>
        <View style={styles.avatar}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <Image source={icons.avatar} style={StyleSheet.absoluteFill} />
          )}
        </View>
      </View>

      <Text style={[box(140, 91, 192, 38), styles.username]} numberOfLines={1} adjustsFontSizeToFit>
        {username}
      </Text>
      <View style={[box(138, 125, 171, 5), styles.bar]} />
      <Text style={[box(152, 132, 180, 16), styles.handle]} numberOfLines={1}>
        @{username}
      </Text>

      <Pressable
        style={[box(341, 93, 77, 46), styles.addBtn]}
        onPress={onAddFamily}
        accessibilityRole="button"
        accessibilityLabel="เพิ่มสมาชิกครอบครัว"
      >
        <Image source={icons.addfamily} style={{ width: 40, height: 32, marginLeft: 22 }} />
      </Pressable>

      <Text style={[box(260, 157, 145, 16), styles.version]} numberOfLines={1}>
        Version: {version}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  leftPanel: { backgroundColor: 'rgba(10,25,15,0.18)', borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(160,200,180,0.35)' },
  bar: { backgroundColor: 'rgba(10,30,20,0.35)', borderTopWidth: 1, borderColor: 'rgba(150,195,175,0.4)' },
  avatarRing: { borderRadius: 49, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#111', alignItems: 'center', justifyContent: 'center', boxShadow: '0px 4px 10px rgba(0,0,0,0.4)' },
  avatar: { width: 74, height: 74, borderRadius: 37, backgroundColor: '#575757', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  username: { fontSize: 31, lineHeight: 38, fontWeight: '800', color: '#B4BCB6' },
  handle: { fontSize: 12, lineHeight: 16, color: '#8F9B93' },
  addBtn: { borderTopLeftRadius: 23, borderBottomLeftRadius: 23, backgroundColor: 'rgba(15,35,25,0.28)', borderWidth: 1, borderRightWidth: 0, borderColor: 'rgba(160,200,180,0.45)', justifyContent: 'center' },
  version: { textAlign: 'right', fontSize: 12, lineHeight: 16, color: '#8F9B93' },
});
