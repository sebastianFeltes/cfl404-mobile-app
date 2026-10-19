import { useEffect, useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type ProfileAvatarProps = {
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function ProfileAvatar({ uri, style, children }: ProfileAvatarProps) {
  const photo = typeof uri === 'string' ? uri.trim() : '';
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [photo]);

  return (
    <View style={[style, styles.clip]}>
      {photo && !failed ? (
        <Image
          source={{ uri: photo }}
          style={[StyleSheet.absoluteFill, styles.photo]}
          resizeMode="cover"
          onError={() => setFailed(true)}
          accessibilityIgnoresInvertColors
        />
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  photo: {
    borderRadius: 999,
  },
});
