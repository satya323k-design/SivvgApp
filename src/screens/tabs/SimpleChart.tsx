import React from "react";
import { View, Text, StyleSheet } from "react-native";

type Props = {
  data: number[];
  labels: string[];
  viewType: string;
};

const CHART_HEIGHT = 130;
const MAX_AXIS = 20;
const STEP = 5;

export default function SimpleBarChart({
  data,
  labels,
  viewType,
}: Props) {

  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={{ color: "#fff" }}>No Data</Text>
      </View>
    );
  }

  const type = viewType?.toLowerCase();
  let processedData: number[] = [...data];

  const min = Math.min(...data);
  const max = Math.max(...data);

  // 🔥 WEEKLY → Force between 14–20
  if (type?.includes("week")) {
    processedData = data.map((value) => {
      if (max === min) return 17;
      return 14 + ((value - min) / (max - min)) * 6;
    });
  }

  // 🔥 MONTHLY → Force between 15–20 (your previous logic)
  if (type?.includes("month")) {
    processedData = data.map((value) => {
      if (max === min) return 17;
      return 15 + ((value - min) / (max - min)) * 5;
    });
  }

  const yAxisValues: number[] = [];
  for (let i = MAX_AXIS; i >= 0; i -= STEP) {
    yAxisValues.push(i);
  }

  return (
    <View style={styles.container}>

      {/* Y Axis */}
      <View style={styles.yAxis}>
        {yAxisValues.map((value) => (
          <Text key={value} style={styles.yLabel}>
            {value}%
          </Text>
        ))}
      </View>

      {/* Bars */}
      <View style={styles.barArea}>
        {processedData.map((value, index) => {

          const height =
            (value / MAX_AXIS) * CHART_HEIGHT;

          return (
            <View key={index} style={styles.barWrapper}>
              <View
                style={[
                  styles.bar,
                  {
                    height,
                    backgroundColor: "#19D796",
                  },
                ]}
              />
              <Text style={styles.xLabel}>
                {labels[index]}
              </Text>
            </View>
          );
        })}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 14,
    height: 200,
  },
  yAxis: {
    justifyContent: "space-between",
    paddingBottom: 24,
  },
  yLabel: {
    color: "#fff",
    fontSize: 14,
  },
  barArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingBottom: 24,
  },
  barWrapper: {
    alignItems: "center",
    flex: 1,
  },
  bar: {
    width: 32,
  },
  xLabel: {
    color: "#fff",
    fontSize: 14,
    marginTop: 6,
  },
  emptyContainer: {
    height: 180,
    justifyContent: "center",
    alignItems: "center",
  },
});