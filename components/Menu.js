import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons, Feather, AntDesign } from '@expo/vector-icons';

import AccountSettings from './AccountSettings';
import About from './About';
import PrivacyPolicy from './PrivacyPolicy';
import TermsOfService from './TermsOfService';

import { useTheme } from '../theme/ThemeContext';

export default function Menu({
  onNavigate,
  onSwitchToDriver,
  onSwitchToEmergencyContact,
  handleLogout,
  userName = 'Teddy Dela Cruz',
  userPhone = '+63 912 345 6789',
}) {
  const { mode, toggleMode, colors } = useTheme();
  const darkMode = mode === 'dark';

  const [isEmergencyContactMode, setIsEmergencyContactMode] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showEmergencyConfirm, setShowEmergencyConfirm] = useState(false);
  const [pendingEmergencyValue, setPendingEmergencyValue] = useState(false);

  const handleEmergencyContactToggle = (value) => {
    setPendingEmergencyValue(value);
    setShowEmergencyConfirm(true);
  };

  const confirmEmergencySwitch = () => {
    setShowEmergencyConfirm(false);
    setIsEmergencyContactMode(pendingEmergencyValue);

    if (pendingEmergencyValue) {
      onSwitchToEmergencyContact && onSwitchToEmergencyContact();
    } else {
      onSwitchToDriver && onSwitchToDriver();
    }
  };

  const cancelEmergencySwitch = () => {
    setShowEmergencyConfirm(false);
    setPendingEmergencyValue(isEmergencyContactMode);
  };

  const theme = {
    background: colors.background,
    cardBackground: darkMode ? '#374151' : '#1E40AF',
    toggleBackground: darkMode ? '#4B5563' : '#F3F4F6',
    toggleIconBackground: darkMode ? '#2563EB' : '#DBEAFE',
    textPrimary: colors.text,
    textSecondary: colors.subtext,
    iconColor: '#2563EB',
    navActiveBackground: '#3B82F6',
    navActiveText: 'white',
    navInactiveText: darkMode ? '#D1D5DB' : '#3B82F6',
    navBackground: darkMode ? '#111827' : 'white',
    borderColor: darkMode ? '#4B5563' : '#F3F4F6',
    modalBg: darkMode ? '#1F2937' : 'white',
    modalText: darkMode ? '#E5E7EB' : '#374151',
    modalTitle: darkMode ? 'white' : '#111827',
  };

  const menuItems = [
    {
      icon: <Ionicons name="notifications" size={20} color={darkMode ? 'white' : '#2563EB'} />,
      label: 'Quick Alerts',
      action: () => {},
    },
    {
      icon: <Ionicons name="moon" size={20} color={darkMode ? 'white' : '#2563EB'} />,
      label: 'Dark Mode',
      action: toggleMode,
      isSwitch: true,
      switchValue: darkMode,
    },
    {
      icon: <Ionicons name="shield" size={20} color={darkMode ? 'white' : '#2563EB'} />,
      label: 'Privacy Policy',
      action: () => setShowPrivacyPolicy(true),
    },
    {
      icon: <Feather name="file-text" size={20} color={darkMode ? 'white' : '#2563EB'} />,
      label: 'Terms of Service',
      action: () => setShowTerms(true),
    },
    {
      icon: <Feather name="info" size={20} color={darkMode ? 'white' : '#2563EB'} />,
      label: 'About',
      action: () => setShowAbout(true),
    },
    {
      icon: <Feather name="log-out" size={20} color="#DC2626" />,
      label: 'Log Out',
      action: () => setShowLogoutConfirm(true),
    },
  ];

  if (showAccountSettings) {
    return (
      <AccountSettings
        userName={userName}
        userPhone={userPhone}
        onBack={() => setShowAccountSettings(false)}
        darkMode={darkMode}
      />
    );
  }

  if (showAbout) return <About onBack={() => setShowAbout(false)} darkMode={darkMode} />;
  if (showPrivacyPolicy) return <PrivacyPolicy onBack={() => setShowPrivacyPolicy(false)} darkMode={darkMode} />;
  if (showTerms) return <TermsOfService onBack={() => setShowTerms(false)} darkMode={darkMode} />;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <TouchableOpacity
        style={[styles.profileCard, { backgroundColor: theme.cardBackground }]}
        onPress={() => setShowAccountSettings(true)}
      >
        <View style={[styles.avatar, { backgroundColor: theme.iconColor }]}>
          <Ionicons name="person" size={32} color="white" />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.userName, { color: 'white' }]}>{userName}</Text>
          <Text style={[styles.userPhone, { color: 'white' }]}>{userPhone}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="white" />
      </TouchableOpacity>

      <ScrollView style={{ flex: 1 }}>
        <View style={styles.toggleContainer}>
          <Text style={[styles.toggleTitle, { color: theme.textPrimary }]}>Mode</Text>

          <View
            style={[
              styles.toggleItem,
              { backgroundColor: theme.toggleBackground, borderColor: theme.borderColor, borderWidth: 1 },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[styles.toggleIcon, { backgroundColor: theme.toggleIconBackground }]}>
                <AntDesign name="user-switch" size={20} color={darkMode ? 'white' : '#2563EB'} />
              </View>

              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.toggleLabel, { color: theme.textPrimary }]}>
                  Emergency Contact Person
                </Text>
                <Text style={[styles.toggleSubLabel, { color: theme.textSecondary }]}>
                  Switch to monitor connected drivers
                </Text>
              </View>
            </View>

            {/* keep switch disabled but clickable via wrapper */}
            <TouchableOpacity onPress={() => handleEmergencyContactToggle(!isEmergencyContactMode)}>
              <Switch
                value={isEmergencyContactMode}
                disabled
                trackColor={{ false: '#D1D5DB', true: '#2563EB' }}
                thumbColor="white"
              />
            </TouchableOpacity>
          </View>
        </View>

        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.menuItem, { borderColor: theme.borderColor }]}
            onPress={item.action}
          >
            <View style={styles.menuItemLeft}>
              {item.icon}
              <Text style={[styles.menuLabel, { color: theme.textPrimary }]}>{item.label}</Text>
            </View>

            {item.isSwitch ? (
              <Switch
                value={item.switchValue}
                onValueChange={item.action}
                trackColor={{ false: '#D1D5DB', true: '#2563EB' }}
                thumbColor="white"
              />
            ) : (
              <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={[styles.navbar, { backgroundColor: theme.navBackground }]}>
        <NavItem icon="home" label="Home" onPress={() => onNavigate('dashboard')} active={false} theme={theme} />
        <NavItem icon="clock" label="History" onPress={() => onNavigate('history')} active={false} theme={theme} />
        <NavItem icon="map-pin" label="Location" onPress={() => onNavigate('location')} active={false} theme={theme} />
        <NavItem icon="users" label="Contacts" onPress={() => onNavigate('contacts')} active={false} theme={theme} />
        <NavItem icon="menu" label="Menu" onPress={() => onNavigate('menu')} active theme={theme} />
      </View>

      {/* Emergency confirm */}
      <Modal transparent visible={showEmergencyConfirm} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.modalBg }]}>
            <Text style={[styles.modalTitle, { color: theme.modalTitle }]}>Switch Mode?</Text>
            <Text style={[styles.modalText, { color: theme.modalText }]}>
              {pendingEmergencyValue ? 'Switch to Emergency Contact mode?' : 'Switch back to Driver mode?'}
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={[
                  styles.modalButton,
                  { backgroundColor: darkMode ? '#374151' : '#E5E7EB' },
                ]}
                onPress={cancelEmergencySwitch}
              >
                <Text style={[styles.cancelText, { color: theme.modalTitle }]}>Cancel</Text>
              </Pressable>

              <Pressable style={[styles.modalButton, styles.confirmButton]} onPress={confirmEmergencySwitch}>
                <Text style={styles.confirmText}>Confirm</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout confirm */}
      <Modal transparent visible={showLogoutConfirm} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.modalBg }]}>
            <Text style={[styles.modalTitle, { color: theme.modalTitle }]}>Log Out</Text>
            <Text style={[styles.modalText, { color: theme.modalText }]}>
              Are you sure you want to log out?
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={[
                  styles.modalButton,
                  { backgroundColor: darkMode ? '#374151' : '#E5E7EB' },
                ]}
                onPress={() => setShowLogoutConfirm(false)}
              >
                <Text style={[styles.cancelText, { color: theme.modalTitle }]}>Cancel</Text>
              </Pressable>

              <Pressable
                style={[styles.modalButton, styles.confirmButton]}
                onPress={() => {
                  setShowLogoutConfirm(false);
                  handleLogout && handleLogout();
                }}
              >
                <Text style={styles.confirmText}>Log Out</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function NavItem({ icon, label, onPress, active, theme }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={active} style={{ alignItems: 'center' }}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: active ? theme.navActiveBackground : theme.navBackground,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Feather name={icon} size={18} color={active ? theme.navActiveText : theme.navInactiveText} />
      </View>
      <Text style={{ color: theme.navInactiveText, fontSize: 12, marginTop: 4 }}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    margin: 16,
    borderRadius: 12,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { fontSize: 18, fontWeight: 'bold' },
  userPhone: { fontSize: 14, opacity: 0.9 },

  toggleContainer: { paddingHorizontal: 16, marginBottom: 24 },
  toggleTitle: { fontSize: 14, marginBottom: 8, fontWeight: 'bold' },
  toggleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  toggleIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleLabel: { fontSize: 14, fontWeight: '500' },
  toggleSubLabel: { fontSize: 12 },

  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center' },
  menuLabel: { fontSize: 16, marginLeft: 12 },

  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '85%',
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  modalText: { fontSize: 14, marginBottom: 20 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end' },

  modalButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 8,
  },
  confirmButton: { backgroundColor: '#2563EB' },

  cancelText: { fontWeight: '500' },
  confirmText: { color: 'white', fontWeight: '600' },
});
