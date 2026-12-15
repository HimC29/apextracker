// Bottom tab navigator that registers the app's five tabs and applies the shared theme.
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../hooks/useTheme";
import { Colors } from "../../constants/Theme";

export default function TabsLayout() {
    const theme = useTheme();

    return (
        <>
            <StatusBar style="auto" />
            <Tabs
                screenOptions={{
                    sceneStyle: {
                        backgroundColor: theme.background,
                    },
                    headerStyle: {
                        backgroundColor: Colors.primary,
                    },
                    // Header uses the brand red, so force white content for contrast.
                    headerTintColor: "#FFFFFF",
                    headerTitleStyle: {
                        fontWeight: "700",
                    },
                    headerShadowVisible: false,
                    tabBarStyle: {
                        backgroundColor: theme.navBackground,
                        borderTopColor: theme.uiBackground,
                        borderTopWidth: 1,
                    },
                    tabBarActiveTintColor: theme.iconColorFocused,
                    tabBarInactiveTintColor: theme.iconColor,
                }}
            >
                <Tabs.Screen
                    name="index"
                    options={{
                        title: "Home",
                        headerShown: false,
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="home" size={size} color={color} />
                        ),
                    }}
                />
                <Tabs.Screen
                    name="latest"
                    options={{
                        title: "Latest",
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="flag" size={size} color={color} />
                        ),
                    }}
                />
                <Tabs.Screen
                    name="standings"
                    options={{
                        title: "Standings",
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="trophy" size={size} color={color} />
                        ),
                    }}
                />
                <Tabs.Screen
                    name="calendar"
                    options={{
                        title: "Calendar",
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons
                                name="calendar"
                                size={size}
                                color={color}
                            />
                        ),
                    }}
                />
                <Tabs.Screen
                    name="history"
                    options={{
                        title: "History",
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="time" size={size} color={color} />
                        ),
                    }}
                />
            </Tabs>
        </>
    );
}
