import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    RefreshControl,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Image,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthService } from './services';
import { COLORS, SPACING, RADIUS, FONT_SIZES, API_BASE_URL } from './constants';
import NotificationBell from './NotificationBell';
import ProductDetailScreen from './ProductDetailScreen';
import CartScreen from './CartScreen';

export default function BuyerHomeScreen({ onLogout }) {
    const [user, setUser] = useState(null);
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showCart, setShowCart] = useState(false);
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        loadUserData();
        fetchCategories();
        fetchProducts();
        fetchCartCount();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            fetchProductsByCategory(selectedCategory.id);
        } else if (searchQuery) {
            searchProducts(searchQuery);
        } else {
            fetchProducts();
        }
    }, [selectedCategory]);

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
        } finally {
            setLoading(false);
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

    const searchProducts = async (query) => {
        if (!query.trim()) {
            fetchProducts();
            return;
        }
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/products/search?q=${encodeURIComponent(query)}`);
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error('Error searching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchCategories();
        if (selectedCategory) {
            await fetchProductsByCategory(selectedCategory.id);
        } else {
            await fetchProducts();
        }
        setRefreshing(false);
    };

    const fetchCartCount = async () => {
        try {
            const token = await AuthService.getToken();
            const response = await fetch(`${API_BASE_URL}/cart`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            const data = await response.json();
            const count = data.reduce((sum, item) => sum + item.quantity, 0);
            setCartCount(count);
        } catch (error) {
            console.error('Error fetching cart count:', error);
        }
    };

    const handleLogout = async () => {
        await AuthService.logout();
        onLogout();
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            searchProducts(searchQuery);
            setSelectedCategory(null);
        }
    };

    const renderCategoryTab = ({ item }) => {
        const isSelected = selectedCategory?.id === item.id || (!selectedCategory && !item.id);
        return (
            <TouchableOpacity
                style={[styles.categoryTab, isSelected && styles.categoryTabActive]}
                onPress={() => {
                    setSelectedCategory(item.id ? item : null);
                    setSearchQuery('');
                }}
            >
                <Text style={[styles.categoryText, isSelected && styles.categoryTextActive]}>
                    {item.name}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderProduct = ({ item }) => (
        <TouchableOpacity
            style={styles.productCard}
            onPress={() => setSelectedProduct(item)}
            activeOpacity={0.8}
        >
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
            </View>
            <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.productCategory}>{item.categoryName}</Text>
                <View style={styles.productFooter}>
                    <Text style={styles.productPrice}>₹{item.price}</Text>
                    <Text style={[styles.productStock, item.stock === 0 && styles.outOfStock]}>
                        {item.stock > 0 ? `Stock: ${item.stock}` : 'Out of stock'}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[COLORS.secondary, COLORS.primary]}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <View style={styles.headerContent}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.greeting}>Hello, {user?.username || 'Buyer'}! 👋</Text>
                        <Text style={styles.subtitle}>Discover our products</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity onPress={() => setShowCart(true)} style={styles.cartButton}>
                            <Text style={styles.cartIcon}>🛒</Text>
                            {cartCount > 0 && (
                                <View style={styles.cartBadge}>
                                    <Text style={styles.cartBadgeText}>{cartCount}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                        <NotificationBell style={styles.notificationBell} />
                        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                            <Text style={styles.logoutText}>Logout</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search products..."
                        placeholderTextColor={COLORS.text.secondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                    />
                    <TouchableOpacity onPress={handleSearch}>
                        <Text style={styles.searchIcon}>🔍</Text>
                    </TouchableOpacity>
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

            {/* Products Grid */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>Loading products...</Text>
                </View>
            ) : (
                <FlatList
                    data={products}
                    renderItem={renderProduct}
                    keyExtractor={(item) => String(item.id)}
                    numColumns={2}
                    contentContainerStyle={styles.productsList}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[COLORS.primary]}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>📦</Text>
                            <Text style={styles.emptyText}>No products found</Text>
                            <Text style={styles.emptySubtext}>
                                {searchQuery ? 'Try a different search' : 'Check back later for new products!'}
                            </Text>
                        </View>
                    }
                />
            )}

            {/* Product Detail Modal */}
            {selectedProduct && (
                <ProductDetailScreen
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    onAddToCart={async (product, quantity) => {
                        try {
                            const token = await AuthService.getToken();
                            await fetch(`${API_BASE_URL}/cart`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`,
                                },
                                body: JSON.stringify({ productId: product.id, quantity }),
                            });
                            Alert.alert('Success', `${product.name} added to cart!`);
                            fetchCartCount();
                            setSelectedProduct(null);
                        } catch (error) {
                            Alert.alert('Error', 'Failed to add to cart');
                        }
                    }}
                />
            )}

            {/* Cart Screen Modal */}
            {showCart && (
                <CartScreen
                    onBack={() => {
                        setShowCart(false);
                        fetchCartCount();
                    }}
                />
            )}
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
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    notificationBell: {
        marginRight: SPACING.xs,
    },
    greeting: {
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    subtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.white,
        marginTop: 4,
        opacity: 0.9,
    },
    logoutButton: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: RADIUS.sm,
    },
    logoutText: {
        color: COLORS.white,
        fontWeight: '600',
    },
    cartButton: {
        position: 'relative',
        marginRight: SPACING.sm,
    },
    cartIcon: {
        fontSize: 24,
    },
    cartBadge: {
        position: 'absolute',
        top: -5,
        right: -8,
        backgroundColor: COLORS.danger,
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    cartBadgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: 'bold',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.md,
        marginTop: SPACING.sm,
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
        padding: SPACING.sm,
    },
    productCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.md,
        margin: SPACING.xs,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        maxWidth: '48%',
    },
    productImageContainer: {
        width: '100%',
        aspectRatio: 1,
        backgroundColor: COLORS.background,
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
        fontSize: 48,
    },
    productInfo: {
        padding: SPACING.sm,
    },
    productName: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.text.primary,
        marginBottom: 4,
        minHeight: 40,
    },
    productCategory: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.text.secondary,
        marginBottom: SPACING.sm,
    },
    productFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    productPrice: {
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    productStock: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.success,
    },
    outOfStock: {
        color: COLORS.danger,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: SPACING.md,
        fontSize: FONT_SIZES.md,
        color: COLORS.text.secondary,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.xl,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: SPACING.md,
    },
    emptyText: {
        fontSize: FONT_SIZES.lg,
        fontWeight: '600',
        color: COLORS.text.primary,
        marginBottom: SPACING.xs,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text.secondary,
        textAlign: 'center',
    },
});
