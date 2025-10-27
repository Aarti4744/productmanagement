import React from 'react';
import {
  View,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  Alert,
  Text,
} from 'react-native';

// --- Placeholder Components & Constants ---
const AppText = (props) => (
    <Text {...props} style={[{ fontSize: 14 }, props.style]}>
        {props.children}
    </Text>
);
const FontFamily = {
    bold: 'System',
    medium: 'System',
    regular: 'System',
};

// Simplified Theme Colors (Light Mode simulation)
const colors = {
    background: '#F0F2F5', // Soft, cool background
    cardBackground: '#FFFFFF',
    text: '#212121', // Deep black text
    subtitle: '#616161',
    gold: '#FF9800', // Brighter, primary orange-gold
    success: '#4CAF50', 
    error: '#E53935', 
    accent: '#B0BEC5', // Light gray divider/border
};

const ProfileScreen = () => {
    // Hardcoded User Data
    const userProfile = {
        name: 'Aarti Jagtap',
        email: 'aarti@example.com',
        phoneNumber: '+91 9876543210',
        role: 'PREMIUM',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face',
    };
    const isDarkMode = false;

    // Static action handler (replaces all navigation)
    const handleAction = (title) => {
        console.log(`Action tapped: ${title}`);

        if (title === 'PrivacyPolicy') {
            Alert.alert(
                'Privacy Policy',
                "Last Updated: Oct 2025\n\n1. Data Collection: We collect your name, email, and usage data to improve service.\n2. Data Usage: Your data is used only for account management and personalized offers.\n3. Third Parties: We do not sell your personal information.\n4. Consent: Use of this app implies acceptance of this policy.",
                [{ text: 'Close', style: 'cancel' }]
            );
        } else {
            Alert.alert('Static View', `You clicked on: ${title}`, [{ text: 'OK' }]);
        }
    };

    // --- Menu Item Data (Simplified to the requested list) ---
    const essentialMenuItems = [
        { id: 1, title: 'Personal Information', onPress: () => handleAction('EditProfile') },
        { id: 2, title: 'Password & Security', onPress: () => handleAction('ChangePassword') },
        { id: 3, title: 'Notification Preferences', onPress: () => handleAction('Notifications') },
        { id: 4, title: `${isDarkMode ? 'Light' : 'Dark'} Mode`, onPress: () => handleAction('Toggle Theme') },
        { id: 5, title: 'Privacy Policy', onPress: () => handleAction('PrivacyPolicy') },
    ];

    const handleLogout = () => {
        Alert.alert('Sign Out', 'Sign out functionality removed for static view.', [{ text: 'OK' }]);
    };

    // RENDER MENU ITEM FUNCTION - Uses internal dividers for separation
    const renderMenuItem = (item, index, arrayLength) => (
        <TouchableOpacity
            key={item.id}
            style={[
                styles.menuItemMinimal, 
                index < arrayLength - 1 && { borderBottomColor: colors.accent, borderBottomWidth: StyleSheet.hairlineWidth },
            ]}
            onPress={item.onPress}
            activeOpacity={0.7}
        >
            <View style={styles.menuTextContainerMinimal}>
                <AppText style={[styles.menuTitleMinimal, { color: colors.text }]}>{item.title}</AppText>
                {item.subtitle && (
                    <AppText style={[styles.menuSubtitleMinimal, { color: colors.subtitle }]}>{item.subtitle}</AppText>
                )}
            </View>
            
            {/* Simple Text Arrow for direction */}
            <AppText style={{ color: colors.subtitle, fontSize: 18, fontWeight: '300' }}>›</AppText>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar
                barStyle={'dark-content'}
                backgroundColor="transparent"
                translucent={true}
            />

            {/* Header: Centered Title */}
            <View style={[styles.headerContainerMinimal, { backgroundColor: colors.background }]}>
                <View style={styles.headerCenter}>
                    <AppText style={[styles.headerTitleMinimal, { color: colors.text }]}>Profile & Settings</AppText>
                </View>
            </View>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContentMinimal}
                showsVerticalScrollIndicator={false}>
                
                {/* Profile Card */}
                <View style={[styles.profileCardMinimal, { backgroundColor: colors.cardBackground, shadowColor: colors.accent }]}>
                    <View style={styles.profileInfoMinimal}>
                        <View style={styles.avatarContainerMinimal}>
                            <Image
                                source={{ uri: userProfile.avatar }}
                                style={styles.avatarMinimal}
                            />
                            <View style={[styles.onlineIndicator, { backgroundColor: colors.success, borderColor: colors.cardBackground }]} />
                        </View>
                        <View style={styles.userDetailsMinimal}>
                            <AppText style={[styles.profileNameMinimal, { color: colors.text }]}>
                                {userProfile.name}
                            </AppText>
                            <AppText style={[styles.profileEmailMinimal, { color: colors.subtitle }]}>
                                {userProfile.email}
                            </AppText>
                            <View style={[styles.membershipBadgeMinimal, { backgroundColor: 'rgba(255, 152, 0, 0.1)' }]}>
                                <AppText style={[styles.membershipTextMinimal, { color: colors.gold }]}>
                                    {userProfile.role}
                                </AppText>
                            </View>
                        </View>
                        <TouchableOpacity
                            style={styles.editButtonMinimal}
                            onPress={() => handleAction('EditProfile')}>
                            <AppText style={[styles.editButtonTextMinimal, { color: colors.gold }]}>EDIT</AppText>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Essential Settings Section (Combined Group) */}
                <View style={styles.sectionMinimal}>
                    <AppText style={[styles.sectionTitleMinimal, { color: colors.subtitle }]}>GENERAL SETTINGS</AppText>
                    <View style={styles.menuGroupMinimal}>
                        {essentialMenuItems.map((item, index) => renderMenuItem(item, index, essentialMenuItems.length))}
                    </View>
                </View>

                {/* Sign Out Button - Isolated flat button */}
                <TouchableOpacity
                    style={[styles.signOutButtonMinimal, { backgroundColor: colors.cardBackground }]}
                    onPress={handleLogout}
                    activeOpacity={0.8}>
                    <AppText style={[styles.signOutTextMinimal, { color: colors.error }]}>Sign Out</AppText>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

