import { Stack } from "expo-router";
import { F1Provider } from "../context/F1Context";

export default function RootLayout() {
    return (
		<F1Provider>
			<Stack screenOptions={{ headerShown: false }} />
		</F1Provider>
	);
}