// Text and TextInput used by every screen, so the font is set in one place.
// iPhone: Helvetica (built into iOS), the font of the web preview. Android: its system font (Roboto).
import React from 'react';
import { Platform, Text as RNText, TextInput as RNTextInput } from 'react-native';

export const FONT = Platform.OS === 'android' ? undefined : 'Helvetica';
const base = { fontFamily: FONT, includeFontPadding: false }; // includeFontPadding: no extra space above / below on Android

export const Text = ({ style, ...p }) => <RNText {...p} style={[base, style]} />;
export const TextInput = ({ style, ...p }) => <RNTextInput {...p} style={[base, style]} />; // React 19: ref is a normal prop
