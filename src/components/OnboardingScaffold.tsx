import React from "react";
import {
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, spacing, type } from "../theme";
import { Button } from "./Button";

interface Props {
	step: number;
	totalSteps?: number;
	title: string;
	subtitle: string;
	canContinue?: boolean;
	onContinue: () => void;
	continueLabel?: string;
	children: React.ReactNode;
}

/** Shared chrome for the 6-step onboarding flow: progress dots, copy, CTA. */
export function OnboardingScaffold({
	step,
	totalSteps = 6,
	title,
	subtitle,
	canContinue = true,
	onContinue,
	continueLabel = "Continue",
	children,
}: Props) {
	return (
		<SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : undefined}
				style={{ flex: 1 }}
			>
				<View style={styles.dots}>
					{Array.from({ length: totalSteps }, (_, i) => (
						<View key={i} style={[styles.dot, i < step && styles.dotActive]} />
					))}
				</View>
				<ScrollView
					contentContainerStyle={styles.content}
					keyboardShouldPersistTaps="handled"
				>
					<Text style={type.title1}>{title}</Text>
					<Text style={[type.subhead, { marginTop: 6, marginBottom: 28 }]}>
						{subtitle}
					</Text>
					{children}
				</ScrollView>
				<View style={styles.footer}>
					<Button
						label={continueLabel}
						onPress={canContinue ? onContinue : undefined}
					/>
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safe: { flex: 1, backgroundColor: colors.bg },
	dots: {
		flexDirection: "row",
		gap: 6,
		paddingHorizontal: spacing.xl,
		paddingTop: spacing.md,
	},
	dot: {
		flex: 1,
		height: 4,
		borderRadius: 2,
		backgroundColor: "rgba(255,255,255,0.14)",
	},
	dotActive: { backgroundColor: colors.primary },
	content: { padding: spacing.xl, paddingTop: spacing.xxl },
	footer: { padding: spacing.xl, paddingTop: 0 },
});
