import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Dimensions,
    Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from './constants';
// import VideoPlayer from './VideoPlayer'; // Temporarily disabled

const { width } = Dimensions.get('window');

export default function ProductDetailScreen({ product, onClose, onAddToCart }) {
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [showFullScreenImage, setShowFullScreenImage] = useState(false);

    if (!product) return null;

    const hasImages = product.images && product.images.length > 0;
    const hasVideo = product.videoUrl;

    return (
        <Modal visible animationType="slide" onRequestClose={onClose}>
            <View style={styles.container}>
                {/* Header */}
                <LinearGradient
                    colors={[COLORS.secondary, COLORS.primary]}
                    style={styles.header}
                >
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Product Details</Text>
                </LinearGradient>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Image Gallery */}
                    {hasImages && (
                        <View style={styles.imageSection}>
                            <TouchableOpacity
                                onPress={() => setShowFullScreenImage(true)}
                                activeOpacity={0.9}
                            >
                                <Image
                                    source={{ uri: product.images[selectedImageIndex].imageUrl }}
                                    style={styles.mainImage}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>

                            {/* Image Thumbnails */}
                            {product.images.length > 1 && (
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    style={styles.thumbnailContainer}
                                >
                                    {product.images.map((image, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            onPress={() => setSelectedImageIndex(index)}
                                            style={[
                                                styles.thumbnail,
                                                selectedImageIndex === index && styles.thumbnailActive,
                                            ]}
                                        >
                                            <Image
                                                source={{ uri: image.imageUrl }}
                                                style={styles.thumbnailImage}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            )}
                        </View>
                    )}

                    {/* Video Player */}
                    {hasVideo && (
                        <View style={styles.videoSection}>
                            <Text style={styles.sectionTitle}>Product Video</Text>
                            <View style={styles.videoPlaceholder}>
                                <Text style={styles.videoPlaceholderText}>
                                    🎥 Video Available
                                </Text>
                                <Text style={styles.videoPlaceholderSubtext}>
                                    Video URL: {product.videoUrl}
                                </Text>
                            </View>
                            {/* <VideoPlayer videoUrl={product.videoUrl} /> */}
                        </View>
                    )}

                    {/* Product Info */}
                    <View style={styles.infoSection}>
                        <View style={styles.nameRow}>
                            <Text style={styles.productName}>{product.name}</Text>
                            <View style={styles.categoryBadge}>
                                <Text style={styles.categoryBadgeText}>{product.categoryName}</Text>
                            </View>
                        </View>

                        <Text style={styles.productPrice}>₹{product.price}</Text>

                        <View style={styles.stockRow}>
                            <Text style={[
                                styles.stockText,
                                product.stock === 0 && styles.outOfStock
                            ]}>
                                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                            </Text>
                            {product.stock > 0 && product.stock < 10 && (
                                <Text style={styles.lowStockText}>⚠️ Only {product.stock} left!</Text>
                            )}
                        </View>

                        {product.description && (
                            <View style={styles.descriptionSection}>
                                <Text style={styles.sectionTitle}>Description</Text>
                                <Text style={styles.descriptionText}>{product.description}</Text>
                            </View>
                        )}
                    </View>
                </ScrollView>

                {/* Add to Cart Button */}
                {product.stock > 0 && (
                    <View style={styles.footer}>
                        <TouchableOpacity
                            style={styles.addToCartButton}
                            onPress={() => onAddToCart && onAddToCart(product)}
                        >
                            <LinearGradient
                                colors={[COLORS.primary, COLORS.secondary]}
                                style={styles.addToCartGradient}
                            >
                                <Text style={styles.addToCartText}>🛒 Add to Cart</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Full Screen Image Modal */}
                {showFullScreenImage && (
                    <Modal visible animationType="fade" onRequestClose={() => setShowFullScreenImage(false)}>
                        <View style={styles.fullScreenContainer}>
                            <TouchableOpacity
                                style={styles.fullScreenClose}
                                onPress={() => setShowFullScreenImage(false)}
                            >
                                <Text style={styles.fullScreenCloseText}>✕</Text>
                            </TouchableOpacity>
                            <ScrollView
                                horizontal
                                pagingEnabled
                                showsHorizontalScrollIndicator={false}
                            >
                                {product.images.map((image, index) => (
                                    <Image
                                        key={index}
                                        source={{ uri: image.imageUrl }}
                                        style={styles.fullScreenImage}
                                        resizeMode="contain"
                                    />
                                ))}
                            </ScrollView>
                        </View>
                    </Modal>
                )}
            </View>
        </Modal>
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
    closeButton: {
        marginBottom: SPACING.sm,
    },
    closeButtonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    imageSection: {
        marginBottom: SPACING.lg,
    },
    mainImage: {
        width: width,
        height: width,
        backgroundColor: COLORS.background,
    },
    thumbnailContainer: {
        padding: SPACING.md,
    },
    thumbnail: {
        marginRight: SPACING.sm,
        borderWidth: 2,
        borderColor: 'transparent',
        borderRadius: RADIUS.md,
        overflow: 'hidden',
    },
    thumbnailActive: {
        borderColor: COLORS.primary,
    },
    thumbnailImage: {
        width: 60,
        height: 60,
    },
    videoSection: {
        padding: SPACING.md,
        marginBottom: SPACING.lg,
    },
    videoPlaceholder: {
        backgroundColor: COLORS.black + '20',
        padding: SPACING.lg,
        borderRadius: RADIUS.md,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 120,
    },
    videoPlaceholderText: {
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: SPACING.xs,
    },
    videoPlaceholderSubtext: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text.secondary,
        textAlign: 'center',
    },
    infoSection: {
        padding: SPACING.md,
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.sm,
    },
    productName: {
        flex: 1,
        fontSize: FONT_SIZES.xxl,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginRight: SPACING.sm,
    },
    categoryBadge: {
        backgroundColor: COLORS.primary + '20',
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xs,
        borderRadius: RADIUS.sm,
    },
    categoryBadgeText: {
        color: COLORS.primary,
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
    },
    productPrice: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SPACING.md,
    },
    stockRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    stockText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.success,
        fontWeight: '600',
        marginRight: SPACING.md,
    },
    outOfStock: {
        color: COLORS.danger,
    },
    lowStockText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.warning,
        fontWeight: '600',
    },
    descriptionSection: {
        marginTop: SPACING.md,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: SPACING.sm,
    },
    descriptionText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.text.secondary,
        lineHeight: 24,
    },
    footer: {
        padding: SPACING.md,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    addToCartButton: {
        borderRadius: RADIUS.md,
        overflow: 'hidden',
    },
    addToCartGradient: {
        padding: SPACING.lg,
        alignItems: 'center',
    },
    addToCartText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
    },
    fullScreenContainer: {
        flex: 1,
        backgroundColor: COLORS.black,
        justifyContent: 'center',
    },
    fullScreenClose: {
        position: 'absolute',
        top: 50,
        right: SPACING.lg,
        zIndex: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullScreenCloseText: {
        color: COLORS.white,
        fontSize: 24,
        fontWeight: 'bold',
    },
    fullScreenImage: {
        width: width,
        height: '100%',
    },
});
