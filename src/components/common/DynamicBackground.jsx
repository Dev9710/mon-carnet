import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function DynamicBackground({ imageUri }) {
  return (
    <View style={StyleSheet.absoluteFillObject}>
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={[StyleSheet.absoluteFillObject, { opacity: 0.2, transform: [{ scale: 1.1 }] }]}
          blurRadius={4}
          resizeMode="cover"
        />
      ) : null}
      <LinearGradient
        colors={['#0A0A0A', 'rgba(10,10,10,0.9)', '#0A0A0A']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />
    </View>
  );
}
