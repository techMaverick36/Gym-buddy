import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SectionHeader, StreakChip } from "@/components/Bits";
import { Button } from "@/components/Button";
import { CoachCard } from "@/components/CoachCard";
import { GlassCard } from "@/components/GlassCard";
import { coachLine, dashboardTrigger } from "@/data/coach";
import { programCatalogue } from "@/data/programs";
import { resolvePlan, todayWeekday, WEEKDAYS } from "@/logic/schedule";
import { useProfileStore } from "@/stores/profile";
import { useProgramStore } from "@/stores/program";
import { useSessionStore } from "@/stores/session";
import { colors, spacing, TAB_BAR_CLEARANCE, type } from "@/theme";
import { dayKey, todayKey } from "@/types";

const timeGreeting = () => {
	const hour = new Date().getHours();
	if (hour < 12) return "morning";
	if (hour < 17) return "afternoon";
	return "evening";
};

/** Home — greeting, streak, today's workout, coach message, weekly summary. */
export default function Home() {
	const router = useRouter();
	const profile = useProfileStore((s) => s.profile);
	const schedule = useProgramStore((s) => s.schedule);
	const customPlans = useProgramStore((s) => s.customPlans);
	const setTodayPlan = useProgramStore((s) => s.setTodayPlan);
	const session = useSessionStore((s) => s.session);
	const pruneStaleSession = useSessionStore((s) => s.pruneStaleSession);
	const streak = useSessionStore((s) => s.streak);
	const history = useSessionStore((s) => s.history);
	const completedToday = useSessionStore((s) => s.completedToday);

	const firstName = profile?.name?.split(" ")[0] ?? "Athlete";

	// Drop a workout left in progress from a previous day.
	useEffect(() => {
		pruneStaleSession();
	}, [pruneStaleSession]);

	// A workout paused earlier today (with logged sets) can be resumed —
	// sets/kg/checkmarks are restored.
	const resumable =
		!!session &&
		dayKey(session.startedAt) === todayKey() &&
		session.exercises.length > 0;

	// Today's workout comes from the weekly schedule — the plan assigned to
	// today's weekday recurs every week (not random / most-recent).
	const today = todayWeekday();
	const todaysPlan = resolvePlan(schedule[today], customPlans);

	const openToday = () => {
		if (resumable) {
			// Resume — keep todayPlan as-is so the prescription matches the session.
			router.push("/workout/active");
		} else if (todaysPlan) {
			setTodayPlan(todaysPlan);
			router.push("/workout/active");
		} else {
			router.push(`/train/new-workout?day=${today}`);
		}
	};

	// One coach line per visit — not a new one on every keystroke elsewhere.
	const coachMessage = useMemo(
		() => coachLine(dashboardTrigger(streak, completedToday())),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[streak.current, streak.lastWorkoutDate],
	);

	const week = useMemo(() => {
		const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
		const recent = history.filter(
			(h) => h.completedAt && new Date(h.completedAt).getTime() >= weekAgo,
		);
		return {
			workouts: recent.length,
			sets: recent.reduce(
				(n, h) => n + h.exercises.reduce((m, e) => m + e.sets.length, 0),
				0,
			),
			minutes: Math.round(
				recent.reduce((n, h) => n + h.durationSeconds, 0) / 60,
			),
		};
	}, [history]);

	return (
		<SafeAreaView style={styles.safe} edges={["top"]}>
			<ScrollView
				contentContainerStyle={{
					padding: spacing.xl,
					paddingBottom: TAB_BAR_CLEARANCE,
				}}
				showsVerticalScrollIndicator={false}
			>
				{/* ── Greeting ── */}
				<Text style={type.subhead}>Good {timeGreeting()},</Text>
				<Text style={[type.largeTitle, { marginBottom: spacing.xl }]}>
					{firstName}
				</Text>
			
				{/* ── Streak ── */}
				<GlassCard>
					<View style={styles.streakRow}>
						<View style={styles.flame}>
							<Ionicons name="flame" size={24} color={colors.green} />
						</View>
						<View style={{ flex: 1 }}>
							<Text style={type.footnote}>Current streak</Text>
							<Text style={[type.headline, { marginTop: 2 }]}>
								{streak.current === 0
									? "Start your streak today"
									: `${streak.current} ${streak.current === 1 ? "day" : "days"} in a row`}
							</Text>
						</View>
						<StreakChip days={streak.current} />
					</View>
				</GlassCard>
        	{/* ── Coach ── */}
				<View style={{ marginTop: spacing.xl }}>
					<CoachCard message={coachMessage} />
				</View>

				{/* ── Today's workout (from the weekly schedule) ── */}
				<GlassCard padding={0} style={{ marginTop: spacing.lg }} onPress={openToday}>
					<LinearGradient
						colors={["rgba(0, 229, 255, 0.30)", "rgba(0, 229, 255, 0.02)"]}
						start={{ x: 0, y: 0 }}
						end={{ x: 1, y: 1 }}
						style={styles.heroTop}
					>
						<Text style={type.footnote}>
							{resumable ? "Workout in progress" : `${WEEKDAYS[today]}'s workout`}
						</Text>
						<Text style={[type.title2, { marginTop: 4 }]}>
							{resumable
								? (session?.planName ?? "Resume workout")
								: (todaysPlan?.name ?? "Rest day — tap to plan one")}
						</Text>
					</LinearGradient>
					<View style={styles.heroBottom}>
						{resumable ? (
							<Meta icon="play" label="Resume — pick up where you left off" />
						) : todaysPlan ? (
							<>
								<Meta
									icon="barbell-outline"
									label={`${todaysPlan.exercises.length} exercises`}
								/>
								<Meta icon="play" label="Start now" />
							</>
						) : (
							<Meta icon="calendar-outline" label={`Set up ${WEEKDAYS[today]}`} />
						)}
						<View style={{ flex: 1 }} />
						<Ionicons
							name="chevron-forward"
							size={16}
							color={colors.textTertiary}
						/>
					</View>
				</GlassCard>

				<Button
					label="Quick start workout"
					icon="play"
					style={{ marginTop: spacing.lg }}
					onPress={() => router.push("/train/build")}
				/>

				{/* ── This week ── */}
				<View style={{ marginTop: spacing.xxl }}>
					<SectionHeader title="This week" />
					<GlassCard>
						<View style={styles.statsRow}>
							<Stat value={week.workouts} label="Workouts" />
							<View style={styles.statDivider} />
							<Stat value={week.sets} label="Sets" />
							<View style={styles.statDivider} />
							<Stat value={week.minutes} label="Minutes" />
						</View>
					</GlassCard>
				</View>

				{/* ── Famous programs rail ── */}
				<View style={{ marginTop: spacing.xxl }}>
					<SectionHeader title="Programs" />
					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						contentContainerStyle={{ gap: 12, paddingRight: spacing.xl }}
					>
						{programCatalogue
							.filter((p) => p.author)
							.map((program) => (
								<View key={program.id} style={styles.programCard}>
									<GlassCard onPress={() => router.push("/train/plans")}>
										<Text
											style={[type.headline, { fontSize: 16 }]}
											numberOfLines={2}
										>
											{program.name}
										</Text>
										<Text
											style={[
												type.caption,
												{ color: colors.primary, marginTop: 4 },
											]}
											numberOfLines={1}
										>
											{program.author}
										</Text>
										<View style={styles.programMeta}>
											<Ionicons
												name="barbell-outline"
												size={13}
												color={colors.textSecondary}
											/>
											<Text style={type.caption}>
												{program.exercises.length} exercises
												{program.weeks ? ` · ${program.weeks} wks` : ""}
											</Text>
										</View>
									</GlassCard>
								</View>
							))}
					</ScrollView>
				</View>
			</ScrollView>
		</SafeAreaView>
	);
}

