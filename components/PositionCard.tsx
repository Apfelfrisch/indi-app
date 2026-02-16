import { StyleSheet, Text, View } from 'react-native';

interface PositionCardProps {
  symbol: string;
  strike: number;
  quantity: number;
}

export default function PositionCard({ symbol, strike, quantity }: PositionCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.symbol}>{symbol}</Text>
      <View style={styles.details}>
        <Text style={styles.label}>
          Strike: <Text style={styles.value}>${strike.toFixed(2)}</Text>
        </Text>
        <Text style={styles.label}>
          Quantity: <Text style={styles.quantity}>{quantity}</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#222222',
    borderColor: '#444444',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  symbol: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: '#AAAAAA',
    fontSize: 14,
  },
  value: {
    color: '#FFFFFF',
  },
  quantity: {
    color: '#FF5252',
    fontWeight: 'bold',
  },
});
