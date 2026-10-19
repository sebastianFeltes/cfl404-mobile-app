import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText as Text } from '@/components/AppText';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';

import { Palette, Typography } from '@/constants/theme';
import { getAcerca } from '@/services/acerca';
import { useRemoteData } from '@/services/useRemoteData';

function installedVersion() {
  return Constants.expoConfig?.version ?? Constants.nativeAppVersion ?? '1.0.0';
}

export default function AcercaScreen() {
  const loadAcerca = useCallback(() => getAcerca(), []);
  const { data, error, loading } = useRemoteData(loadAcerca);
  const version = installedVersion();

  const openUrl = async (url: string, description: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Acerca de', `No se pudo abrir ${description}`);
      }
    } catch {
      Alert.alert('Acerca de', `No se pudo abrir ${description}`);
    }
  };

  const rateUrl = Platform.OS === 'ios' ? data?.rate.iosUrl : data?.rate.androidUrl;

  const handleRate = () => {
    if (rateUrl) {
      openUrl(rateUrl, 'la tienda');
      return;
    }
    Alert.alert(
      'Calificanos',
      'Cuando la app esté publicada en la tienda vas a poder dejar tu valoración desde acá.',
    );
  };

  if (loading || !data) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingBox}>
          {error ? <Text style={styles.loadingText}>{error}</Text> : <ActivityIndicator color={Palette.azul} />}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#0C4A6E', Palette.azul, Palette.celeste]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradientCard}>
          <View style={styles.logoBadgeWhite}>
            <Ionicons name="information-circle" size={26} color={Palette.azul} />
          </View>
          <Text style={styles.titleBoldWhite}>Acerca de</Text>
          <Text style={styles.headerSubtitleWhite}>
            {data.appName} — {data.campus}
          </Text>
          <Text style={styles.headerTextWhite}>{data.summary}</Text>
        </LinearGradient>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Ionicons name="phone-portrait-outline" size={20} color={Palette.azul} />
            <Text style={styles.sectionTitle}>La aplicación</Text>
          </View>
          <View style={styles.card}>
            <InfoRow icon="school-outline" label="Institución" value={data.institution} sub={data.campus} />
            <View style={styles.fieldDivider} />
            <InfoRow icon="apps-outline" label="Nombre" value={data.appName} />
            <View style={styles.fieldDivider} />
            <InfoRow icon="git-branch-outline" label="Versión instalada" value={version} sub="La de esta instalación" />
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Ionicons name="people-outline" size={20} color={Palette.azul} />
            <Text style={styles.sectionTitle}>Creadores</Text>
          </View>
          <View style={styles.card}>
            {data.creators.map((creator, index) => (
              <View key={`${creator.name}-${index}`}>
                {index > 0 ? <View style={styles.fieldDivider} /> : null}
                <InfoRow icon="person-outline" label={creator.role} value={creator.name} />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Ionicons name="headset-outline" size={20} color={Palette.azul} />
            <Text style={styles.sectionTitle}>Soporte</Text>
          </View>
          <View style={styles.card}>
            <Pressable
              style={({ pressed }) => [styles.fieldPressableRow, pressed && styles.rowPressed]}
              onPress={() => openUrl(data.support.mailto, 'el correo de soporte')}>
              <View style={styles.fieldIconContainer}>
                <Ionicons name="mail-outline" size={18} color={Palette.azul} />
              </View>
              <View style={styles.fieldTextContainer}>
                <Text style={styles.fieldLabel}>Correo de soporte</Text>
                <Text style={styles.fieldValue}>{data.support.email}</Text>
                <Text style={styles.fieldSub}>{data.support.detail}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Palette.grisClaro} />
            </Pressable>
          </View>
        </View>

        <LinearGradient
          colors={['#0F4C75', Palette.azul]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.rateCard}>
          <Text style={styles.rateTitle}>{data.rate.title}</Text>
          <Text style={styles.rateText}>{data.rate.description}</Text>
          <Pressable
            style={({ pressed }) => [styles.rateButton, pressed && styles.buttonPressed]}
            onPress={handleRate}>
            <Ionicons name="star" size={18} color={Palette.azul} />
            <Text style={styles.rateButtonText}>Calificar la app</Text>
          </Pressable>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <View style={styles.fieldRow}>
      <View style={styles.fieldIconContainer}>
        <Ionicons name={icon} size={18} color={Palette.azul} />
      </View>
      <View style={styles.fieldTextContainer}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text style={styles.fieldValue}>{value}</Text>
        {sub ? <Text style={styles.fieldSub}>{sub}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    fontFamily: Typography.fontFamily.regular,
    color: Palette.grisOscuro,
    textAlign: 'center',
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  headerGradientCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: Palette.azul,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  logoBadgeWhite: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Palette.blanco,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  titleBoldWhite: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: 'bold',
    fontSize: 22,
    color: Palette.blanco,
    marginBottom: 4,
    textAlign: 'center',
  },
  headerSubtitleWhite: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: 'bold',
    fontSize: 14,
    color: Palette.blanco,
    marginBottom: 10,
    textAlign: 'center',
  },
  headerTextWhite: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: 13,
    color: '#E0F2FE',
    textAlign: 'center',
    lineHeight: 18,
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: 15,
    fontWeight: '700',
    color: Palette.grisOscuro,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: Palette.blanco,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  fieldPressableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  rowPressed: {
    opacity: 0.8,
  },
  fieldIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EBF4FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fieldTextContainer: {
    flex: 1,
  },
  fieldLabel: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: 11,
    color: Palette.grisClaro,
    fontWeight: '600',
    marginBottom: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  fieldValue: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: 14,
    color: Palette.grisOscuro,
    fontWeight: '600',
    lineHeight: 20,
  },
  fieldSub: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: 12,
    color: Palette.grisClaro,
    marginTop: 2,
  },
  fieldDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  rateCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  rateTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: 'bold',
    fontSize: 16,
    color: Palette.blanco,
    marginBottom: 6,
    textAlign: 'center',
  },
  rateText: {
    fontFamily: Typography.fontFamily.semiBold,
    fontWeight: 'bold',
    fontSize: 12,
    color: '#EBF5FB',
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 16,
  },
  rateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.blanco,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  rateButtonText: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: 'bold',
    fontSize: 13,
    color: Palette.azul,
    marginLeft: 8,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
