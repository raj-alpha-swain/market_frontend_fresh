import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import { Video } from 'expo-av';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from './constants';

export default function VideoPlayer({ videoUrl, style }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const videoRef = useRef(null);

    const handlePlayPause = async () => {
        if (!videoRef.current) return;

        if (isPlaying) {
            await videoRef.current.pauseAsync();
        } else {
            await videoRef.current.playAsync();
        }
        setIsPlaying(!isPlaying);
    };

    const handleDownload = () => {
        if (Platform.OS === 'web') {
            // For web, open video in new tab for download
            window.open(videoUrl, '_blank');
        } else {
            // For mobile, this would require additional permissions and logic
            alert('Download functionality coming soon for mobile');
        }
    };

    if (!videoUrl) {
        return (
            <View style={[styles.container, style]}>
                <Text style={styles.noVideoText}>No video available</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, style]}>
            <Video
                ref={videoRef}
                source={{ uri: videoUrl }}
                style={styles.video}
                useNativeControls={Platform.OS !== 'web'} // Use native controls on mobile
                resizeMode="contain"
                onLoad={() => setIsLoading(false)}
                onError={(error) => {
                    console.error('Video load error:', error);
                    setIsLoading(false);
                }}
            />

            {isLoading && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>Loading video...</Text>
                </View>
            )}

            <View style={styles.controls}>
                <TouchableOpacity
                    style={styles.controlButton}
                    onPress={handlePlayPause}
                >
                    <Text style={styles.controlIcon}>{isPlaying ? '⏸️' : '▶️'}</Text>
                    <Text style={styles.controlText}>{isPlaying ? 'Pause' : 'Play'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.controlButton}
                    onPress={handleDownload}
                >
                    <Text style={styles.controlIcon}>⬇️</Text>
                    <Text style={styles.controlText}>Download</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.md,
        overflow: 'hidden',
    },
    video: {
        width: '100%',
        height: 250,
        backgroundColor: '#000',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: COLORS.white,
        marginTop: SPACING.sm,
        fontSize: FONT_SIZES.sm,
    },
    noVideoText: {
        textAlign: 'center',
        padding: SPACING.xl,
        color: COLORS.text.secondary,
        fontSize: FONT_SIZES.md,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: SPACING.md,
        backgroundColor: COLORS.background,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    controlButton: {
        alignItems: 'center',
        padding: SPACING.sm,
    },
    controlIcon: {
        fontSize: 32,
        marginBottom: SPACING.xs,
    },
    controlText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text.primary,
        fontWeight: '600',
    },
});
