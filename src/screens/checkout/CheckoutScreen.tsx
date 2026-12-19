
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Address,
  getAddresses,
} from '../../services/addressService';

import { getCart } from '../../services/cartService';
import { createOrder } from '../../services/orderService';
import PayHere from '@payhere/payhere-mobilesdk-reactnative';
import { createPayHereCheckout } from '../../services/paymentService';

interface Props {
  onBack: () => void;
  onAddAddress: () => void;
  onOrderPlaced: () => void;
}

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

export default function CheckoutScreen({
  onBack,
  onAddAddress,
  onOrderPlaced,
}: Props) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);

  const loadCheckoutData = useCallback(async () => {
    try {
      setLoading(true);

      const [addressData, cartData] = await Promise.all([
        getAddresses(),
        getCart(),
      ]);

      setAddresses(addressData);
      setCartItems(Array.isArray(cartData) ? cartData : []);

      const defaultAddress = addressData.find(
        (address) => address.isDefault,
      );

      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      } else if (addressData.length > 0) {
        setSelectedAddressId(addressData[0].id);
      }
    } catch (error) {
      Alert.alert(
        'Checkout Error',
        error instanceof Error
          ? error.message
          : 'Could not load checkout information.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCheckoutData();
  }, [loadCheckoutData]);

  const formatPrice = (price: string | number) =>
    `Rs. ${Number(price).toLocaleString('en-LK')}`;

  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum + Number(item.product.price) * item.quantity,
    0,
  );

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Please add products before placing an order.');
      return;
    }

    if (!selectedAddressId) {
      Alert.alert('Delivery Address', 'Please select a delivery address.');
      return;
    }

    try {
      setPlacingOrder(true);

      let orderId = pendingOrderId;

      if (!orderId) {
        const order = await createOrder(selectedAddressId);
        orderId = order.id;
        setPendingOrderId(orderId);
      }

      const checkout = await createPayHereCheckout(orderId);

      PayHere.startPayment(
        checkout.payment,
        (paymentId) => {
          Alert.alert(
            'Payment Submitted',
            `PayHere payment ID: ${paymentId}\n\nYour payment is awaiting server confirmation.`,
            [{ text: 'OK', onPress: onOrderPlaced }],
          );
        },
        (error) => {
          Alert.alert(
            'Payment Error',
            String(error || 'The payment could not be completed.'),
          );
        },
        () => {
          Alert.alert(
            'Payment Cancelled',
            'Your order is still pending. You can try paying again.',
          );
        },
      );
    } catch (error) {
      Alert.alert(
        'Checkout Error',
        error instanceof Error
          ? error.message
          : 'Could not start PayHere checkout. Please try again.',
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#1769FF"
          style={{ marginTop: 60 }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>← Back to Cart</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 70 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>
          Delivery Address
        </Text>

        {addresses.length === 0 ? (
          <View style={styles.emptyAddress}>
            <Text style={styles.emptyText}>
              You haven't added a delivery address yet.
            </Text>
          </View>
        ) : (
          addresses.map((address) => (
            <TouchableOpacity
              key={address.id}
              style={[
                styles.addressCard,
                selectedAddressId === address.id &&
                  styles.selectedAddress,
              ]}
              onPress={() => setSelectedAddressId(address.id)}
            >
              <View style={styles.addressHeader}>
                <Text style={styles.addressName}>
                  {address.fullName}
                </Text>

                <Text style={styles.radio}>
                  {selectedAddressId === address.id ? '🔘' : '⚪'}
                </Text>
              </View>

              <Text style={styles.addressText}>
                {address.type} Address
              </Text>

              <Text style={styles.addressText}>
                {address.addressLine}, {address.city}
              </Text>

              {!!address.district && (
                <Text style={styles.addressText}>
                  {address.district}
                </Text>
              )}

              <Text style={styles.addressText}>
                Phone: {address.phone}
              </Text>

              {address.isDefault && (
                <Text style={styles.defaultText}>
                  Default Address
                </Text>
              )}
            </TouchableOpacity>
          ))
        )}

        <TouchableOpacity
          style={styles.addAddressButton}
          onPress={onAddAddress}
        >
          <Text style={styles.addAddressText}>
            + Add New Address
          </Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>
          Order Summary
        </Text>

        {cartItems.map((item) => (
          <View key={item.id} style={styles.orderItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>
                {item.product.title}
              </Text>

              <Text style={styles.productQuantity}>
                Quantity: {item.quantity}
              </Text>
            </View>

            <Text style={styles.productPrice}>
              {formatPrice(
                Number(item.product.price) * item.quantity,
              )}
            </Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal</Text>
          <Text style={styles.totalValue}>
            {formatPrice(subtotal)}
          </Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Delivery Fee</Text>
          <Text style={styles.totalValue}>Rs. 0</Text>
        </View>

        <View style={styles.grandTotalRow}>
          <Text style={styles.grandTotalLabel}>
            Total
          </Text>

          <Text style={styles.grandTotalValue}>
            {formatPrice(subtotal)}
          </Text>
        </View>

        <Text style={styles.paymentNote}>
          Payment will be handled in the next step.
        </Text>

        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            (placingOrder || !selectedAddressId || cartItems.length === 0) && {
              opacity: 0.5,
            },
          ]}
          disabled={
            placingOrder ||
            !selectedAddressId ||
            cartItems.length === 0
          }
          onPress={handlePlaceOrder}
        >
          {placingOrder ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.placeOrderText}>
              Place Order
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backText: {
    color: '#1769FF',
    fontSize: 14,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#172033',
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
    paddingBottom: 35,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#172033',
    marginTop: 12,
    marginBottom: 14,
  },
  emptyAddress: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 10,
  },
  emptyText: {
    color: '#777777',
  },
  addressCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  selectedAddress: {
    borderColor: '#1769FF',
    borderWidth: 2,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  addressName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#172033',
  },
  radio: {
    fontSize: 18,
  },
  addressText: {
    fontSize: 13,
    color: '#666666',
    marginTop: 5,
  },
  defaultText: {
    color: '#168447',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
  },
  addAddressButton: {
    backgroundColor: '#EAF1FF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  addAddressText: {
    color: '#1769FF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  orderItem: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  productName: {
    color: '#172033',
    fontWeight: '600',
    fontSize: 14,
  },
  productQuantity: {
    color: '#777777',
    fontSize: 12,
    marginTop: 5,
  },
  productPrice: {
    color: '#1769FF',
    fontWeight: 'bold',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  totalLabel: {
    color: '#666666',
    fontSize: 15,
  },
  totalValue: {
    color: '#172033',
    fontWeight: '600',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#DDDDDD',
    marginTop: 18,
    paddingTop: 16,
  },
  grandTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172033',
  },
  grandTotalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1769FF',
  },
  paymentNote: {
    color: '#777777',
    fontSize: 12,
    marginTop: 18,
    textAlign: 'center',
  },
  placeOrderButton: {
    backgroundColor: '#1769FF',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  placeOrderText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
