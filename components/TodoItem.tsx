import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../utils/constants";

export default function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <View style={[styles.container, todo.completed && styles.completed]}>
      <TouchableOpacity style={styles.checkbox} onPress={onToggle}>
        <Ionicons
          name={todo.completed ? "checkmark-circle" : "ellipse-outline"}
          size={24}
          color={todo.completed ? COLORS.success : "#64748b"}
        />
      </TouchableOpacity>

      <Text style={[styles.title, todo.completed && styles.completedTitle]}>
        {todo.title}
      </Text>

      <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
        <Ionicons name="trash-outline" size={20} color={COLORS.error} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  completed: {
    backgroundColor: "#f8fafc",
    borderColor: "#e2e8f0",
  },
  checkbox: {
    marginRight: 12,
  },
  title: {
    flex: 1,
    fontSize: SIZES.medium,
    color: COLORS.text,
  },
  completedTitle: {
    textDecorationLine: "line-through",
    color: "#64748b",
  },
  deleteButton: {
    padding: 4,
  },
});
