import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { refreshInterval, setRefreshInterval } from './index';

const INTERVAL_OPTIONS = [
  { label: '15s', value: 15 },
  { label: '30s', value: 30 },
  { label: '60s', value: 60 },
  { label: 'Off', value: 0 },
];

export default function SettingsScreen() {
  const [selected, setSelected] = useState(refreshInterval);

  const handleSelect = (value: number) => {
    setSelected(value);
    setRefreshInterval(value);
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Auto-Refresh Interval</Text>
        <Text style={styles.sectionDescription}>
          How often the dashboard fetches new data from Google Drive.
        </Text>
        <View style={styles.optionsRow}>
          {INTERVAL_OPTIONS.map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.optionButton,
                selected === option.value && styles.optionButtonActive,
              ]}
              onPress={() => handleSelect(option.value)}>
              <Text
                style={[
                  styles.optionText,
                  selected === option.value && styles.optionTextActive,
                ]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.currentValue}>
          Current: {selected > 0 ? `Every ${selected} seconds` : 'Disabled'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 16,
  },
  section: {
    backgroundColor: '#222222',
    borderColor: '#444444',
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sectionDescription: {
    color: '#AAAAAA',
    fontSize: 14,
    marginBottom: 20,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  optionButton: {
    flex: 1,
    backgroundColor: '#333333',
    borderColor: '#444444',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  optionButtonActive: {
    backgroundColor: '#1B3A1B',
    borderColor: '#4CAF50',
  },
  optionText: {
    color: '#AAAAAA',
    fontSize: 16,
    fontWeight: '600',
  },
  optionTextActive: {
    color: '#4CAF50',
  },
  currentValue: {
    color: '#AAAAAA',
    fontSize: 13,
    textAlign: 'center',
  },
});
