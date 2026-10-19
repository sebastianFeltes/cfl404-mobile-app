/**
 * Cooperadora — CFL 404 Mobile
 * Datos bancarios y cuotas del alumno, leídos de /api/mobile/cooperadora.
 * El alias y el CBU se copian al portapapeles para pegarlos en una billetera.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText as Text } from '@/components/AppText';
import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import { Palette, Typography } from '@/constants/theme';
import { getCooperadora } from '@/services/cooperadora';
import { useRemoteData } from '@/services/useRemoteData';

const WHATSAPP_GREEN = '#25D366';
const WHATSAPP_GREEN_PRESSED = '#20BA59';

type CopyField = 'alias' | 'cbu';

export default function CooperadoraScreen() {
  const loadCooperadora = useCallback(() => getCooperadora(), []);
  const { data, error, loading } = useRemoteData(loadCooperadora);
  const [copiedField, setCopiedField] = useState<CopyField | null>(null);
  const [copyError, setCopyError] = useState('');
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const copyValue = async (field: CopyField, value: string) => {
    setCopyError('');
    try {
      await Clipboard.setStringAsync(value);
      setCopiedField(field);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopyError('No se pudo copiar. Probá de nuevo.');
    }
  };

  const openWhatsapp = () => {
    if (!data) return;
    const text = encodeURIComponent(data.bank.whatsappMessage);
    Linking.openURL(`https://wa.me/${data.bank.whatsappNumber}?text=${text}`).catch(() => {});
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#0C4A6E', Palette.azul, Palette.celeste]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradient}>
        <View style={styles.heroIconBadge}>
          <Ionicons name="heart" size={26} color={Palette.azul} />
        </View>
        <Text style={styles.heroTitle}>Cooperadora Institucional</Text>
        <Text style={styles.heroSubtitle}>Centro de Formación Laboral N.º 404 — Sede Berisso</Text>
        <Text style={styles.heroDescription}>
          Copiá el alias o el CBU y pegalo en tu billetera. Después enviá el comprobante por WhatsApp.
        </Text>
      </LinearGradient>

      {loading ? <ActivityIndicator color={Palette.azul} style={styles.loader} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {data ? (
        <>
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Ionicons name="card-outline" size={20} color={Palette.azul} />
              <Text style={styles.sectionTitle}>Datos para transferir</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.fieldRow}>
                <View style={styles.fieldIconContainer}>
                  <Ionicons name="business-outline" size={18} color={Palette.azul} />
                </View>
                <View style={styles.fieldTextContainer}>
                  <Text style={styles.fieldLabel}>Banco</Text>
                  <Text style={styles.fieldValue}>{data.bank.banco}</Text>
                </View>
              </View>

              <View style={styles.fieldDivider} />
              <CopyFieldRow
                label="Alias"
                value={data.bank.alias}
                copied={copiedField === 'alias'}
                onCopy={() => copyValue('alias', data.bank.alias)}
              />

              <View style={styles.fieldDivider} />
              <CopyFieldRow
                label="CBU"
                value={data.bank.cbu}
                copied={copiedField === 'cbu'}
                onCopy={() => copyValue('cbu', data.bank.cbu)}
              />

              <View style={styles.fieldDivider} />
              <View style={styles.fieldRow}>
                <View style={styles.fieldIconContainer}>
                  <Ionicons name="document-text-outline" size={18} color={Palette.azul} />
                </View>
                <View style={styles.fieldTextContainer}>
                  <Text style={styles.fieldLabel}>CUIT</Text>
                  <Text style={styles.fieldValue}>{data.bank.cuit}</Text>
                </View>
              </View>

              <View style={styles.fieldDivider} />
              <View style={styles.fieldRow}>
                <View style={styles.fieldIconContainer}>
                  <Ionicons name="cash-outline" size={18} color={Palette.azul} />
                </View>
                <View style={styles.fieldTextContainer}>
                  <Text style={styles.fieldLabel}>Cuota de referencia</Text>
                  <Text style={styles.fieldValue}>{formatPesos(data.monthlyAmount)}</Text>
                </View>
              </View>
            </View>
            {copyError ? <Text style={styles.error}>{copyError}</Text> : null}
          </View>

          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Ionicons name="calendar-outline" size={20} color={Palette.azul} />
              <Text style={styles.sectionTitle}>Cuotas {data.year}</Text>
            </View>

            <View style={styles.card}>
              {data.months.map((month, index) => (
                <View key={month.month}>
                  {index > 0 ? <View style={styles.fieldDivider} /> : null}
                  <View style={styles.fieldRow}>
                    <View
                      style={[
                        styles.fieldIconContainer,
                        month.paid ? styles.paidIcon : null,
                      ]}>
                      <Ionicons
                        name={month.paid ? 'checkmark-circle' : 'ellipse-outline'}
                        size={18}
                        color={month.paid ? Palette.success : Palette.grisClaro}
                      />
                    </View>
                    <View style={styles.fieldTextContainer}>
                      <Text style={styles.fieldValue}>{month.label}</Text>
                    </View>
                    <Text style={[styles.monthState, month.paid ? styles.monthPaid : null]}>
                      {month.paid ? 'Pago' : 'Pendiente'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.importantCallout}>
            <View style={styles.importantHeaderRow}>
              <Ionicons name="checkmark-circle" size={15} color={Palette.success} style={styles.importantIcon} />
              <Text style={styles.importantLabel}>Importante</Text>
            </View>
            <Text style={styles.importantText}>
              Después de transferir, enviá el comprobante por WhatsApp para que podamos registrar el aporte.
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Enviar comprobante por WhatsApp"
            style={({ pressed }) => [styles.whatsappButton, pressed && styles.whatsappPressed]}
            onPress={openWhatsapp}>
            <Ionicons name="logo-whatsapp" size={22} color={Palette.blanco} />
            <Text style={styles.whatsappText}>Enviar comprobante</Text>
          </Pressable>
        </>
      ) : null}
    </ScrollView>
  );
}

function CopyFieldRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <View style={styles.fieldRow}>
      <View style={styles.fieldIconContainer}>
        <FontAwesome6 name="building-columns" size={16} color={Palette.azul} />
      </View>
      <View style={styles.fieldTextContainer}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text selectable style={styles.fieldValue}>{value}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copied ? `${label} copiado` : `Copiar ${label}`}
        style={({ pressed }) => [styles.copyButton, copied && styles.copyButtonDone, pressed && styles.buttonPressed]}
        onPress={onCopy}>
        <Ionicons
          name={copied ? 'checkmark' : 'copy-outline'}
          size={16}
          color={copied ? Palette.success : Palette.azul}
        />
        <Text style={[styles.copyButtonText, copied && styles.copyButtonTextDone]}>
          {copied ? 'Copiado' : 'Copiar'}
        </Text>
      </Pressable>
    </View>
  );
}

function formatPesos(amount: number) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  heroGradient: {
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
  heroIconBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Palette.blanco,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: 'bold',
    fontSize: 22,
    color: Palette.blanco,
    marginBottom: 4,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: 'bold',
    fontSize: 14,
    color: Palette.blanco,
    marginBottom: 10,
    textAlign: 'center',
  },
  heroDescription: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: 13,
    color: '#E0F2FE',
    textAlign: 'center',
    lineHeight: 18,
  },
  loader: {
    marginVertical: 16,
  },
  error: {
    fontFamily: Typography.fontFamily.regular,
    color: '#BE123C',
    textAlign: 'center',
    marginBottom: 12,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  fieldIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EBF4FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paidIcon: {
    backgroundColor: '#DCFCE7',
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
  fieldDivider: {
    height: 1,
    backgroundColor: Palette.border,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EBF4FA',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  copyButtonDone: {
    backgroundColor: '#DCFCE7',
  },
  copyButtonText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: 12,
    fontWeight: '700',
    color: Palette.azul,
  },
  copyButtonTextDone: {
    color: Palette.success,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  monthState: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: 13,
    color: Palette.grisClaro,
  },
  monthPaid: {
    color: Palette.success,
    fontWeight: '700',
  },
  importantCallout: {
    backgroundColor: '#DCFCE7',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#86EFAC',
    borderLeftWidth: 4,
    borderLeftColor: Palette.success,
    marginBottom: 14,
  },
  importantHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  importantIcon: {
    marginRight: 5,
  },
  importantLabel: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: 'bold',
    fontSize: 12,
    color: Palette.success,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  importantText: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: 'bold',
    fontSize: 12,
    color: '#14532D',
    lineHeight: 17,
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: WHATSAPP_GREEN,
    borderRadius: 16,
    minHeight: 56,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 8,
    shadowColor: '#128C7E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 3,
  },
  whatsappPressed: {
    backgroundColor: WHATSAPP_GREEN_PRESSED,
    transform: [{ scale: 0.98 }],
  },
  whatsappText: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '800',
    fontSize: 16,
    color: Palette.blanco,
  },
});
