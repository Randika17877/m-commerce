
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Product } from '../../services/productService';
import { addToCart } from '../../services/cartService';

interface Props {
  product: Product;
  onBack: () => void;
}

export default function ProductDetailsScreen({
  product,
  onBack,
}: Props) {
  const [adding, setAdding] = useState(false);

  const formatPrice = (price: string | number) =>
    `Rs. ${Number(price).toLocaleString('en-LK')}`;

  const handleAddToCart = async () => {
    if (product.stockCount < 1) {
      Alert.alert('Out of Stock', 'This product is currently unavailable.');
      return;
    }

    try {
      setAdding(true);

      await addToCart(product.id, 1);

      Alert.alert(
        'Added to Cart',
        `${product.title} has been added to your cart.`,
      );
    } catch (error) {
      Alert.alert(
        'Cart Error',
        error instanceof Error
          ? error.message
          : 'Could not add product to cart.',
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
    <ScrollView style={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>← Back to Products</Text>
      </TouchableOpacity>

      <Image
        source={
          product.images?.[0]
            ? { uri: product.images[0] }
            : require('../../../assets/icon.png')
        }
        style={styles.image}
        resizeMode="contain"
      />

      <View style={styles.content}>
        <Text style={styles.title}>{product.title}</Text>

        <Text style={styles.price}>
          {formatPrice(product.price)}
        </Text>

        <Text style={styles.stock}>
          {product.stockCount > 0
            ? `In Stock (${product.stockCount})`
            : 'Out of Stock'}
        </Text>

        <Text style={styles.heading}>Description</Text>
        <Text style={styles.description}>
          {product.description || 'Product description will be updated soon.'}
        </Text>

        <Text style={styles.heading}>Product Information</Text>

        <Text style={styles.info}>
          Category: {product.category?.name || 'Not specified'}
        </Text>

        <Text style={styles.info}>
          Rating: {product.rating} ({product.reviewCount} reviews)
        </Text>

        <TouchableOpacity
          style={[
            styles.cartButton,
            (adding || product.stockCount < 1) && styles.disabledButton,
          ]}
          onPress={handleAddToCart}
          disabled={adding || product.stockCount < 1}
          activeOpacity={0.85}
        >
          {adding ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.cartButtonText}>
              {product.stockCount < 1 ? 'Out of Stock' : '🛒 Add to Cart'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  </SafeAreaView>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    padding: 18,
  },
  backText: {
    color: '#1769FF',
    fontSize: 16,
    fontWeight: '600',
  },
  image: {
    width: '100%',
    height: 300,
    backgroundColor: '#F7F8FA',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#172033',
  },
  price: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#1769FF',
    marginTop: 12,
  },
  stock: {
    color: '#168447',
    marginTop: 10,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 8,
    color: '#172033',
  },
  description: {
    fontSize: 15,
    color: '#666666',
    lineHeight: 23,
  },
  info: {
    fontSize: 15,
    color: '#555555',
    marginTop: 8,
  },
  cartButton: {
    backgroundColor: '#1769FF',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 30,
  },
  disabledButton: {
    backgroundColor: '#999999',
  },
  cartButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
