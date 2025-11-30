import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
} from "../../services/api";
import TodoItem from "../../components/TodoItem";
import { COLORS, SIZES } from "../../utils/constants";
import { Ionicons } from "@expo/vector-icons";

export default function DashboardScreen() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const { logout, userToken } = useAuth();

  useEffect(() => {
    if (userToken) {
      loadTodos();
    }
  }, [userToken]);

  const loadTodos = async () => {
    try {
      const todosData = await getTodos();
      setTodos(todosData);
    } catch (error) {
      console.log("Error loading todos:", error);
      if (error.message.includes("401") || error.message.includes("token")) {
        // Token might be expired, the interceptor will handle logout
        Alert.alert("Session Expired", "Please login again");
      } else {
        Alert.alert("Error", "Failed to load todos");
      }
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTodos();
    setRefreshing(false);
  };

  const handleAddTodo = async () => {
    if (!newTodo.trim()) {
      Alert.alert("Error", "Please enter a task");
      return;
    }

    try {
      await createTodo(newTodo);
      setNewTodo("");
      await loadTodos();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to add todo");
    }
  };

  const handleToggleTodo = async (id, completed) => {
    try {
      await updateTodo(id, { completed: !completed });
      await loadTodos();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update todo");
    }
  };

  const handleDeleteTodo = async (id) => {
    Alert.alert("Delete Todo", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTodo(id);
            await loadTodos();
          } catch (error) {
            Alert.alert("Error", error.message || "Failed to delete todo");
          }
        },
      },
    ]);
  };

  // Don't render if no token (will be redirected by layout)
  if (!userToken) {
    return null;
  }

  const completedTodos = todos.filter((todo) => todo.completed);
  const pendingTodos = todos.filter((todo) => !todo.completed);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Tasks</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => router.push("/(app)/profile")}
          >
            <Ionicons name="person-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Ionicons name="log-out-outline" size={24} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.addSection}>
        <TextInput
          style={styles.input}
          placeholder="Add a new task..."
          value={newTodo}
          onChangeText={setNewTodo}
          onSubmitEditing={handleAddTodo}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddTodo}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={todos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TodoItem
            todo={item}
            onToggle={() => handleToggleTodo(item.id, item.completed)}
            onDelete={() => handleDeleteTodo(item.id)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No tasks yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Add a task above to get started!
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.stats}>
        <Text style={styles.statsText}>
          Total: {todos.length} | Completed: {completedTodos.length} | Pending:{" "}
          {pendingTodos.length}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    marginTop: 10,
  },
  title: {
    fontSize: SIZES.xl,
    fontWeight: "bold",
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
  },
  profileButton: {
    padding: 8,
  },
  logoutButton: {
    padding: 8,
  },
  addSection: {
    flexDirection: "row",
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginRight: 10,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    width: 50,
  },
  listContent: {
    flexGrow: 1,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: SIZES.large,
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: SIZES.medium,
    color: "#64748b",
    textAlign: "center",
  },
  stats: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  statsText: {
    textAlign: "center",
    color: "#64748b",
    fontSize: SIZES.small,
  },
});