export default ProfileScreen;

// --- MINIMALIST STYLES (Updated Header Alignment) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Header
  headerContainerMinimal: {
    paddingTop: Platform.OS === 'ios' ? 40 : 20, 
    paddingHorizontal: 16,
    paddingBottom: 15,
  },
  headerCenter: {
    alignItems: 'center', // Added to center the text
  },
  headerTitleMinimal: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: FontFamily.bold,
  },

  // Content
  content: {
    flex: 1,
  },
  scrollContentMinimal: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  
  // Profile Card
  profileCardMinimal: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  profileInfoMinimal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarContainerMinimal: {
    position: 'relative',
    marginRight: 16,
  },
  avatarMinimal: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#eee',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
  },
  userDetailsMinimal: {
    flex: 1,
  },
  profileNameMinimal: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: FontFamily.bold,
    marginBottom: 2,
  },
  profileEmailMinimal: {
    fontSize: 13,
    fontFamily: FontFamily.regular,
  },
  membershipBadgeMinimal: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  membershipTextMinimal: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: FontFamily.bold,
    letterSpacing: 0.5,
  },
  editButtonMinimal: {
    paddingVertical: 4,
  },
  editButtonTextMinimal: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FontFamily.bold,
  },

  // Sections
  sectionMinimal: {
    marginBottom: 16,
  },
  sectionTitleMinimal: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: FontFamily.bold,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 0.8,
  },

  // Menu Group Container
  menuGroupMinimal: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  
  // Menu Item Minimalist Style
  menuItemMinimal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuTextContainerMinimal: {
    flex: 1,
  },
  menuTitleMinimal: {
    fontSize: 15,
    fontWeight: '500',
    fontFamily: FontFamily.medium,
  },
  menuSubtitleMinimal: {
    fontSize: 12,
    fontFamily: FontFamily.regular,
    marginTop: 2,
  },

  // Sign Out Button
  signOutButtonMinimal: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 20,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  signOutTextMinimal: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FontFamily.bold,
  },
});