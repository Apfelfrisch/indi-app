import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import Papa from "papaparse";

import PositionCard from "@/components/PositionCard";

const FILE_ID = "1SMcO_oBYCnD8-659YDW02wwBv83ikGja";
const CSV_URL = `https://docs.google.com/uc?export=download&id=${FILE_ID}`;

interface Position {
  symbol: string;
  strike: number;
  quantity: number;
}

interface CsvRow {
  "Put/Call": string;
  Quantity: string;
  Strike: string;
  Symbol: string;
  [key: string]: string;
}

// Shared state for refresh interval (simple module-level sharing with Settings)
export let refreshInterval = 30;
export function setRefreshInterval(val: number) {
  refreshInterval = val;
}

export default function DashboardScreen() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [exposure, setExposure] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await fetch(CSV_URL);
      const csvText = await response.text();

      console.log(csvText);

      const parsed = Papa.parse<CsvRow>(csvText, {
        header: true,
        skipEmptyLines: true,
      });

      const shortPuts = parsed.data
        .filter(
          (row) => row["Put/Call"] === "P" && parseFloat(row.Quantity) < 0,
        )
        .map((row) => ({
          symbol: row.Symbol,
          strike: parseFloat(row.Strike),
          quantity: parseFloat(row.Quantity),
        }));

      const totalExposure = shortPuts.reduce(
        (sum, pos) => sum + pos.strike * 100 * Math.abs(pos.quantity),
        0,
      );

      setPositions(shortPuts);
      setExposure(totalExposure);
      setError(null);
      setLastRefresh(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial fetch + auto-refresh
  useEffect(() => {
    fetchData();

    const startInterval = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (refreshInterval > 0) {
        intervalRef.current = setInterval(
          () => fetchData(),
          refreshInterval * 1000,
        );
      }
    };

    startInterval();
    // Re-check interval every second to pick up settings changes
    const checkInterval = setInterval(startInterval, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      clearInterval(checkInterval);
    };
  }, [fetchData]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading positions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={positions}
        keyExtractor={(item, index) => `${item.symbol}-${item.strike}-${index}`}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchData(true)}
            tintColor="#4CAF50"
            colors={["#4CAF50"]}
          />
        }
        ListHeaderComponent={
          <View>
            {error && (
              <View style={styles.errorCard}>
                <Text style={styles.errorText}>Error: {error}</Text>
              </View>
            )}

            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total Exposure</Text>
              <Text style={styles.exposureValue}>
                $
                {exposure.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </Text>
              <Text style={styles.positionCount}>
                {positions.length} open position
                {positions.length !== 1 ? "s" : ""}
              </Text>
              {lastRefresh && (
                <Text style={styles.lastRefresh}>
                  Last updated: {lastRefresh.toLocaleTimeString()}
                </Text>
              )}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Short Put Positions</Text>
              <Pressable
                onPress={() => fetchData(true)}
                style={styles.refreshButton}
              >
                <FontAwesome name="refresh" size={16} color="#4CAF50" />
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <PositionCard
            symbol={item.symbol}
            strike={item.strike}
            quantity={item.quantity}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No short put positions found.</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  centered: {
    flex: 1,
    backgroundColor: "#121212",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#AAAAAA",
    marginTop: 12,
    fontSize: 16,
  },
  listContent: {
    padding: 16,
  },
  summaryCard: {
    backgroundColor: "#222222",
    borderColor: "#444444",
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: "center",
  },
  summaryLabel: {
    color: "#AAAAAA",
    fontSize: 14,
    marginBottom: 4,
  },
  exposureValue: {
    color: "#4CAF50",
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 8,
  },
  positionCount: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  lastRefresh: {
    color: "#AAAAAA",
    fontSize: 12,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  refreshButton: {
    padding: 8,
  },
  errorCard: {
    backgroundColor: "#331111",
    borderColor: "#FF5252",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  errorText: {
    color: "#FF5252",
    fontSize: 14,
  },
  emptyCard: {
    backgroundColor: "#222222",
    borderColor: "#444444",
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    color: "#AAAAAA",
    fontSize: 14,
  },
});
