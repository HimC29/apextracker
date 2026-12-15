// Bottom tab navigator that registers the app's five tabs and applies the shared theme.
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../hooks/useTheme";
import { Colors } from "../../constants/Theme";

const tabBarIcon = (iconName) =>
    function TabBarIcon({ color, size }) {
        return <Ionicons name={iconName} size={size} color={color} />;
    };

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
                        tabBarIcon: tabBarIcon("home"),
                    }}
                />
                <Tabs.Screen
                    name="latest"
                    options={{
                        title: "Latest",
                        tabBarIcon: tabBarIcon("flag"),
                    }}
                />
                <Tabs.Screen
                    name="standings"
                    options={{
                        title: "Standings",
                        tabBarIcon: tabBarIcon("trophy"),
                    }}
                />
                <Tabs.Screen
                    name="calendar"
                    options={{
                        title: "Calendar",
                        tabBarIcon: tabBarIcon("calendar"),
                    }}
                />
                <Tabs.Screen
                    name="history"
                    options={{
                        title: "History",
                        tabBarIcon: tabBarIcon("time"),
                    }}
                />
            </Tabs>
        </>
    );
}
