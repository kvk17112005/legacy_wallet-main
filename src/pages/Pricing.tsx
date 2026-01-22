import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

interface Plan {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  highlighted: boolean;
}

const Pricing = () => {
  const navigate = useNavigate();

  const plans: Plan[] = [
    {
      name: "Basic",
      price: "Free",
      description: "Perfect for getting started",
      features: [
        "Create one will",
        "Add up to 5 recipients",
        "Basic security",
        "Email support",
        "Standard storage"
      ],
      highlighted: false
    },
    {
      name: "Premium",
      price: "$9.99",
      period: "/month",
      description: "Best for most families",
      features: [
        "Unlimited wills",
        "Unlimited recipients",
        "Advanced security",
        "Priority support",
        "Enhanced storage",
        "Photo uploads",
        "Asset management",
        "Video messages"
      ],
      highlighted: true
    },
    {
      name: "Family",
      price: "$19.99",
      period: "/month",
      description: "For entire families",
      features: [
        "Everything in Premium",
        "Multiple family members",
        "Shared asset management",
        "Family collaboration",
        "Advanced analytics",
        "Legacy planning tools",
        "24/7 phone support",
        "Legal consultation"
      ],
      highlighted: false
    }
  ];

  const handleGetStarted = (plan: Plan) => {
    if (plan.price === "Free") {
      navigate("/login");
    } else {
      navigate("/checkout", { state: { plan } });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Back Button */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="heading-section text-foreground mb-4">Simple, Transparent Pricing</h1>
            <p className="text-xl text-muted-foreground">
              Choose the plan that works best for you
            </p>
          </motion.div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`rounded-xl overflow-hidden transition-all ${
                  plan.highlighted
                    ? "ring-2 ring-gold shadow-lg shadow-gold/20 scale-105"
                    : "card-elevated"
                }`}
              >
                {plan.highlighted && (
                  <div className="bg-gold text-primary py-2 text-center text-sm font-semibold">
                    Most Popular
                  </div>
                )}

                <div className="p-8">
                  <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>

                  <div className="mb-6">
                    <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                    {plan.period && (
                      <span className="text-muted-foreground ml-2">{plan.period}</span>
                    )}
                  </div>

                  <Button
                    variant={plan.highlighted ? "hero" : "outline"}
                    className="w-full mb-8"
                    onClick={() => handleGetStarted(plan)}
                  >
                    {plan.price === "Free" ? "Get Started Free" : "Subscribe Now"}
                  </Button>

                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm text-foreground"
                      >
                        <Check className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>

          {/* FAQ */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-16"
          >
            <h2 className="heading-small text-foreground text-center mb-8">Frequently Asked Questions</h2>

            <div className="space-y-4">
              {[
                {
                  q: "Can I change plans anytime?",
                  a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately."
                },
                {
                  q: "Is there a free trial?",
                  a: "Yes! Start with our Basic plan for free with no credit card required."
                },
                {
                  q: "What if I need to cancel?",
                  a: "You can cancel anytime. No questions asked, no hidden fees."
                },
                {
                  q: "Are there discounts for annual billing?",
                  a: "Yes! Save 20% when you choose annual billing instead of monthly."
                }
              ].map((item, index) => (
                <motion.div
                  key={item.q}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className="card-elevated p-6"
                >
                  <h3 className="font-semibold text-foreground mb-2">{item.q}</h3>
                  <p className="text-muted-foreground">{item.a}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-r from-navy to-navy-light rounded-xl p-8 text-center"
          >
            <h2 className="font-serif text-2xl font-semibold text-primary-foreground mb-4">
              Start securing your legacy today
            </h2>
            <p className="text-primary-foreground/80 mb-6">
              No credit card required for the Basic plan
            </p>
            <Link to="/login">
              <Button variant="gold" size="lg">
                Get Started Now
              </Button>
            </Link>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Pricing;
