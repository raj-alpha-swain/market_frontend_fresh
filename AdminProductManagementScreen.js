import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
    ScrollView,
    Image,
    Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, API_BASE_URL } from './constants';
import NotificationBell from './NotificationBell';
import AdminProductFormScreen from './AdminProductFormScreen';
import AdminNotificationScreen from './AdminNotificationScreen';

export default function AdminProductManagementScreen({ onBack }) {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showProductForm, setShowProductForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [showActionMenu, setShowActionMenu] = useState(false);
    const [showNotificationForm, setShowNotificationForm] = useState(false);

    useEffect(() => {
        fetchCategories();
        fetchProducts();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            fetchProductsByCategory(selectedCategory.id);
        } else {
            fetchProducts();
        }
    }, [selectedCategory]);

    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/categories/active`);
            const data = await response.json();
            setCategories([{ id: null, name: 'All' }, ...data]);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/products`);
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
            Alert.alert('Error', 'Failed to load products');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchProductsByCategory = async (categoryId) => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/products/category/${categoryId}`);
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProduct = (product) => {
        Alert.alert(
            'Delete Product',
            `Are you sure you want to delete "${product.name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const response = await fetch(`${API_BASE_URL}/products/${product.id}`, {
                                method: 'DELETE',
                            });
                            if (response.ok) {
                                Alert.alert('Success', 'Product deleted');
                                fetchProducts();
                            } else {
                                throw new Error('Failed to delete');
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete product');
                        }
                    },
                },
            ]
        );
    };

    const handleToggleActive = async (product) => {
        try {
            const response = await fetch(`${API_BASE_URL}/products/${product.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...product, active: !product.active }),
            });
            if (response.ok) {
                fetchProducts();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update product status');
        }
    };

    const renderCategoryTab = ({ item }) => {
        const isSelected = selectedCategory?.id === item.id || (!selectedCategory && !item.id);
        return (
            <TouchableOpacity
                style={[styles.categoryTab, isSelected && styles.categoryTabActive]}
                onPress={() => setSelectedCategory(item.id ? item : null)}
            >
                <Text style={[styles.categoryText, isSelected && styles.categoryTextActive]}>
                    {item.name}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderProduct = ({ item }) => (
        <View style={styles.productCard}>
            <View style={styles.productImageContainer}>
                {item.images && item.images.length > 0 ? (
                    <Image
                        source={{ uri: item.images[0].imageUrl }}
                        style={styles.productImage}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={styles.productImagePlaceholder}>
                        <Text style={styles.placeholderText}>📦</Text>
                    </View>
                )}
                {!item.active && (
                    <View style={styles.inactiveBadge}>
                        <Text style={styles.inactiveBadgeText}>Inactive</Text>
                    </View>
                )}
            </View>
            <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.productCategory}>{item.categoryName}</Text>
                <Text style={styles.productPrice}>₹{item.price}</Text>
                <Text style={styles.productStock}>Stock: {item.stock}</Text>
            </View>
            <View style={styles.productActions}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => {
                        setEditingProduct(item);
                        setShowProductForm(true);
                    }}
                >
                    <Text style={styles.actionButtonText}>✏️ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionButton, styles.toggleButton]}
                    onPress={() => handleToggleActive(item)}
                >
                    <Text style={styles.actionButtonText}>
                        {item.active ? '🔴 Deactivate' : '🟢 Activate'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDeleteProduct(item)}
                >
                    <Text style={styles.actionButtonText}>🗑️ Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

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
                    <TouchableOpacity onPress={onBack} style={styles.backButton}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Product Management</Text>
                    <NotificationBell style={styles.notificationBell} />
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search products..."
                        placeholderTextColor={COLORS.text.secondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    <Text style={styles.searchIcon}>🔍</Text>
                </View>
            </LinearGradient>

            {/* Category Tabs */}
            <View style={styles.categoriesContainer}>
                <FlatList
                    horizontal
                    data={categories}
                    renderItem={renderCategoryTab}
                    keyExtractor={(item) => String(item.id || 'all')}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoriesList}
                />
            </View>

            {/* Product List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={products}
                    renderItem={renderProduct}
                    keyExtractor={(item) => String(item.id)}
                    contentContainerStyle={styles.productsList}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>📦</Text>
                            <Text style={styles.emptyText}>No products found</Text>
                        </View>
                    }
                />
            )}

            {/* Add Action FAB */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setShowActionMenu(true)}
            >
                <LinearGradient
                    colors={[COLORS.primary, COLORS.warning]}
                    style={styles.fabGradient}
                >
                    <Text style={styles.fabText}>+</Text>
                </LinearGradient>
            </TouchableOpacity>

            {/* Action Menu Modal */}
            {showActionMenu && (
                <View style={styles.menuOverlay}>
                    <TouchableOpacity
                        style={styles.menuBackdrop}
                        onPress={() => setShowActionMenu(false)}
                    />
                    <View style={styles.menuContainer}>
                        <Text style={styles.menuTitle}>Add New</Text>
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => {
                                setShowActionMenu(false);
                                setEditingProduct(null);
                                setShowProductForm(true);
                            }}
                        >
                            <Text style={styles.menuIcon}>📦</Text>
                            <Text style={styles.menuText}>Add Product</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => {
                                setShowActionMenu(false);
                                setShowNotificationForm(true);
                            }}
                        >
                            <Text style={styles.menuIcon}>🔔</Text>
                            <Text style={styles.menuText}>Add Notification</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {/* Product Form Modal */}
            <Modal
                visible={showProductForm}
                animationType="slide"
                presentationStyle="fullScreen"
            >
                <AdminProductFormScreen
                    onBack={() => {
                        setShowProductForm(false);
                        setEditingProduct(null);
                        fetchProducts();
                        fetchCategories();
                    }}
                    editProduct={editingProduct}
                />
            </Modal>

            {/* Notification Form Modal */}
            <Modal
                visible={showNotificationForm}
                animationType="slide"
                presentationStyle="fullScreen"
            >
                <AdminNotificationScreen
                    onBack={() => setShowNotificationForm(false)}
                />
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
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    backButton: {
        padding: SPACING.xs,
    },
    backButtonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    notificationBell: {
        // Styling from component
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.md,
    },
    searchInput: {
        flex: 1,
        height: 48,
        fontSize: FONT_SIZES.md,
        color: COLORS.text.primary,
    },
    searchIcon: {
        fontSize: 20,
        padding: SPACING.xs,
    },
    categoriesContainer: {
        backgroundColor: COLORS.white,
        paddingVertical: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    categoriesList: {
        paddingHorizontal: SPACING.sm,
    },
    categoryTab: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginHorizontal: SPACING.xs,
        borderRadius: RADIUS.lg,
        backgroundColor: COLORS.background,
    },
    categoryTabActive: {
        backgroundColor: COLORS.primary,
    },
    categoryText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
        color: COLORS.text.secondary,
    },
    categoryTextActive: {
        color: COLORS.white,
    },
    productsList: {
        padding: SPACING.md,
        paddingBottom: 100,
    },
    productCard: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.md,
        marginBottom: SPACING.md,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
    },
    productImageContainer: {
        width: '100%',
        height: 200,
        backgroundColor: COLORS.background,
        position: 'relative',
    },
    productImage: {
        width: '100%',
        height: '100%',
    },
    productImagePlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        fontSize: 64,
    },
    inactiveBadge: {
        position: 'absolute',
        top: SPACING.sm,
        right: SPACING.sm,
        backgroundColor: COLORS.danger,
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xs,
        borderRadius: RADIUS.sm,
    },
    inactiveBadgeText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.xs,
        fontWeight: 'bold',
    },
    productInfo: {
        padding: SPACING.md,
    },
    productName: {
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: 4,
    },
    productCategory: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text.secondary,
        marginBottom: 8,
    },
    productPrice: {
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 4,
    },
    productStock: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text.secondary,
    },
    productActions: {
        flexDirection: 'row',
        padding: SPACING.md,
        paddingTop: 0,
        gap: SPACING.sm,
    },
    actionButton: {
        flex: 1,
        paddingVertical: SPACING.sm,
        borderRadius: RADIUS.sm,
        alignItems: 'center',
    },
    editButton: {
        backgroundColor: COLORS.info,
    },
    toggleButton: {
        backgroundColor: COLORS.warning,
    },
    deleteButton: {
        backgroundColor: COLORS.danger,
    },
    actionButtonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.xs,
        fontWeight: '600',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
    menuOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
    },
    menuBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    menuContainer: {
        position: 'absolute',
        right: SPACING.lg,
        bottom: 90,
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        minWidth: 200,
        elevation: 8,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    menuTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: SPACING.sm,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    menuIcon: {
        fontSize: 24,
        marginRight: SPACING.md,
    },
    menuText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.text.primary,
        fontWeight: '600',
    },
});
