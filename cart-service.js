// Cart Service for managing shopping cart
import { API_BASE_URL } from './constants';

export const CartService = {
    // Get user's cart
    async getCart() {
        try {
            const response = await fetch(`${API_BASE_URL}/cart`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch cart');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Get cart error:', error);
            throw error;
        }
    },

    // Add product to cart
    async addToCart(productId, quantity = 1) {
        try {
            const response = await fetch(`${API_BASE_URL}/cart/items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ productId, quantity }),
            });
            
            if (!response.ok) {
                throw new Error('Failed to add to cart');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Add to cart error:', error);
            throw error;
        }
    },

    // Update cart item quantity
    async updateCartItem(itemId, quantity) {
        try {
            const response = await fetch(`${API_BASE_URL}/cart/items/${itemId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ quantity }),
            });
            
            if (!response.ok) {
                throw new Error('Failed to update cart item');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Update cart item error:', error);
            throw error;
        }
    },

    // Remove item from cart
    async removeFromCart(itemId) {
        try {
            const response = await fetch(`${API_BASE_URL}/cart/items/${itemId}`, {
                method: 'DELETE',
            });
            
            if (!response.ok) {
                throw new Error('Failed to remove from cart');
            }
            
            return true;
        } catch (error) {
            console.error('Remove from cart error:', error);
            throw error;
        }
    },

    // Clear entire cart
    async clearCart() {
        try {
            const response = await fetch(`${API_BASE_URL}/cart/clear`, {
                method: 'DELETE',
            });
            
            if (!response.ok) {
                throw new Error('Failed to clear cart');
            }
            
            return true;
        } catch (error) {
            console.error('Clear cart error:', error);
            throw error;
        }
    },
};
