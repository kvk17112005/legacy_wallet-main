import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowLeft, Users, Target, Heart, Award } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const About = () => {
  const values = [
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Family First",
      description: "We believe protecting family legacies is the most important thing we can do."
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Simplicity",
      description: "Making complex processes simple so anyone can protect their legacy."
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: "Excellence",
      description: "We're committed to providing the best security and user experience."
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Community",
      description: "Building a community of people who care about their families' futures."
    }
  ];

  const team = [
    {
      name: ".....",
      role: "Founder & CEO",
      bio: "20+ years in digital security and estate planning"
    },
    {
      name: ".....",
      role: "CTO",
      bio: "......."
    },
    {
      name: "........",
      role: "Product Lead",
      bio: "............."
    },
    {
      name: ".............",
      role: "Legal Advisor",
      bio: "............."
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
            <h1 className="heading-section text-foreground mb-4">About Legacy Vault</h1>
            <p className="text-xl text-muted-foreground">
              Protecting what matters most to you
            </p>
          </motion.div>

          {/* Story */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card-elevated p-8 mb-16"
          >
            <h2 className="heading-small text-foreground mb-4">Our Story</h2>
            <p className="text-muted-foreground mb-4">
              Legacy Vault was born from a personal experience. Our founder watched her family struggle to access
              important documents and understand her grandmother's wishes after she passed away. Important memories
              were lost, and critical information couldn't be found.
            </p>
            <p className="text-muted-foreground mb-4">
              We realized that in our digital age, most people don't have a secure, organized place to store their
              wishes, assets, and personal messages. That's when we decided to create Legacy Vault - a platform where
              people can easily create and organize their digital will, ensuring their legacy lives on.
            </p>
            <p className="text-muted-foreground">
              Today, thousands of families trust us to protect their legacies and ensure their wishes are honored.
            </p>
          </motion.div>

          {/* Values */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-16"
          >
            <h2 className="heading-small text-foreground text-center mb-8">Our Values</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {values.map((value, index) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="card-elevated p-6 flex gap-4"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gold/20 flex items-center justify-center text-gold">
                    {value.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">{value.title}</h3>
                    <p className="text-sm text-muted-foreground">{value.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Team */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-16"
          >
            <h2 className="heading-small text-foreground text-center mb-8">Our Team</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {team.map((member, index) => (
                <motion.div
                  key={member.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="card-elevated p-6 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center text-primary-foreground font-bold text-xl mx-auto mb-4">
                    {member.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <h3 className="font-semibold text-foreground">{member.name}</h3>
                  <p className="text-sm text-gold font-medium mb-2">{member.role}</p>
                  <p className="text-sm text-muted-foreground">{member.bio}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid md:grid-cols-3 gap-6 mb-16"
          >
            {[
              { number: "........", label: "Users Trust Us" },
              { number: "......", label: "Wills Created" },
              { number: "......", label: "Uptime Guarantee" }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="card-elevated p-6 text-center"
              >
                <p className="text-3xl font-bold text-gold mb-2">{stat.number}</p>
                <p className="text-foreground font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Contact CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="bg-gradient-to-r from-navy to-navy-light rounded-xl p-8 text-center"
          >
            <h2 className="font-serif text-2xl font-semibold text-primary-foreground mb-4">
              Have questions?
            </h2>
            <p className="text-primary-foreground/80 mb-6">
              We'd love to hear from you. Get in touch with our team.
            </p>
            <Button variant="gold" size="lg">
              Contact Us
            </Button>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default About;
