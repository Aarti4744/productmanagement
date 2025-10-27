  import React, { useState } from 'react';
  import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ScrollView,
  } from 'react-native';

  const LoginScreen = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);

    const handleLogin = () => {
      if (!email || !password) {
        Alert.alert('Error', 'Please fill in all fields');
        return;
      }

      if (!email.includes('@')) {
        Alert.alert('Error', 'Please enter a valid email');
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        Alert.alert('Success', 'Login successful!');
      }, 1500);
    };

    const handleForgotPassword = () => {
      Alert.alert('Forgot Password', 'Password reset link will be sent to your email');
    };

    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.headerContainer}>
            <View style={styles.logoIcon}>
              <Text style={styles.logoText}>PM</Text>
            </View>
            <Text style={styles.title}>Product Manager</Text>
            <Text style={styles.subtitle}>Manage your products efficiently</Text>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            {/* Email */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email</Text>
              <View
                style={[
                  styles.inputWrapper,
                  emailFocused && styles.inputWrapperFocused,
                ]}
              >
                <Text style={styles.inputIcon}>📧</Text>
                <TextInput
                  style={styles.input}
                  placeholder="your.email@example.com"
                  placeholderTextColor="#C0C0C0"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <View
                style={[
                  styles.inputWrapper,
                  passwordFocused && styles.inputWrapperFocused,
                ]}
              >
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#C0C0C0"
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  secureTextEntry
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity
              style={styles.forgotPasswordContainer}
              onPress={handleForgotPassword}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Text style={styles.loginButtonText}>
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            {/* Sign Up */}
            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <TouchableOpacity>
                <Text style={styles.signupLink}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              © 2024 Product Manager. All rights reserved.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#FFF5EF',
    },
    scrollContainer: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: 24,
      paddingVertical: 40,
    },
    headerContainer: {
      alignItems: 'center',
      marginBottom: 20,
    },
    logoIcon: {
      width: 80,
      height: 80,
      borderRadius: 24,
      backgroundColor: '#FF9F66',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
      shadowColor: '#FF9F66',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    logoText: {
      fontSize: 34,
      fontWeight: 'bold',
      color: '#FFF',
    },
    title: {
      fontSize: 26,
      fontWeight: 'bold',
      color: '#2D2D2D',
      marginTop: 4,
    },
    subtitle: {
      fontSize: 16,
      color: '#757575',
      marginTop: 4,
    },
    formContainer: {
      marginTop: 20,
      width: '100%',
    },
    inputContainer: {
      marginBottom: 20,
    },
    label: {
      fontSize: 16,
      fontWeight: '600',
      color: '#2D2D2D',
      marginBottom: 8,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FFF',
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: '#E5E5E5',
      paddingHorizontal: 16,
      height: 58, // ⬆️ increased height
    },
    inputWrapperFocused: {
      borderColor: '#FF9F66',
      backgroundColor: '#FFFAF5',
    },
    inputIcon: {
      fontSize: 20,
      marginRight: 10,
    },
    input: {
      flex: 1,
      fontSize: 17, // ⬆️ slightly larger text
      color: '#2D2D2D',
    },
    forgotPasswordContainer: {
      alignItems: 'flex-end',
      marginBottom: 18,
    },
    forgotPasswordText: {
      color: '#FF9F66',
      fontSize: 15,
      fontWeight: '600',
    },
    loginButton: {
      backgroundColor: '#FF9F66',
      borderRadius: 12,
      paddingVertical: 18,
      alignItems: 'center',
      marginBottom: 16,
      shadowColor: '#FF9F66',
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.4,
      shadowRadius: 6,
      elevation: 5,
    },
    loginButtonDisabled: {
      backgroundColor: '#FFD4B3',
    },
    loginButtonText: {
      color: '#FFF',
      fontSize: 18, // ⬆️ slightly bigger
      fontWeight: '700',
    },
    signupContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 8,
    },
    signupText: {
      color: '#757575',
      fontSize: 15,
    },
    signupLink: {
      color: '#FF9F66',
      fontWeight: '700',
      fontSize: 15,
    },
    footer: {
      alignItems: 'center',
      marginTop: 30,
    },
    footerText: {
      color: '#A0A0A0',
      fontSize: 12,
    },
  });

  export default LoginScreen;