function Meta({
	icon,
	label,
}: {
	icon: keyof typeof Ionicons.glyphMap;
	label: string;
}) {
	return (
		<View style={styles.meta}>
			<Ionicons name={icon} size={16} color={colors.textSecondary} />
			<Text style={type.subhead}>{label}</Text>
		</View>
	);
}

function Stat({ value, label }: { value: number; label: string }) {
	return (
		<View style={{ flex: 1, alignItems: "center" }}>
			<Text style={type.title2}>{value}</Text>
			<Text style={[type.footnote, { marginTop: 2 }]}>{label}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	safe: { flex: 1, backgroundColor: colors.bg },
	streakRow: { flexDirection: "row", alignItems: "center", gap: 14 },
	flame: {
		width: 48,
		height: 48,
		borderRadius: 24,
		backgroundColor: colors.greenSoft,
		alignItems: "center",
		justifyContent: "center",
	},
	heroTop: { padding: spacing.xl },
	heroBottom: {
		flexDirection: "row",
		alignItems: "center",
		gap: 18,
		padding: spacing.xl,
		paddingTop: spacing.lg,
	},
	meta: { flexDirection: "row", alignItems: "center", gap: 6 },
	statsRow: { flexDirection: "row", alignItems: "center" },
	statDivider: {
		width: StyleSheet.hairlineWidth,
		height: 36,
		backgroundColor: colors.hairline,
	},
	programCard: { width: 190 },
	programMeta: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
		marginTop: spacing.md,
	},
});
