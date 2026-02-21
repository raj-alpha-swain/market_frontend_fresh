import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
    FlatList,
    ActivityIndicator,
    Animated,
} from 'react-native';
import { NotificationService } from './services';
import { COLORS, SPACING, RADIUS, FONT_SIZES, NOTIFICATION_COLORS } from './constants';

export default function NotificationBell({ style }) {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showPanel, setShowPanel] = useState(false);
    const [loading, setLoading] = useState(false);
    const [pulseAnim] = useState(new Animated.Value(1));

    useEffect(() => {
        fetchUnreadCount();
        // Pulse animation for badge
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.2,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const fetchUnreadCount = async () => {
        try {
            const response = await fetch(`${require('./constants').API_BASE_URL}/notifications/unread-count`);
            if (response.ok) {
                const data = await response.json();
                setUnreadCount(data.count || 0);
            }
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const data = await NotificationService.getAll();
            setNotifications(data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBellPress = () => {
        if (!showPanel) {
            fetchNotifications();
        }
        setShowPanel(!showPanel);
    };

    const handleMarkAsRead = async (notificationId) => {
        // Implement mark as read API call
        // For now, just update local state
        setNotifications(notifications.map(n =>
            n.id === notificationId ? { ...n, read: true } : n
        ));
        setUnreadCount(Math.max(0, unreadCount - 1));
    };

    const renderNotification = ({ item }) => {
        const typeConfig = NOTIFICATION_COLORS[item.type] || NOTIFICATION_COLORS.INFO;

        return (
            <TouchableOpacity
                style={[
                    styles.notificationItem,
                    !item.read && styles.unreadNotification
                ]}
                onPress={() => handleMarkAsRead(item.id)}
            >
                <View style={styles.notificationIcon}>
                    <Text style={styles.iconText}>{typeConfig.icon}</Text>
                </View>
                <View style={styles.notificationContent}>
                    <Text style={styles.notificationTitle} numberOfLines={1}>
                        {item.title}
                    </Text>
                    <Text style={styles.notificationMessage} numberOfLines={2}>
                        {item.message}
                    </Text>
                    <Text style={styles.notificationTime}>
                        {formatTime(item.createdAt)}
                    </Text>
                </View>
                {!item.read && <View style={styles.unreadDot} />}
            </TouchableOpacity>
        );
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <>
            <TouchableOpacity
                style={[styles.bellContainer, style]}
                onPress={handleBellPress}
            >
                <Text style={styles.bellIcon}>🔔</Text>
                {unreadCount > 0 && (
                    <Animated.View
                        style={[
                            styles.badge,
                            { transform: [{ scale: pulseAnim }] }
                        ]}
                    >
                        <Text style={styles.badgeText}>
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </Text>
                    </Animated.View>
                )}
            </TouchableOpacity>

            <Modal
                visible={showPanel}
                transparent
                animationType="fade"
                onRequestClose={() => setShowPanel(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowPanel(false)}
                >
                    <View style={styles.panel}>
                        <View style={styles.panelHeader}>
                            <Text style={styles.panelTitle}>Notifications</Text>
                            <TouchableOpacity onPress={() => setShowPanel(false)}>
                                <Text style={styles.closeButton}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {loading ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color={COLORS.primary} />
                            </View>
                        ) : notifications.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyIcon}>🔕</Text>
                                <Text style={styles.emptyText}>No notifications</Text>
                            </View>
                        ) : (
                            <FlatList
                                data={notifications}
                                renderItem={renderNotification}
                                keyExtractor={item => item.id.toString()}
                                style={styles.notificationList}
                                showsVerticalScrollIndicator={false}
                            />
                        )}
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    bellContainer: {
        position: 'relative',
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bellIcon: {
        fontSize: 24,
    },
    badge: {
        position: 'absolute',
        top: -2,
        right: -2,
        backgroundColor: COLORS.danger,
        borderRadius: 12,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    badgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-start',
        paddingTop: 60,
    },
    panel: {
        backgroundColor: COLORS.white,
        marginHorizontal: SPACING.md,
        borderRadius: RADIUS.lg,
        maxHeight: '70%',
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    panelHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    panelTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
        color: COLORS.text.primary,
    },
    closeButton: {
        fontSize: 24,
        color: COLORS.text.secondary,
        padding: SPACING.xs,
    },
    notificationList: {
        maxHeight: 400,
    },
    notificationItem: {
        flexDirection: 'row',
        padding: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        backgroundColor: COLORS.white,
    },
    unreadNotification: {
        backgroundColor: '#f0f8ff',
    },
    notificationIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.sm,
    },
    iconText: {
        fontSize: 20,
    },
    notificationContent: {
        flex: 1,
    },
    notificationTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.text.primary,
        marginBottom: 4,
    },
    notificationMessage: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text.secondary,
        marginBottom: 4,
    },
    notificationTime: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.text.secondary,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.primary,
        marginLeft: SPACING.xs,
        alignSelf: 'center',
    },
    loadingContainer: {
        padding: SPACING.xl,
        alignItems: 'center',
    },
    emptyContainer: {
        padding: SPACING.xl,
        alignItems: 'center',
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: SPACING.sm,
    },
    emptyText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.text.secondary,
    },
});
