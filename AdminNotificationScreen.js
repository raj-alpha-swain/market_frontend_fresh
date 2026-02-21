import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Alert,
    Modal,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, API_BASE_URL, NOTIFICATION_COLORS } from './constants';
import { NotificationService } from './services';

export default function AdminNotificationScreen({ onBack }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [type, setType] = useState('INFO');

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const data = await NotificationService.getAll();
            setNotifications(data);
        } catch (error) {
            Alert.alert('Error', 'Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!title || !message) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        try {
            await NotificationService.create(title, message, type);
            Alert.alert('Success', 'Notification created!');
            setShowForm(false);
            setTitle('');
            setMessage('');
            setType('INFO');
            fetchNotifications();
        } catch (error) {
            Alert.alert('Error', 'Failed to create notification');
        }
    };

    const handleDelete = (notification) => {
        Alert.alert(
            'Delete Notification',
            `Delete "${notification.title}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await NotificationService.delete(notification.id);
                            fetchNotifications();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete');
                        }
                    },
                },
            ]
        );
    };

    const renderNotification = ({ item }) => {
        const typeConfig = NOTIFICATION_COLORS[item.type] || NOTIFICATION_COLORS.INFO;

        return (
            <View style={[styles.notificationCard, { borderLeftColor: typeConfig.border }]}>
                <View style={styles.notificationContent}>
                    <Text style={styles.notificationIcon}>{typeConfig.icon}</Text>
                    <View style={styles.notificationText}>
                        <Text style={styles.notificationTitle}>{item.title}</Text>
                        <Text style={styles.notificationMessage}>{item.message}</Text>
                        <Text style={styles.notificationTime}>
                            {new Date(item.createdAt).toLocaleString()}
                        </Text>
                    </View>
                </View>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(item)}
                >
                    <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[COLORS.secondary, COLORS.primary]}
                style={styles.header}
            >
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Manage Notifications</Text>
            </LinearGradient>

            {/* Notifications List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    renderItem={renderNotification}
                    keyExtractor={(item) => String(item.id)}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>📭</Text>
                            <Text style={styles.emptyText}>No notifications</Text>
                        </View>
                    }
                />
            )}

            {/* Add Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setShowForm(true)}
            >
                <LinearGradient
                    colors={[COLORS.primary, COLORS.warning]}
                    style={styles.fabGradient}
                >
                    <Text style={styles.fabText}>+</Text>
                </LinearGradient>
            </TouchableOpacity>

            {/* Create Form Modal */}
            <Modal visible={showForm} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Create Notification</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Title"
                            value={title}
                            onChangeText={setTitle}
                        />

                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Message"
                            value={message}
                            onChangeText={setMessage}
                            multiline
                            numberOfLines={4}
                        />

                        <Text style={styles.label}>Type:</Text>
                        <View style={styles.typeSelector}>
                            {['INFO', 'WARNING', 'PROMO'].map((t) => (
                                <TouchableOpacity
                                    key={t}
                                    style={[
                                        styles.typeButton,
                                        type === t && styles.typeButtonActive,
                                        { backgroundColor: NOTIFICATION_COLORS[t].background },
                                    ]}
                                    onPress={() => setType(t)}
                                >
                                    <Text style={[styles.typeButtonText, { color: NOTIFICATION_COLORS[t].border }]}>
                                        {NOTIFICATION_COLORS[t].icon} {t}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setShowForm(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={handleCreate}
                            >
                                <LinearGradient
                                    colors={[COLORS.primary, COLORS.warning]}
                                    style={styles.saveButtonGradient}
                                >
                                    <Text style={styles.saveButtonText}>Create</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 50,
        paddingBottom: SPACING.md,
        paddingHorizontal: SPACING.md,
    },
    backButton: {
        marginBottom: SPACING.sm,
    },
    backButtonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: SPACING.md,
        paddingBottom: 100,
    },
    notificationCard: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        borderLeftWidth: 4,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 2,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    notificationContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    notificationIcon: {
        fontSize: 24,
        marginRight: SPACING.sm,
    },
    notificationText: {
        flex: 1,
    },
    notificationTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: 4,
    },
    notificationMessage: {
        fontSize: FONT_SIZES.md,
        color: COLORS.text.secondary,
        marginBottom: 4,
    },
    notificationTime: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.text.secondary,
    },
    deleteButton: {
        padding: SPACING.sm,
    },
    deleteButtonText: {
        fontSize: 20,
    },
    emptyContainer: {
        padding: SPACING.xl,
        alignItems: 'center',
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: SPACING.md,
    },
    emptyText: {
        fontSize: FONT_SIZES.lg,
        color: COLORS.text.secondary,
    },
    fab: {
        position: 'absolute',
        right: SPACING.lg,
        bottom: SPACING.lg,
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
        elevation: 8,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    fabGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fabText: {
        fontSize: 32,
        color: COLORS.white,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        padding: SPACING.lg,
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
    },
    modalTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        marginBottom: SPACING.lg,
        textAlign: 'center',
        color: COLORS.secondary,
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        fontSize: FONT_SIZES.md,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    label: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        marginBottom: SPACING.sm,
        color: COLORS.text.primary,
    },
    typeSelector: {
        flexDirection: 'row',
        gap: SPACING.sm,
        marginBottom: SPACING.lg,
    },
    typeButton: {
        flex: 1,
        padding: SPACING.sm,
        borderRadius: RADIUS.md,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    typeButtonActive: {
        borderColor: COLORS.primary,
    },
    typeButtonText: {
        fontSize: FONT_SIZES.xs,
        fontWeight: 'bold',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },
    modalButton: {
        flex: 1,
        borderRadius: RADIUS.md,
        overflow: 'hidden',
    },
    cancelButton: {
        backgroundColor: COLORS.border,
        padding: SPACING.md,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: COLORS.text.primary,
        fontWeight: 'bold',
    },
    saveButtonGradient: {
        padding: SPACING.md,
        alignItems: 'center',
    },
    saveButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
});
