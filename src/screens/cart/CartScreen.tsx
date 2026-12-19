
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getCart,
  updateCartQuantity,
  removeFromCart,
} from '../../services/cartService';

interface CartProduct {
  id: string;
  title: string;
  price: string | number;
  images: string[];
  stockCount: number;
}

interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: CartProduct;
}

interface Props {
  onBack: () => void;
  onCheckout: () => void;
}

export default function CartScreen({ onBack, onCheckout }: Props) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    try {
      const data = await getCart();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert(
        'Cart Error',
        error instanceof Error ? error.message : 'Could not load cart.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const changeQuantity = async (
    item: CartItem,
    newQuantity: number,
  ) => {
    if (newQuantity < 1 || newQuantity > item.product.stockCount) {
      return;
    }

    try {
      setUpdatingId(item.id);

      const updated = await updateCartQuantity(
        item.productId,
        newQuantity,
      );

      setItems((current) =>
        current.map((cartItem) =>
          cartItem.id === item.id ? updated : cartItem,
        ),
      );
    } catch (error) {
      Alert.alert(
        'Quantity Error',
        error instanceof Error ? error.message : 'Could not update quantity.',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteItem = (item: CartItem) => {
    Alert.alert(
      'Remove Product',
      `Remove ${item.product.title} from your cart?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setUpdatingId(item.id);
              await removeFromCart(item.productId);
              setItems((current) =>
                current.filter((cartItem) => cartItem.id !== item.id),
              );
            } catch (error) {
              Alert.alert(
                'Remove Error',
                error instanceof Error
                  ? error.message
                  : 'Could not remove product.',
              );
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ],
    );
  };

  const formatPrice = (price: string | number) =>
    `Rs. ${Number(price).toLocaleString('en-LK')}`;

  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.product.price) * item.quantity,
    0,
  );

  const renderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.card}>
      <Image
        source={
          item.product.images?.[0]
            ? { uri: item.product.images[0] }
            : require('../../../assets/icon.png')
        }
        style={styles.image}
        resizeMode="contain"
      />

      <View style={styles.details}>
        <Text style={styles.productTitle} numberOfLines={2}>
          {item.product.title}
        </Text>

        <Text style={styles.price}>
          {formatPrice(item.product.price)}
        </Text>

        <View style={styles.quantityRow}>
          <TouchableOpacity
            style={styles.quantityButton}
            disabled={updatingId === item.id || item.quantity <= 1}
            onPress={() => changeQuantity(item, item.quantity - 1)}
          >
            <Text style={styles.quantityText}>−</Text>
          </TouchableOpacity>

          <Text style={styles.quantity}>{item.quantity}</Text>

          <TouchableOpacity
            style={styles.quantityButton}
            disabled={
              updatingId === item.id ||
              item.quantity >= item.product.stockCount
            }
            onPress={() => changeQuantity(item, item.quantity + 1)}
          >
            <Text style={styles.quantityText}>+</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.removeButton}
            disabled={updatingId === item.id}
            onPress={() => deleteItem(item)}
          >
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
        </View>

        {updatingId === item.id && (
          <ActivityIndicator color="#1769FF" />
        )}

        <Text style={styles.itemTotal}>
          Total: {formatPrice(Number(item.product.price) * item.quantity)}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>My Cart</Text>
        <View style={styles.headerSpace} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#1769FF" style={styles.loader} />
      ) : items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Add some products to get started.
          </Text>
          <TouchableOpacity style={styles.shopButton} onPress={onBack}>
            <Text style={styles.shopButtonText}>Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
          />

          <View style={styles.summary}>
            <Text style={styles.summaryLabel}>
              Subtotal ({items.length} products)
            </Text>
            <Text style={styles.summaryTotal}>
              {formatPrice(total)}
            </Text>
            <Text style={styles.note}>
              Delivery charges are calculated at checkout.
            </Text>
            <TouchableOpacity
  style={styles.checkoutButton}
  onPress={onCheckout}
>
  <Text style={styles.checkoutButtonText}>
    Proceed to Checkout →
  </Text>
</TouchableOpacity>
          </View>
        </>
      )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backText: {
    color: '#1769FF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#172033',
  },
  headerSpace: {
    width: 45,
  },
  loader: {
    marginTop: 50,
  },
  list: {
    padding: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
  },
  image: {
    width: 105,
    height: 120,
    backgroundColor: '#F7F8FA',
    borderRadius: 8,
  },
  details: {
    flex: 1,
    marginLeft: 12,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#172033',
  },
  price: {
    color: '#1769FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 7,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  quantityButton: {
    backgroundColor: '#E9F0FF',
    width: 30,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    fontSize: 20,
    color: '#1769FF',
    fontWeight: 'bold',
  },
  quantity: {
    marginHorizontal: 12,
    fontSize: 16,
    fontWeight: 'bold',
  },
  removeButton: {
    marginLeft: 'auto',
  },
  removeText: {
    color: '#DC3545',
    fontWeight: '600',
  },
  itemTotal: {
    fontSize: 13,
    color: '#555555',
    marginTop: 10,
  },
  summary: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  summaryLabel: {
    color: '#666666',
    fontSize: 15,
  },
  summaryTotal: {
    color: '#1769FF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  note: {
    color: '#888888',
    fontSize: 12,
    marginTop: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },
  emptyTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#172033',
  },
  emptySubtitle: {
    color: '#777777',
    marginTop: 10,
  },
  shopButton: {
    backgroundColor: '#1769FF',
    padding: 14,
    borderRadius: 9,
    marginTop: 20,
  },
  shopButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  checkoutButton: {
  backgroundColor: '#1769FF',
  padding: 16,
  borderRadius: 10,
  alignItems: 'center',
  marginTop: 16,
},
checkoutButtonText: {
  color: '#FFFFFF',
  fontSize: 16,
  fontWeight: 'bold',
},
});
