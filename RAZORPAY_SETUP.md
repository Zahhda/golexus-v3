# Razorpay Payment Integration Setup

This project now includes Razorpay payment gateway integration for hotel bookings. Follow these steps to set up the payment system:

## 1. Create Razorpay Account

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up for a new account or log in
3. Complete the account verification process

## 2. Get API Keys

1. In your Razorpay dashboard, go to **Settings** > **API Keys**
2. Generate a new API key pair
3. Copy the **Key ID** and **Key Secret**

## 3. Environment Variables

Create a `.env.local` file in your project root and add:

```env
# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_key_secret_here

# For frontend (Next.js public variables)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id_here
```

## 4. Test Mode vs Live Mode

### Test Mode (Current Setup)
- Uses test API keys (starts with `rzp_test_`)
- No real money transactions
- Perfect for development and testing
- Test cards: 4111 1111 1111 1111

### Live Mode (Production)
- Uses live API keys (starts with `rzp_live_`)
- Real money transactions
- Requires business verification
- Use only when ready for production

## 5. Features Included

### Checkout Page (`/checkout`)
- Complete booking review
- Guest information form
- Payment method selection
- Razorpay integration
- Test payment option

### Payment Methods
1. **Razorpay Gateway**: Real payment processing
2. **Test Payment**: Direct booking creation (for testing)

### Booking Flow
1. User selects hotel and dates
2. Fills guest information
3. Clicks "Book Now"
4. Redirected to checkout page
5. Chooses payment method
6. Completes payment
7. Redirected to bookings page

## 6. API Endpoints

- `POST /api/payment/create-order`: Creates Razorpay order
- `POST /api/payment/verify`: Verifies payment and creates booking

## 7. Testing

1. Use test API keys
2. Use test payment option for quick testing
3. Use test card numbers for Razorpay testing
4. Check bookings in `/my-bookings` page

## 8. Security Notes

- Never commit real API keys to version control
- Use environment variables for all sensitive data
- Verify payments on the server side
- Keep key secrets secure

## 9. Troubleshooting

### Common Issues:
1. **"Invalid key"**: Check your API key format
2. **"Order not found"**: Ensure order creation is successful
3. **"Payment verification failed"**: Check webhook signature verification

### Debug Steps:
1. Check browser console for errors
2. Verify environment variables are loaded
3. Check server logs for API errors
4. Ensure Razorpay script is loaded

## 10. Production Checklist

- [ ] Replace test keys with live keys
- [ ] Update webhook URLs
- [ ] Test with real payment methods
- [ ] Set up proper error handling
- [ ] Configure SSL certificates
- [ ] Set up monitoring and logging

For more information, visit the [Razorpay Documentation](https://razorpay.com/docs/).
