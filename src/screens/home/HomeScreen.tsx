
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Product, getProducts } from '../../services/productService';
import { logoutUser } from '../../services/authService';
import ProductDetailsScreen from '../products/ProductDetailsScreen';
import CartScreen from '../cart/CartScreen';
import { getCart } from '../../services/cartService';
import CheckoutScreen from '../checkout/CheckoutScreen';
import AddAddressScreen from '../checkout/AddAddressScreen';

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const loadProducts = useCallback(async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      Alert.alert(
        'Products Error',
        error instanceof Error ? error.message : 'Could not load products.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const loadCartCount = useCallback(async () => {
    try {
      const data = await getCart();

      const count = Array.isArray(data)
        ? data.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0,
          )
        : 0;

      setCartCount(count);
    } catch (error) {
      console.log('Cart count error:', error);
    }
  }, []);

  useEffect(() => {
    loadCartCount();
  }, [loadCartCount]);

  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase()),
  );

  const formatPrice = (price: string | number) =>
    `Rs. ${Number(price).toLocaleString('en-LK')}`;

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      activeOpacity={0.85}
      onPress={() => setSelectedProduct(item)}
    >
      <Image
        source={
          item.images?.[0]
            ? { uri: item.images[0] }
            : require('../../../assets/icon.png')
        }
        style={styles.productImage}
        resizeMode="contain"
      />

      <Text style={styles.productTitle} numberOfLines={2}>
        {item.title}
      </Text>

      <Text style={styles.productPrice}>
        {formatPrice(item.price)}
      </Text>

      <Text style={styles.productStock}>
        {item.stockCount > 0
          ? `In Stock (${item.stockCount})`
          : 'Out of Stock'}
      </Text>

      <Text style={styles.productRating}>
        ★ {item.rating} ({item.reviewCount} reviews)
      </Text>
    </TouchableOpacity>
  );

  if (showAddAddress) {
  return (
    <AddAddressScreen
      onBack={() => setShowAddAddress(false)}
      onSaved={() => setShowAddAddress(false)}
    />
  );
}

if (showCheckout) {
  return (
    <CheckoutScreen
      onBack={() => setShowCheckout(false)}
      onAddAddress={() => setShowAddAddress(true)}
      onOrderPlaced={() => {
        setShowCheckout(false);
        setShowCart(false);
        loadCartCount();
      }}
    />
  );
}

  if (showCart) {
    return (
      <CartScreen
        onBack={() => {
          setShowCart(false);
          loadCartCount();
        }}
        onCheckout={() => setShowCheckout(true)}
      />
    );
  }

  if (selectedProduct) {
    return (
      <ProductDetailsScreen
        product={selectedProduct}
        onBack={() => {
          setSelectedProduct(null);
          loadCartCount();
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>M-COMMERCE</Text>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            style={styles.cartHeaderButton}
            onPress={() => setShowCart(true)}
          >
            <Text style={styles.cartHeaderText}>
              🛒 Cart ({cartCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              Alert.alert('Logout', 'Are you sure you want to logout?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Logout',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await logoutUser();
                    } catch {
                      Alert.alert('Error', 'Logout failed.');
                    }
                  },
                },
              ])
            }
          >
            <Text style={styles.logout}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadProducts();
            }}
          />
        }
      >
        <View style={styles.welcome}>
          <Text style={styles.welcomeTitle}>Welcome to M-Commerce</Text>
          <Text style={styles.welcomeSubtitle}>
            Discover the latest smartphones and accessories.
          </Text>
        </View>

        <TextInput
          style={styles.search}
          placeholder="Search products..."
          value={search}
          onChangeText={setSearch}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Products</Text>
          <Text style={styles.productCount}>
            {filteredProducts.length} products
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#1769FF"
            style={styles.loader}
          />
        ) : filteredProducts.length === 0 ? (
          <Text style={styles.empty}>
            No products found.
          </Text>
        ) : (
          <FlatList
            data={filteredProducts}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={styles.productRow}
            contentContainerStyle={styles.productList}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#1769FF',
  },
  logout: {
    color: '#E53935',
    fontWeight: '600',
  },
  welcome: {
    backgroundColor: '#1769FF',
    margin: 16,
    padding: 22,
    borderRadius: 16,
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
  },
  welcomeSubtitle: {
    color: '#EAF1FF',
    marginTop: 8,
    fontSize: 14,
  },
  search: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 12,
    fontSize: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#172033',
  },
  productCount: {
    color: '#777777',
    fontSize: 12,
  },
  productList: {
    paddingHorizontal: 12,
    paddingBottom: 25,
  },
  productRow: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    height: 135,
    backgroundColor: '#F7F8FA',
    borderRadius: 10,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172033',
    marginTop: 10,
    minHeight: 36,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1769FF',
    marginTop: 7,
  },
  productStock: {
    fontSize: 12,
    color: '#168447',
    marginTop: 6,
  },
  productRating: {
    fontSize: 12,
    color: '#D99500',
    marginTop: 5,
  },
  loader: {
    marginTop: 40,
  },
  empty: {
    textAlign: 'center',
    color: '#777777',
    marginTop: 35,
  },
  cartHeaderButton: {
    backgroundColor: '#EAF1FF',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    marginRight: 12,
  },
  cartHeaderText: {
    color: '#1769FF',
    fontWeight: 'bold',
    fontSize: 13,
  },
});
