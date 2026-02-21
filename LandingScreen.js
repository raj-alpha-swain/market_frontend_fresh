import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from './constants';

export default function LandingScreen({ onNavigate }) {
    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            {/* Hero Section */}
            <LinearGradient
                colors={[COLORS.secondary, COLORS.primary]}
                style={styles.hero}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <Text style={styles.logo}>🛒 SuryaApp</Text>
                <Text style={styles.tagline}>Your Premium Marketplace</Text>
                <Text style={styles.subtitle}>
                    Discover authentic spices, dry fruits, and healthy products
                </Text>
            </LinearGradient>

            {/* Features */}
            <View style={styles.features}>
                <View style={styles.featureCard}>
                    <Text style={styles.featureIcon}>🌟</Text>
                    <Text style={styles.featureTitle}>Premium Quality</Text>
                    <Text style={styles.featureDesc}>
                        Handpicked products from trusted suppliers
                    </Text>
                </View>

                <View style={styles.featureCard}>
                    <Text style={styles.featureIcon}>🚚</Text>
                    <Text style={styles.featureTitle}>Fast Delivery</Text>
                    <Text style={styles.featureDesc}>
                        Get your orders delivered quickly & safely
                    </Text>
                </View>

                <View style={styles.featureCard}>
                    <Text style={styles.featureIcon}>💯</Text>
                    <Text style={styles.featureTitle}>100% Authentic</Text>
                    <Text style={styles.featureDesc}>
                        Genuine products with quality assurance
                    </Text>
                </View>
            </View>

            {/* Categories Preview */}
            <View style={styles.categoriesSection}>
                <Text style={styles.sectionTitle}>Popular Categories</Text>
                <View style={styles.categoryGrid}>
                    <View style={styles.categoryItem}>
                        <Text style={styles.categoryIcon}>🌶️</Text>
                        <Text style={styles.categoryName}>Spices</Text>
                    </View>
                    <View style={styles.categoryItem}>
                        <Text style={styles.categoryIcon}>🥜</Text>
                        <Text style={styles.categoryName}>Dry Fruits</Text>
                    </View>
                    <View style={styles.categoryItem}>
                        <Text style={styles.categoryIcon}>🍯</Text>
                        <Text style={styles.categoryName}>Masala</Text>
                    </View>
                    <View style={styles.categoryItem}>
                        <Text style={styles.categoryIcon}>🌰</Text>
                        <Text style={styles.categoryName}>Nuts & Seeds</Text>
                    </View>
                </View>
            </View>

            {/* CTA Buttons */}
            <View style={styles.ctaContainer}>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => onNavigate('signup')}
                >
                    <Text style={styles.primaryButtonText}>Get Started</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => onNavigate('login')}
                >
                    <Text style={styles.secondaryButtonText}>I have an account</Text>
                </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    © 2026 SuryaApp. All rights reserved.
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    contentContainer: {
        paddingBottom: SPACING.xl,
    },
    hero: {
        paddingTop: 80,
        paddingBottom: 60,
        paddingHorizontal: SPACING.lg,
        alignItems: 'center',
        borderBottomLeftRadius: RADIUS.xl,
        borderBottomRightRadius: RADIUS.xl,
    },
    logo: {
        fontSize: 48,
        fontWeight: 'bold',
        color: COLORS.white,
        marginBottom: SPACING.sm,
    },
    tagline: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: 'bold',
        color: COLORS.white,
        marginBottom: SPACING.sm,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: FONT_SIZES.md,
        color: COLORS.white,
        textAlign: 'center',
        opacity: 0.9,
        paddingHorizontal: SPACING.lg,
    },
    features: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.xl,
    },
    featureCard: {
        backgroundColor: COLORS.white,
        padding: SPACING.lg,
        borderRadius: RADIUS.md,
        marginBottom: SPACING.md,
        alignItems: 'center',
        elevation: 2,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    featureIcon: {
        fontSize: 48,
        marginBottom: SPACING.sm,
    },
    featureTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: SPACING.xs,
    },
    featureDesc: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text.secondary,
        textAlign: 'center',
    },
    categoriesSection: {
        paddingHorizontal: SPACING.md,
        marginBottom: SPACING.xl,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: SPACING.md,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    categoryItem: {
        width: '48%',
        backgroundColor: COLORS.white,
        padding: SPACING.lg,
        borderRadius: RADIUS.md,
        alignItems: 'center',
        marginBottom: SPACING.md,
        elevation: 2,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    categoryIcon: {
        fontSize: 40,
        marginBottom: SPACING.xs,
    },
    categoryName: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.text.primary,
        textAlign: 'center',
    },
    ctaContainer: {
        paddingHorizontal: SPACING.lg,
        marginTop: SPACING.md,
    },
    primaryButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: SPACING.md,
        borderRadius: RADIUS.md,
        alignItems: 'center',
        marginBottom: SPACING.md,
        elevation: 3,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
    },
    primaryButtonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
    },
    secondaryButton: {
        backgroundColor: COLORS.white,
        paddingVertical: SPACING.md,
        borderRadius: RADIUS.md,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.primary,
    },
    secondaryButtonText: {
        color: COLORS.primary,
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
    },
    footer: {
        paddingVertical: SPACING.lg,
        alignItems: 'center',
    },
    footerText: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.text.secondary,
    },
});
