import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CreditCard,
  Lock,
  Shield,
  Check,
  Loader2,
  Building,
  Calendar,
  User,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { toast } from "sonner";

type PaymentMethod = "card" | "upi" | "netbanking";

interface PlanDetails {
  name: string;
  price: string;
  period?: string;
  features: string[];
}

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const plan = (location.state?.plan as PlanDetails) || {
    name: "Premium",
    price: "$9.99",
    period: "/month",
    features: [
      "Unlimited wills",
      "Unlimited recipients",
      "Advanced security",
      "Priority support",
      "Enhanced storage",
      "Photo uploads",
      "Asset management",
      "Video messages",
    ],
  };

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: "",
    cardName: "",
    expiryDate: "",
    cvv: "",
    upiId: "",
    bankName: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Format card number with spaces
    if (name === "cardNumber") {
      const formatted = value.replace(/\s/g, "").replace(/(\d{4})/g, "$1 ").trim();
      setFormData({ ...formData, [name]: formatted.slice(0, 19) });
      return;
    }
    
    // Format expiry date
    if (name === "expiryDate") {
      const formatted = value.replace(/\D/g, "").replace(/(\d{2})(\d)/, "$1/$2");
      setFormData({ ...formData, [name]: formatted.slice(0, 5) });
      return;
    }
    
    // Limit CVV to 4 digits
    if (name === "cvv") {
      setFormData({ ...formData, [name]: value.slice(0, 4) });
      return;
    }
    
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (paymentMethod === "card") {
      if (!formData.cardNumber || !formData.cardName || !formData.expiryDate || !formData.cvv) {
        toast.error("Please fill in all card details");
        return;
      }
      if (formData.cardNumber.replace(/\s/g, "").length < 16) {
        toast.error("Please enter a valid card number");
        return;
      }
    } else if (paymentMethod === "upi") {
      if (!formData.upiId || !formData.upiId.includes("@")) {
        toast.error("Please enter a valid UPI ID");
        return;
      }
    } else if (paymentMethod === "netbanking") {
      if (!formData.bankName) {
        toast.error("Please select a bank");
        return;
      }
    }
    
    setLoading(true);
    
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    toast.success("Payment successful! Welcome to " + plan.name);
    navigate("/dashboard");
  };

  const banks = [
    "State Bank of India",
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "Punjab National Bank",
    "Bank of Baroda",
    "Canara Bank",
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Back Button */}
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Pricing
          </Link>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Payment Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="heading-section text-foreground mb-2">Checkout</h1>
              <p className="text-muted-foreground mb-8">
                Complete your payment securely
              </p>

              {/* Payment Method Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-foreground mb-3">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      paymentMethod === "card"
                        ? "border-gold bg-gold/5"
                        : "border-border hover:border-gold/50"
                    }`}
                  >
                    <CreditCard className={`w-6 h-6 ${paymentMethod === "card" ? "text-gold" : "text-muted-foreground"}`} />
                    <span className={`text-sm font-medium ${paymentMethod === "card" ? "text-foreground" : "text-muted-foreground"}`}>
                      Card
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      paymentMethod === "upi"
                        ? "border-gold bg-gold/5"
                        : "border-border hover:border-gold/50"
                    }`}
                  >
                    <div className={`w-6 h-6 flex items-center justify-center font-bold text-sm ${paymentMethod === "upi" ? "text-gold" : "text-muted-foreground"}`}>
                      UPI
                    </div>
                    <span className={`text-sm font-medium ${paymentMethod === "upi" ? "text-foreground" : "text-muted-foreground"}`}>
                      UPI
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("netbanking")}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      paymentMethod === "netbanking"
                        ? "border-gold bg-gold/5"
                        : "border-border hover:border-gold/50"
                    }`}
                  >
                    <Building className={`w-6 h-6 ${paymentMethod === "netbanking" ? "text-gold" : "text-muted-foreground"}`} />
                    <span className={`text-sm font-medium ${paymentMethod === "netbanking" ? "text-foreground" : "text-muted-foreground"}`}>
                      Net Banking
                    </span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {paymentMethod === "card" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Card Number
                      </label>
                      <div className="relative">
                        <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleInputChange}
                          placeholder="1234 5678 9012 3456"
                          className="pl-12"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Cardholder Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          name="cardName"
                          value={formData.cardName}
                          onChange={handleInputChange}
                          placeholder="John Smith"
                          className="pl-12"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Expiry Date
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                          <Input
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleInputChange}
                            placeholder="MM/YY"
                            className="pl-12"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          CVV
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                          <Input
                            name="cvv"
                            value={formData.cvv}
                            onChange={handleInputChange}
                            placeholder="123"
                            type="password"
                            className="pl-12"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {paymentMethod === "upi" && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      UPI ID
                    </label>
                    <Input
                      name="upiId"
                      value={formData.upiId}
                      onChange={handleInputChange}
                      placeholder="yourname@upi"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Enter your UPI ID linked to any UPI app (GPay, PhonePe, Paytm, etc.)
                    </p>
                  </div>
                )}

                {paymentMethod === "netbanking" && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Select Bank
                    </label>
                    <select
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="input-elevated w-full"
                    >
                      <option value="">Choose your bank</option>
                      {banks.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-muted-foreground mt-2">
                      You will be redirected to your bank's secure portal
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="hero"
                  size="lg"
                  className="w-full gap-2 mt-6"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      Pay {plan.price}
                      {plan.period}
                    </>
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-2">
                  <Shield className="w-4 h-4" />
                  Your payment is secured with 256-bit SSL encryption
                </p>
              </form>
            </motion.div>

            {/* Order Summary */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="card-elevated sticky top-24">
                <h2 className="font-serif text-xl font-semibold text-foreground mb-4">
                  Order Summary
                </h2>

                <div className="bg-gradient-to-br from-gold/10 to-gold/5 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-semibold text-foreground">
                      {plan.name} Plan
                    </span>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-foreground">{plan.price}</span>
                      {plan.period && (
                        <span className="text-muted-foreground">{plan.period}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <h3 className="text-sm font-semibold text-foreground">
                    What's included:
                  </h3>
                  {plan.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 text-sm text-foreground"
                    >
                      <Check className="w-4 h-4 text-gold flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex items-center justify-between text-lg font-semibold">
                    <span className="text-foreground">Total</span>
                    <span className="text-foreground">
                      {plan.price}
                      {plan.period}
                    </span>
                  </div>
                  {plan.period && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Billed monthly. Cancel anytime.
                    </p>
                  )}
                </div>

                <div className="mt-6 p-4 bg-sage/20 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        30-Day Money Back Guarantee
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Not satisfied? Get a full refund within 30 days.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checkout;
