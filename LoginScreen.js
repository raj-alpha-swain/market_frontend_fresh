import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from './constants';
import { AuthService } from './services';

export default function LoginScreen({ onLogin, initialMode = 'login', onBack }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showRegister, setShowRegister] = useState(initialMode === 'signup');

    // Register form fields
    const [email, setEmail] = useState('');

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Please enter both username and password');
            return;
        }

        setLoading(true);
        try {
            const data = await AuthService.login(username, password);
            Alert.alert('Success', `Welcome ${data.username}!`);
            onLogin(data);
        } catch (error) {
            Alert.alert('Login Failed', error.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!username || !email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            const data = await AuthService.register(username, email, password);
            Alert.alert('Success', `Account created! Welcome ${data.username}!`);
            onLogin(data);
        } catch (error) {
            Alert.alert('Registration Failed', error.message || 'Could not create account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <LinearGradient
                    colors={[COLORS.secondary, COLORS.primary]}
                    style={styles.header}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <Text style={styles.logo}>🛒</Text>
                    <Text style={styles.appName}>Surya Marketplace</Text>
                    <Text style={styles.tagline}>Shop. Discover. Save.</Text>
                </LinearGradient>

                {/* Form Card */}
                <View style={styles.formCard}>
                    <Text style={styles.title}>
                        {showRegister ? 'Create Account' : 'Sign In'}
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Username"
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                        editable={!loading}
                    />

                    {showRegister && (
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            editable={!loading}
                        />
                    )}

                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        editable={!loading}
                    />

                    <TouchableOpacity
                        style={styles.button}
                        onPress={showRegister ? handleRegister : handleLogin}
                        disabled={loading}
                    >
                        <LinearGradient
                            colors={[COLORS.primary, COLORS.warning]}
                            style={styles.buttonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            {loading ? (
                                <ActivityIndicator color={COLORS.white} />
                            ) : (
                                <Text style={styles.buttonText}>
                                    {showRegister ? 'Create Account' : 'Sign In'}
                                </Text>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.switchButton}
                        onPress={() => setShowRegister(!showRegister)}
                        disabled={loading}
                    >
                        <Text style={styles.switchText}>
                            {showRegister ? 'Already have an account? ' : "Don't have an account? "}
                            <Text style={styles.switchTextBold}>
                                {showRegister ? 'Sign In' : 'Create One'}
                            </Text>
                        </Text>
                    </TouchableOpacity>

                    {/* Admin Demo Credentials */}
                    <View style={styles.demoBox}>
                        <Text style={styles.demoTitle}>🔑 Demo Credentials</Text>
                        <Text style={styles.demoText}>Admin: username=admin, password=admin123</Text>
                        <Text style={styles.demoText}>Buyer: Register new account</Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
    },
    header: {
        paddingTop: 60,
        paddingBottom: 40,
        alignItems: 'center',
        borderBottomLeftRadius: RADIUS.xl,
        borderBottomRightRadius: RADIUS.xl,
    },
    logo: {
        fontSize: 60,
        marginBottom: SPACING.sm,
    },
    appName: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: 'bold',
        color: COLORS.white,
        marginBottom: SPACING.xs,
    },
    tagline: {
        fontSize: FONT_SIZES.md,
        color: COLORS.white,
        opacity: 0.9,
    },
    formCard: {
        margin: SPACING.lg,
        padding: SPACING.lg,
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.lg,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    title: {
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginBottom: SPACING.lg,
        textAlign: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        fontSize: FONT_SIZES.md,
        backgroundColor: COLORS.white,
    },
    button: {
        marginTop: SPACING.sm,
        borderRadius: RADIUS.md,
        overflow: 'hidden',
    },
    buttonGradient: {
        paddingVertical: SPACING.md,
        alignItems: 'center',
    },
    buttonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
    },
    switchButton: {
        marginTop: SPACING.lg,
        alignItems: 'center',
    },
    switchText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text.secondary,
    },
    switchTextBold: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    demoBox: {
        marginTop: SPACING.lg,
        padding: SPACING.md,
        backgroundColor: '#FFF9E6',
        borderRadius: RADIUS.md,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
    },
    demoTitle: {
        fontSize: FONT_SIZES.sm,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: SPACING.xs,
    },
    demoText: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.text.secondary,
        marginTop: SPACING.xs / 2,
    },
});
