
import React, { useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  createAddress,
  CreateAddressData,
} from '../../services/addressService';

interface Props {
  onBack: () => void;
  onSaved: () => void;
}

export default function AddAddressScreen({ onBack, onSaved }: Props) {
  const [type, setType] = useState<'HOME' | 'WORK' | 'OTHER'>('HOME');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (
      !fullName.trim() ||
      !phone.trim() ||
      !addressLine.trim() ||
      !city.trim()
    ) {
      Alert.alert('Required fields', 'Please complete all required fields.');
      return;
    }

    if (!/^\+?[0-9\s-]{7,15}$/.test(phone.trim())) {
      Alert.alert('Invalid phone', 'Please enter a valid phone number.');
      return;
    }

    const data: CreateAddressData = {
      type,
      fullName: fullName.trim(),
      phone: phone.trim(),
      addressLine: addressLine.trim(),
      city: city.trim(),
      district: district.trim() || undefined,
      postalCode: postalCode.trim() || undefined,
      isDefault,
    };

    try {
      setSaving(true);
      await createAddress(data);
      Alert.alert('Success', 'Address saved successfully.', [
        { text: 'OK', onPress: onSaved },
      ]);
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Unable to save address.',
      );
    } finally {
      setSaving(false);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    setter: (value: string) => void,
    placeholder: string,
    required = false,
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}{required ? ' *' : ''}
      </Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={setter}
        placeholder={placeholder}
        placeholderTextColor="#999"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Address</Text>
          <View style={{ width: 55 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.sectionTitle}>Address Information</Text>

          <Text style={styles.label}>Address Type</Text>
          <View style={styles.typeContainer}>
            {(['HOME', 'WORK', 'OTHER'] as const).map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.typeButton,
                  type === item && styles.selectedType,
                ]}
                onPress={() => setType(item)}
              >
                <Text
                  style={[
                    styles.typeText,
                    type === item && styles.selectedTypeText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {renderInput('Full Name', fullName, setFullName, 'Enter full name', true)}
          {renderInput('Phone Number', phone, setPhone, 'Enter phone number', true)}
          {renderInput('Address', addressLine, setAddressLine, 'House number, street', true)}
          {renderInput('City', city, setCity, 'Enter city', true)}
          {renderInput('District', district, setDistrict, 'Enter district')}
          {renderInput('Postal Code', postalCode, setPostalCode, 'Enter postal code')}

          <TouchableOpacity
            style={styles.defaultRow}
            onPress={() => setIsDefault(!isDefault)}
          >
            <View style={[styles.checkbox, isDefault && styles.checkedBox]}>
              {isDefault && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.defaultText}>Set as default address</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveButton, saving && styles.disabledButton]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save Address</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: {
    height: 60,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  backText: { color: '#1769FF', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#172033' },
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#172033',
    marginBottom: 20,
  },
  field: { marginBottom: 16 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#344054',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE2EA',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#172033',
  },
  typeContainer: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#DDE2EA',
    borderRadius: 9,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  selectedType: { backgroundColor: '#1769FF', borderColor: '#1769FF' },
  typeText: { color: '#344054', fontWeight: '600' },
  selectedTypeText: { color: '#FFFFFF' },
  defaultRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 15 },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: '#AAB2C0',
    borderRadius: 5,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedBox: { backgroundColor: '#1769FF', borderColor: '#1769FF' },
  checkmark: { color: '#FFFFFF', fontWeight: 'bold' },
  defaultText: { color: '#344054', fontSize: 14 },
  saveButton: {
    backgroundColor: '#1769FF',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 15,
  },
  disabledButton: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
