import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, API_BASE_URL } from './constants';
import { AuthService } from './services';
import NotificationBell from './NotificationBell';
import AdminProductManagementScreen from './AdminProductManagementScreen';
import AdminNotificationScreen from './AdminNotificationScreen';

export default function AdminHomeScreen({ onLogout }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showProductManagement, setShowProductManagement] = useState(false);
    const [showNotificationManagement, setShowNotificationManagement] = useState(false);
    const [stats, setStats] = useState({
        totalProducts: 0,
        activeProducts: 0,
        totalCategories: 0,
        totalNotifications: 0,
    });

    useEffect(() => {
        loadUserData();
        fetchStats();
    }, []);

    const loadUserData = async () => {
        try {
            const userData = await AuthService.getUserData();
            if (userData) {
                setUser(userData);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    };

    const fetchStats = async () => {
        try {
            setLoading(true);
            const [productsRes, categoriesRes, notificationsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/products`),
                fetch(`${API_BASE_URL}/categories/active`),
                fetch(`${API_BASE_URL}/notifications`),
            ]);

            const products = await productsRes.json();
            const categories = await categoriesRes.json();
            const notifications = await notificationsRes.json();

            setStats({
                totalProducts: products.length,
                activeProducts: products.filter(p => p.active).length,
                totalCategories: categories.length,
                totalNotifications: notifications.length,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (showProductManagement) {
        return <AdminProductManagementScreen onBack={() => setShowProductManagement(false)} />;
    }

    if (showNotificationManagement) {
        return <AdminNotificationScreen onBack={() => setShowNotificationManagement(false)} />;
    }

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[COLORS.secondary, COLORS.primary]}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.headerContent}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.greeting}>Admin Dashboard</Text>
                        <Text style={styles.username}>{user?.username || 'Admin'}</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <NotificationBell style={styles.notificationBell} />
                        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
                            <Text style={styles.logoutText}>Logout</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Statistics Cards */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <LinearGradient
                            colors={[COLORS.primary, COLORS.secondary]}
                            style={styles.statGradient}
                        >
                            <Text style={styles.statIcon}>📦</Text>
                            <Text style={styles.statValue}>{stats.totalProducts}</Text>
                            <Text style={styles.statLabel}>Total Products</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.statCard}>
                        <LinearGradient
                            colors={[COLORS.success, '#28a745']}
                            style={styles.statGradient}
                        >
                            <Text style={styles.statIcon}>✅</Text>
                            <Text style={styles.statValue}>{stats.activeProducts}</Text>
                            <Text style={styles.statLabel}>Active Products</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.statCard}>
                        <LinearGradient
                            colors={[COLORS.warning, '#ff9800']}
                            style={styles.statGradient}
                        >
                            <Text style={styles.statIcon}>🏷️</Text>
                            <Text style={styles.statValue}>{stats.totalCategories}</Text>
                            <Text style={styles.statLabel}>Categories</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.statCard}>
                        <LinearGradient
                            colors={[COLORS.info, '#17a2b8']}
                            style={styles.statGradient}
                        >
                            <Text style={styles.statIcon}>🔔</Text>
                            <Text style={styles.statValue}>{stats.totalNotifications}</Text>
                            <Text style={styles.statLabel}>Notifications</Text>
                        </LinearGradient>
                    </View>
                </View>

                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => setShowProductManagement(true)}
                    >
                        <LinearGradient
                            colors={[COLORS.primary, COLORS.secondary]}
                            style={styles.actionGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <View style={styles.actionContent}>
                                <View style={styles.actionIconContainer}>
                                    <Text style={styles.actionIcon}>📦</Text>
                                </View>
                                <View style={styles.actionText}>
                                    <Text style={styles.actionTitle}>Manage Products</Text>
                                    <Text style={styles.actionSubtitle}>Add, edit, or delete products</Text>
                                </View>
                                <Text style={styles.actionArrow}>→</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionCard}>
                        <LinearGradient
                            colors={[COLORS.warning, '#ff9800']}
                            style={styles.actionGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <View style={styles.actionContent}>
                                <View style={styles.actionIconContainer}>
                                    <Text style={styles.actionIcon}>🏷️</Text>
                                </View>
                                <View style={styles.actionText}>
                                    <Text style={styles.actionTitle}>Manage Categories</Text>
                                    <Text style={styles.actionSubtitle}>Add or edit product categories</Text>
                                </View>
                                <Text style={styles.actionArrow}>→</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionCard}>
                        <LinearGradient
                            colors={[COLORS.info, '#17a2b8']}
                            style={styles.actionGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <View style={styles.actionContent}>
                                <View style={styles.actionIconContainer}>
                                    <Text style={styles.actionIcon}>🔔</Text>
                                </View>
                                <View style={styles.actionText}>
                                    <Text style={styles.actionTitle}>Manage Notifications</Text>
                                    <Text style={styles.actionSubtitle}>Create and send notifications</Text>
                                </View>
                                <Text style={styles.actionArrow}>→</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionCard}>
                        <LinearGradient
                            colors={[COLORS.success, '#28a745']}
                            style={styles.actionGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <View style={styles.actionContent}>
                                <View style={styles.actionIconContainer}>
                                    <Text style={styles.actionIcon}>📊</Text>
                                </View>
                                <View style={styles.actionText}>
                                    <Text style={styles.actionTitle}>View Analytics</Text>
                                    <Text style={styles.actionSubtitle}>Sales and user statistics</Text>
                                </View>
                                <Text style={styles.actionArrow}>→</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: SPACING.lg,
        borderBottomLeftRadius: RADIUS.xl,
        borderBottomRightRadius: RADIUS.xl,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    notificationBell: {
        marginRight: SPACING.xs,
    },
    greeting: {
        fontSize: FONT_SIZES.md,
        color: COLORS.white,
        opacity: 0.9,
    },
    username: {
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        color: COLORS.white,
        marginTop: SPACING.xs,
    },
    logoutButton: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: RADIUS.md,
    },
    logoutText: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
    },
    statsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: SPACING.md,
        gap: SPACING.md,
    },
    statCard: {
        width: '47%',
        borderRadius: RADIUS.md,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    statGradient: {
        padding: SPACING.lg,
        alignItems: 'center',
    },
    statIcon: {
        fontSize: 40,
        marginBottom: SPACING.sm,
    },
    statValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.white,
        marginBottom: SPACING.xs,
    },
    statLabel: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.white,
        opacity: 0.9,
        textAlign: 'center',
    },
    section: {
        padding: SPACING.md,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: SPACING.md,
    },
    actionCard: {
        marginBottom: SPACING.md,
        borderRadius: RADIUS.md,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
    },
    actionGradient: {
        padding: SPACING.md,
    },
    actionContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
    },
    actionIcon: {
        fontSize: 24,
    },
    actionText: {
        flex: 1,
    },
    actionTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
        color: COLORS.white,
        marginBottom: 4,
    },
    actionSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.white,
        opacity: 0.9,
    },
    actionArrow: {
        fontSize: 24,
        color: COLORS.white,
        fontWeight: 'bold',
    },
});
