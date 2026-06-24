import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';

import { colors, radius, type } from '../theme';

/** Small shared widgets: section header, streak chip, labelled field, stepper. */

export function SectionHeader({ title }: { title: string }) {
  return <Text style={[type.title3, { marginBottom: 12 }]}>{title}</Text>;
}

export function StreakChip({ days }: { days: number }) {
  return (
    <View style={chip.wrap}>
      <Ionicons name="flame" size={15} color={colors.green} />
      <Text style={chip.label}>
        {days} {days === 1 ? 'day' : 'days'} streak
      </Text>
    </View>
  );
}

const chip = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    backgroundColor: colors.greenSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  label: { color: colors.green, fontWeight: '600', fontSize: 14 },
});

interface FieldProps extends TextInputProps {
  label: string;
  containerStyle?: ViewStyle;
}

export function Field({ label, containerStyle, ...rest }: FieldProps) {
  return (
    <View style={containerStyle}>
      <Text style={[type.footnote, { marginBottom: 6, fontWeight: '600' }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textTertiary}
        style={field.input}
        {...rest}
      />
    </View>
  );
}

const field = StyleSheet.create({
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.control,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 17,
    color: colors.text,
  },
});

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={stepper.row}>
      <StepBtn icon="remove" disabled={value <= min} onPress={() => onChange(value - 1)} />
      <Text style={stepper.value}>
        {value} {label}
      </Text>
      <StepBtn icon="add" disabled={value >= max} onPress={() => onChange(value + 1)} />
    </View>
  );
}

function StepBtn({
  icon,
  disabled,
  onPress,
}: {
  icon: 'add' | 'remove';
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Ionicons.Button
      name={icon}
      size={15}
      color={disabled ? colors.textTertiary : colors.text}
      backgroundColor="rgba(255,255,255,0.10)"
      borderRadius={14}
      iconStyle={{ marginRight: 0 }}
      style={{ paddingHorizontal: 7, paddingVertical: 7 }}
      onPress={disabled ? undefined : onPress}
      underlayColor="rgba(255,255,255,0.2)"
    />
  );
}

const stepper = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  value: { color: colors.textSecondary, fontSize: 13, width: 64, textAlign: 'center' },
});

export function ChipRow({
  options,
  selected,
  onSelect,
}: {
  options: string[];
  selected: string | null;
  onSelect: (value: string) => void;
}) {
  return (
    <View style={chips.wrap}>
      {options.map((option) => {
        const active = option === selected;
        return (
          <Text
            key={option}
            onPress={() => onSelect(option)}
            style={[chips.chip, active && chips.active]}
          >
            {option}
          </Text>
        );
      })}
    </View>
  );
}

const chips = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '600',
    overflow: 'hidden',
  },
  active: {
    color: '#fff',
    backgroundColor: colors.primary,
  },
});
