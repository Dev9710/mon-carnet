import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';
import { GOLD_COLOR } from '../../constants/theme';

export default function StarRating({ value = 0, onChange, size = 32, compact = false }) {
  const stars = [1, 2, 3, 4, 5].map((num) => (
    <TouchableOpacity
      key={num}
      onPress={() => onChange && onChange(num)}
      style={{ padding: 4 }}
      disabled={!onChange}
      activeOpacity={0.7}
    >
      <Star
        size={size}
        color={num <= value ? GOLD_COLOR : 'rgba(255,255,255,0.1)'}
        fill={num <= value ? GOLD_COLOR : 'transparent'}
      />
    </TouchableOpacity>
  ));

  if (compact) {
    return <View style={styles.row}>{stars}</View>;
  }

  return (
    <View style={styles.container}>
      {stars}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  row: {
    flexDirection: 'row',
    gap: 4,
  },
});
