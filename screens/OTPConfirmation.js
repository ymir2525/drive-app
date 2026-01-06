import { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Image,
} from 'react-native';

export default function OTPConfirmation({
  phoneNumber,
  onConfirm,
  onResend,
  onBack,
  // new controls
  sentAt,
  expirySeconds = 300,     // 5 minutes
  resendCooldownSeconds = 300, // 5 minutes (anti-spam)
  maxAttempts = 5,
}) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [attemptsLeft, setAttemptsLeft] = useState(maxAttempts);

  // Track when the OTP was last sent (for expiry + resend cooldown).
  const [sentAtMs, setSentAtMs] = useState(() => (typeof sentAt === 'number' ? sentAt : Date.now()));

  const inputsRef = useRef([]);

  // Keep sentAtMs in sync if parent updates it.
  useEffect(() => {
    if (typeof sentAt === 'number') setSentAtMs(sentAt);
  }, [sentAt]);

  // Tick every second so UI updates smoothly.
  const [nowTick, setNowTick] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const secondsSinceSent = useMemo(
    () => Math.floor((nowTick - sentAtMs) / 1000),
    [nowTick, sentAtMs]
  );

  const expiryRemaining = Math.max(0, expirySeconds - secondsSinceSent);
  const resendRemaining = Math.max(0, resendCooldownSeconds - secondsSinceSent);

  const isExpired = expiryRemaining === 0;
  const canResend = resendRemaining === 0 && !isResending;
  const canSubmit = !isExpired && attemptsLeft > 0 && otp.every((d) => d !== '') && !isSubmitting;

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    if (isExpired || attemptsLeft <= 0) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    if (value && index < otp.length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index, key) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    if (isExpired) {
      setError('OTP expired. Please wait and resend the code.');
      return;
    }
    if (attemptsLeft <= 0) {
      setError('Too many attempts. Please wait and resend the code.');
      return;
    }
    if (!otp.every((d) => d !== '')) {
      setError('Please enter a valid OTP');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const res = await Promise.resolve(onConfirm?.(otp.join('')));

      if (res?.ok) return;

      // Only decrement attempts for invalid OTP attempts
      if (res?.kind === 'invalid_otp' || res?.kind === 'wrong_code') {
        setAttemptsLeft((v) => {
          const next = Math.max(0, v - 1);
          return next;
        });

        setOtp(['', '', '', '', '', '']);
        inputsRef.current[0]?.focus();

        setError(
          res?.message ||
            `Wrong OTP. Attempts left: ${Math.max(0, attemptsLeft - 1)}`
        );
        return;
      }

      setError(res?.message || 'Verification failed. Try again.');
    } catch (e) {
      setError(e?.message || 'Verification failed. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    try {
      setIsResending(true);
      setError('');

      const res = await Promise.resolve(onResend?.());
      if (res?.ok === false) {
        setError(res?.message || 'Failed to resend code. Try again.');
        return;
      }

      setOtp(['', '', '', '', '', '']);
      setAttemptsLeft(maxAttempts);
      setSentAtMs(Date.now());
      inputsRef.current[0]?.focus();
    } catch (e) {
      setError(e?.message || 'Failed to resend code. Try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconWrapper}>
          <View style={styles.iconCircle}>
            <Image
              source={require('../assets/otp-clock.png')}
              style={styles.iconImage}
              resizeMode="contain"
            />
          </View>
        </View>

        <Text style={styles.title}>Almost there!</Text>
        <Text style={styles.subtitle}>
          Enter the verification code sent to {phoneNumber}
        </Text>

        <Text style={[styles.timer, isExpired && styles.expired]}>
          {isExpired ? 'Code expired' : `Code expires in ${formatTime(expiryRemaining)}`}
        </Text>

        <Text style={styles.attempts}>
          Attempts left: {attemptsLeft} / {maxAttempts}
        </Text>

        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputsRef.current[index] = ref)}
              style={[
                styles.otpInput,
                (isExpired || attemptsLeft <= 0) && styles.disabledInput,
              ]}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              editable={!isExpired && attemptsLeft > 0}
              onChangeText={(value) => handleChange(index, value)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(index, nativeEvent.key)
              }
            />
          ))}
        </View>

        {error !== '' && <Text style={styles.error}>{error}</Text>}

        <Pressable
          style={[styles.primaryButton, !canSubmit && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={!canSubmit}
        >
          <Text style={styles.primaryText}>
            {isSubmitting ? 'Checking...' : 'Continue'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.outlineButton, !canResend && styles.disabledButton]}
          onPress={handleResend}
          disabled={!canResend}
        >
          <Text style={styles.outlineText}>
            {isResending
              ? 'Sending...'
              : canResend
              ? 'Resend Code'
              : `Resend available in ${formatTime(resendRemaining)}`}
          </Text>
        </Pressable>

        {onBack && (
          <Pressable style={styles.backButton} onPress={onBack}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24, paddingTop: 40, paddingBottom: 32 },
  content: { flex: 1 },
  iconWrapper: { alignItems: 'center', marginVertical: 40 },
  iconCircle: { width: 200, height: 200, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  iconImage: { width: 200, height: 200, tintColor: '#1E3A8A' },
  title: { fontSize: 24, fontWeight: '600', color: '#111827', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#6B7280', marginBottom: 8, textAlign: 'center', paddingHorizontal: 16 },
  timer: { textAlign: 'center', fontSize: 14, color: '#1E3A8A', marginBottom: 8 },
  attempts: { textAlign: 'center', fontSize: 13, color: '#6B7280', marginBottom: 24 },
  expired: { color: '#DC2626' },
  otpRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 24 },
  otpInput: { width: 56, height: 56, borderWidth: 2, borderColor: '#D1D5DB', borderRadius: 8, textAlign: 'center', fontSize: 22, marginHorizontal: 6, backgroundColor: '#F9FAFB' },
  disabledInput: { backgroundColor: '#E5E7EB' },
  error: { color: '#DC2626', fontSize: 14, marginBottom: 12, textAlign: 'center' },
  primaryButton: { height: 48, backgroundColor: '#1E3A8A', borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  disabledButton: { opacity: 0.5 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  outlineButton: { height: 48, borderWidth: 1, borderColor: '#1E3A8A', borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  outlineText: { color: '#1E3A8A', fontSize: 16, fontWeight: '500' },
  backButton: { height: 48, borderWidth: 1, borderColor: '#111827', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 16, color: '#111827' },
});
