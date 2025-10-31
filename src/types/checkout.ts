export interface ShippingAddress {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export interface PaymentInfo {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
}

export interface CheckoutData {
  shippingAddress: ShippingAddress;
  paymentInfo: PaymentInfo;
  paymentMethod: 'credit' | 'debit' | 'paypal';
}