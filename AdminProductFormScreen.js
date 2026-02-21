import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Image,
    Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, API_BASE_URL } from './constants';
// axios removed - using fetch API instead

export default function AdminProductFormScreen({ onBack, editProduct = null }) {
    const [name, setName] = useState(editProduct?.name || '');
    const [description, setDescription] = useState(editProduct?.description || '');
    const [price, setPrice] = useState(editProduct?.price?.toString() || '');
    const [stock, setStock] = useState(editProduct?.stock?.toString() || '');
    const [categoryId, setCategoryId] = useState(editProduct?.categoryId || null);
    const [categories, setCategories] = useState([]);
    const [images, setImages] = useState([]);
    const [video, setVideo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showNewCategoryModal, setShowNewCategoryModal] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');

    // Refs for web file inputs
    const imageInputRef = useRef(null);
    const videoInputRef = useRef(null);

    useEffect(() => {
        fetchCategories();
        requestPermissions();
    }, []);

    const requestPermissions = async () => {
        // Only request permissions on mobile
        if (Platform.OS !== 'web') {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Required', 'Please enable media library access to upload images/videos');
            }
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/categories/active`);
            const data = await response.json();
            setCategories(data);
            if (!categoryId && data.length > 0) {
                setCategoryId(data[0].id);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const pickImages = async () => {
        if (Platform.OS === 'web') {
            // Use HTML input for web
            imageInputRef.current?.click();
        } else {
            try {
                const result = await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ImagePicker.MediaTypeOptions.Images,
                    allowsMultipleSelection: true,
                    quality: 0.8,
                });

                if (!result.canceled && result.assets) {
                    setImages([...images, ...result.assets]);
                }
            } catch (error) {
                Alert.alert('Error', 'Failed to pick images');
            }
        }
    };

    const handleImageInputChange = (event) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            const newImages = Array.from(files).map(file => ({
                uri: URL.createObjectURL(file),
                file: file,  // Store actual file for upload
            }));
            setImages([...images, ...newImages]);
        }
    };

    const pickVideo = async () => {
        if (Platform.OS === 'web') {
            // Use HTML input for web
            videoInputRef.current?.click();
        } else {
            try {
                const result = await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ImagePicker.MediaTypeOptions.Videos,
                    quality: 0.8,
                });

                if (!result.canceled && result.assets && result.assets[0]) {
                    setVideo(result.assets[0]);
                }
            } catch (error) {
                Alert.alert('Error', 'Failed to pick video');
            }
        }
    };

    const handleVideoInputChange = (event) => {
        const file = event.target.files?.[0];
        if (file) {
            setVideo({
                uri: URL.createObjectURL(file),
                file: file,  // Store actual file for upload
            });
        }
    };

    const handleSave = async () => {
        if (!name || !price || !stock || !categoryId) {
            Alert.alert('Validation Error', 'Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            // Step 1: Create the product
            const productData = {
                name,
                description,
                price: parseFloat(price),
                stock: parseInt(stock),
                categoryId,
                active: true,
            };

            const url = editProduct
                ? `${API_BASE_URL}/products/${editProduct.id}`
                : `${API_BASE_URL}/products`;

            const method = editProduct ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData),
            });

            const product = await response.json();

            // Step 2: Upload images if any
            if (images.length > 0) {
                const formData = new FormData();
                images.forEach((img, index) => {
                    if (Platform.OS === 'web' && img.file) {
                        // Web: use the File object directly
                        formData.append('files', img.file);
                    } else {
                        // Mobile: use URI with metadata
                        formData.append('files', {
                            uri: img.uri,
                            name: `image_${index}.jpg`,
                            type: 'image/jpeg',
                        });
                    }
                });

                await fetch(`${API_BASE_URL}/products/${product.id}/images`, {
                    method: 'POST',
                    body: formData,
                });
            }

            // Step 3: Upload video if any
            if (video) {
                const formData = new FormData();
                if (Platform.OS === 'web' && video.file) {
                    // Web: use the File object directly
                    formData.append('file', video.file);
                } else {
                    // Mobile: use URI with metadata
                    formData.append('file', {
                        uri: video.uri,
                        name: 'video.mp4',
                        type: 'video/mp4',
                    });
                }

                await fetch(`${API_BASE_URL}/products/${product.id}/video`, {
                    method: 'POST',
                    body: formData,
                });
            }

            Alert.alert('Success', `Product ${editProduct ? 'updated' : 'created'} successfully!`);
            onBack();
        } catch (error) {
            console.error('Error saving product:', error);
            Alert.alert('Error', 'Failed to save product');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCategory = async () => {
        if (!newCategoryName.trim()) {
            Alert.alert('Error', 'Please enter a category name');
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/categories`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newCategoryName, active: true }),
            });

            const newCategory = await response.json();
            setCategories([...categories, newCategory]);
            setCategoryId(newCategory.id);
            setNewCategoryName('');
            setShowNewCategoryModal(false);
            Alert.alert('Success', 'Category created successfully!');
        } catch (error) {
            Alert.alert('Error', 'Failed to create category');
        }
    };

    return (
        <View style={styles.container}>
            {/* Hidden file inputs for web */}
            {Platform.OS === 'web' && (
                <>
                    <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        style={{ display: 'none' }}
                        onChange={handleImageInputChange}
                    />
                    <input
                        ref={videoInputRef}
                        type="file"
                        accept="video/*"
                        style={{ display: 'none' }}
                        onChange={handleVideoInputChange}
                    />
                </>
            )}
            <LinearGradient
                colors={[COLORS.secondary, COLORS.primary]}
                style={styles.header}
            >
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {editProduct ? 'Edit Product' : 'Add New Product'}
                </Text>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Product Name *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter product name"
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Enter product description"
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={4}
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: SPACING.sm }]}>
                        <Text style={styles.label}>Price (₹) *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="0.00"
                            value={price}
                            onChangeText={setPrice}
                            keyboardType="decimal-pad"
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Stock *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="0"
                            value={stock}
                            onChangeText={setStock}
                            keyboardType="number-pad"
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Category *</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {categories.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[
                                    styles.categoryChip,
                                    categoryId === cat.id && styles.categoryChipActive,
                                ]}
                                onPress={() => setCategoryId(cat.id)}
                            >
                                <Text
                                    style={[
                                        styles.categoryChipText,
                                        categoryId === cat.id && styles.categoryChipTextActive,
                                    ]}
                                >
                                    {cat.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity
                            style={styles.createCategoryChip}
                            onPress={() => setShowNewCategoryModal(true)}
                        >
                            <Text style={styles.createCategoryText}>+ Create New</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>

                {/* Image Upload Section */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Product Images</Text>
                    <TouchableOpacity style={styles.uploadButton} onPress={pickImages}>
                        <Text style={styles.uploadButtonText}>📷 Add Images</Text>
                    </TouchableOpacity>
                    {images.length > 0 && (
                        <ScrollView horizontal style={styles.imagePreviewContainer}>
                            {images.map((img, index) => (
                                <View key={index} style={styles.imagePreview}>
                                    <Image source={{ uri: img.uri }} style={styles.previewImage} />
                                    <TouchableOpacity
                                        style={styles.removeButton}
                                        onPress={() => setImages(images.filter((_, i) => i !== index))}
                                    >
                                        <Text style={styles.removeButtonText}>×</Text>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>
                    )}
                </View>

                {/* Video Upload Section */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Product Video</Text>
                    <TouchableOpacity style={styles.uploadButton} onPress={pickVideo}>
                        <Text style={styles.uploadButtonText}>🎥 Add Video</Text>
                    </TouchableOpacity>
                    {video && (
                        <View style={styles.videoPreview}>
                            <Text style={styles.videoText}>📹 {video.fileName || 'Video selected'}</Text>
                            <TouchableOpacity onPress={() => setVideo(null)}>
                                <Text style={styles.removeText}>Remove</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSave}
                    disabled={loading}
                >
                    <LinearGradient
                        colors={[COLORS.primary, COLORS.secondary]}
                        style={styles.saveButtonGradient}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={styles.saveButtonText}>
                                {editProduct ? 'Update Product' : 'Create Product'}
                            </Text>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </ScrollView>

            {/* Create Category Modal */}
            {showNewCategoryModal && (
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitle}>Create New Category</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter category name"
                            value={newCategoryName}
                            onChangeText={setNewCategoryName}
                            autoFocus
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => {
                                    setShowNewCategoryModal(false);
                                    setNewCategoryName('');
                                }}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.createButton]}
                                onPress={handleCreateCategory}
                            >
                                <Text style={styles.createButtonText}>Create</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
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
    content: {
        flex: 1,
        padding: SPACING.md,
    },
    inputGroup: {
        marginBottom: SPACING.lg,
    },
    label: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.text.primary,
        marginBottom: SPACING.sm,
    },
    input: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        fontSize: FONT_SIZES.md,
        color: COLORS.text.primary,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
    },
    categoryChip: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: RADIUS.lg,
        backgroundColor: COLORS.background,
        marginRight: SPACING.sm,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    categoryChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    categoryChipText: {
        color: COLORS.text.secondary,
        fontWeight: '600',
    },
    categoryChipTextActive: {
        color: COLORS.white,
    },
    uploadButton: {
        backgroundColor: COLORS.white,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: COLORS.primary,
        borderRadius: RADIUS.md,
        padding: SPACING.lg,
        alignItems: 'center',
    },
    uploadButtonText: {
        color: COLORS.primary,
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
    },
    imagePreviewContainer: {
        marginTop: SPACING.md,
    },
    imagePreview: {
        marginRight: SPACING.sm,
        position: 'relative',
    },
    previewImage: {
        width: 100,
        height: 100,
        borderRadius: RADIUS.md,
    },
    removeButton: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: COLORS.danger,
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    removeButtonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    videoPreview: {
        marginTop: SPACING.md,
        backgroundColor: COLORS.white,
        padding: SPACING.md,
        borderRadius: RADIUS.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    videoText: {
        color: COLORS.text.primary,
        fontSize: FONT_SIZES.md,
    },
    removeText: {
        color: COLORS.danger,
        fontWeight: '600',
    },
    saveButton: {
        marginTop: SPACING.md,
        marginBottom: SPACING.xl,
        borderRadius: RADIUS.md,
        overflow: 'hidden',
    },
    saveButtonGradient: {
        padding: SPACING.lg,
        alignItems: 'center',
    },
    saveButtonText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.lg,
        fontWeight: 'bold',
    },
    createCategoryChip: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: RADIUS.lg,
        backgroundColor: COLORS.background,
        marginRight: SPACING.sm,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: COLORS.primary,
    },
    createCategoryText: {
        color: COLORS.primary,
        fontWeight: '600',
    },
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    modalContainer: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.md,
        padding: SPACING.lg,
        width: '80%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: 'bold',
        color: COLORS.text.primary,
        marginBottom: SPACING.lg,
        textAlign: 'center',
    },
    modalButtons: {
        flexDirection: 'row',
        marginTop: SPACING.lg,
        gap: SPACING.md,
    },
    modalButton: {
        flex: 1,
        padding: SPACING.md,
        borderRadius: RADIUS.sm,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cancelButtonText: {
        color: COLORS.text.secondary,
        fontWeight: '600',
    },
    createButton: {
        backgroundColor: COLORS.primary,
    },
    createButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
});
