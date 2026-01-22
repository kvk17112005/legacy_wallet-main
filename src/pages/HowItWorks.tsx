import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Shield, Lock, Zap, Heart } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const HowItWorks = () => {
  const steps = [
    {
      number: 1,
      title: "Create Your Will",
      description: "Choose your preferred method - Audio, Video, or Chat. Share your wishes naturally.",
      icon: "📝",
      details: [
        "Select creation method",
        "Record or type your will",
        "AI helps organize content",
        "Save and edit anytime"
      ]
    },
    {
      number: 2,
      title: "Add Your Assets",
      description: "List all assets, properties, digital accounts, and valuables.",
      icon: "🏠",
      details: [
        "Add physical assets",
        "Include digital accounts",
        "Store access details securely",
        "Add descriptions & locations"
      ]
    },
    {
      number: 3,
      title: "Specify Recipients",
      description: "Choose who receives what and add their contact information.",
      icon: "👥",
      details: [
        "Add recipient details",
        "Set relationships",
        "Upload photos",
        "Track verification status"
      ]
    },
    {
      number: 4,
      title: "Review & Finalize",
      description: "Review everything and finalize your digital will.",
      icon: "✓",
      details: [
        "Review all information",
        "Make adjustments",
        "Secure with encryption",
        "Share access with trusted contacts"
      ]
    }
  ];

  const features = [
    {
      icon: <Shield className="w-6 h-6" />,
      title: "100% Secure",
      description: "Military-grade encryption protects your data"
    },
    {
      icon: <Lock className="w-6 h-6" />,
      title: "Private",
      description: "Only authorized people can access your will"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Easy to Use",
      description: "Simple steps to create your complete digital will"
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Peace of Mind",
      description: "Your legacy is protected and organized"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-4xl">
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
            <h1 className="heading-section text-foreground mb-4">How It Works</h1>
            <p className="text-xl text-muted-foreground">
              Create your digital will in 4 simple steps
            </p>
          </motion.div>

          {/* Steps */}
          <div className="space-y-8 mb-16">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card-elevated"
              >
                <div className="flex gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center text-3xl">
                      {step.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-semibold text-gold">Step {step.number}</span>
                      <h3 className="heading-small text-foreground">{step.title}</h3>
                    </div>
                    <p className="text-muted-foreground mb-4">{step.description}</p>
                    <ul className="grid grid-cols-2 gap-2">
                      {step.details.map((detail) => (
                        <li key={detail} className="flex items-center gap-2 text-sm text-foreground">
                          <Check className="w-4 h-4 text-gold" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Features Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-16"
          >
            <h2 className="heading-small text-foreground text-center mb-8">Why Choose Us</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="card-elevated flex gap-4"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gold/20 flex items-center justify-center text-gold">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-xl p-8 text-center shadow-lg border border-border"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center mx-auto mb-6 shadow-gold">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-foreground mb-4">
              Ready to secure your legacy?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your digital will in minutes and give your family peace of mind.
            </p>
            <Link to="/login">
              <Button variant="hero" size="lg" className="gap-2 px-8">
                Get Started Now
              </Button>
            </Link>
            <p className="text-sm text-muted-foreground mt-4 flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" />
              Free to start. No credit card required.
            </p>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default HowItWorks;
