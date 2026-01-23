import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Lock, CheckCircle, Play } from "lucide-react";
import { motion } from "framer-motion";
import AnimatedText from "@/components/ui/AnimatedText";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const HeroSection = () => {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  
  // Demo video URL - You can use YouTube embed URL or a direct video URL
  // For YouTube: use the embed URL format like "https://www.youtube.com/embed/VIDEO_ID"
  // For local video: place the video in public folder and use "/demo-video.mp4"
  const demoVideoUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ"; // Replace with your actual demo video URL
  
  const trustBadges = [
    { icon: Lock, text: "End-to-End Encrypted" },
    { icon: Shield, text: "GDPR Compliant" },
    { icon: CheckCircle, text: "Bank-Level Security" },
  ];

  return (
    <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-secondary/30 to-sage/20" />
      
      {/* Animated decorative elements */}
      <motion.div 
        className="absolute top-1/4 right-0 w-96 h-96 bg-gold/10 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div 
        className="absolute bottom-0 left-0 w-80 h-80 bg-sage/20 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
      />
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gold/5 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.1, 0.3, 0.1],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            {/* Trust Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.05 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sage/50 text-sm font-medium text-foreground mb-6 backdrop-blur-sm border border-gold/20 shadow-lg"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <Shield className="w-4 h-4 text-gold" />
              </motion.div>
              <AnimatedText 
                text="Trusted by 50,000+ families" 
                className="text-foreground"
                delay={0.25}
                stagger={0.02}
                as="span"
              />
            </motion.div>

            <h1 className="heading-display text-foreground mb-6">
              <AnimatedText 
                text="Your Legacy," 
                className="text-foreground"
                delay={0.3}
                as="span"
              />
              {" "}
              <AnimatedText 
                text="Secured Forever" 
                className="text-gold"
                delay={0.6}
                as="span"
              />
            </h1>

            <motion.p 
              className="body-large mb-8 max-w-xl mx-auto lg:mx-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.6 }}
            >
              Create, manage, and share your digital will with complete peace of mind. 
              Record your last wishes via audio, video, or chat—all encrypted and legally guided.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 0.6 }}
            >
              <Link to="/dashboard">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button variant="hero" size="xl" className="relative overflow-hidden group">
                    <motion.span
                      className="relative z-10"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.5 }}
                    >
                      Start Your Will
                    </motion.span>
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-gold-light to-gold"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: 0 }}
                      transition={{ duration: 0.3 }}
                    />
                  </Button>
                </motion.div>
              </Link>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button 
                  variant="hero-outline" 
                  size="xl" 
                  className="gap-2"
                  onClick={() => setIsVideoOpen(true)}
                >
                  <Play className="w-5 h-5" />
                  Watch Demo
                </Button>
              </motion.div>
            </motion.div>

            {/* Trust Badges */}
            <motion.div 
              className="flex flex-wrap justify-center lg:justify-start gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6 }}
            >
              {trustBadges.map((badge, index) => (
                <motion.div
                  key={badge.text}
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ 
                    delay: 1.7 + index * 0.15,
                    type: "spring",
                    stiffness: 200
                  }}
                  whileHover={{ 
                    scale: 1.1,
                    y: -5,
                    transition: { duration: 0.2 }
                  }}
                  className="trust-badge cursor-pointer"
                >
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ 
                      duration: 2,
                      delay: 2 + index * 0.2,
                      ease: "easeInOut"
                    }}
                  >
                    <badge.icon className="w-4 h-4 text-gold" />
                  </motion.div>
                  {badge.text}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Content - Preview Card */}
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5, type: "spring", stiffness: 100 }}
            className="relative"
          >
            <motion.div 
              className="card-elevated p-8 relative overflow-hidden"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              {/* Animated gradient overlay */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-sage/5"
                animate={{
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              {/* Decorative corner */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-gold/20 to-transparent rounded-tr-xl" />
              
              <motion.div 
                className="flex items-center gap-3 mb-6 relative z-10"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <motion.div 
                  className="w-12 h-12 rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center shadow-lg"
                  animate={{ 
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    duration: 3,
                    repeat: Infinity,
                    repeatDelay: 2
                  }}
                >
                  <Shield className="w-6 h-6 text-primary" />
                </motion.div>
                <div>
                  <h3 className="font-serif font-semibold text-foreground">My Digital Will</h3>
                  <p className="text-sm text-muted-foreground">Last updated: Today</p>
                </div>
              </motion.div>

              {/* Progress Indicator */}
              <motion.div 
                className="mb-6 relative z-10"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
              >
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Completion</span>
                  <motion.span 
                    className="font-medium text-foreground"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                  >
                    75%
                  </motion.span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full w-3/4 bg-gradient-to-r from-gold to-gold-light rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: "75%" }}
                    transition={{ delay: 1.1, duration: 1, ease: "easeOut" }}
                  />
                </div>
              </motion.div>

              {/* Quick Stats */}
              <motion.div 
                className="grid grid-cols-3 gap-4 mb-6 relative z-10"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
              >
                {[
                  { label: "Assets", value: "12" },
                  { label: "Recipients", value: "5" },
                  { label: "Messages", value: "3" },
                ].map((stat, index) => (
                  <motion.div 
                    key={stat.label} 
                    className="text-center p-3 bg-secondary/50 rounded-lg backdrop-blur-sm border border-border/50"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.3 + index * 0.1, type: "spring" }}
                    whileHover={{ 
                      scale: 1.1,
                      backgroundColor: "rgba(212, 175, 55, 0.1)",
                      borderColor: "#D4AF37",
                      transition: { duration: 0.2 }
                    }}
                  >
                    <motion.p 
                      className="font-serif text-xl font-semibold text-foreground"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.4 + index * 0.1 }}
                    >
                      {stat.value}
                    </motion.p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </motion.div>
                ))}
              </motion.div>

              {/* Action */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5 }}
                className="relative z-10"
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button variant="navy" className="w-full">
                    Continue Editing
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Floating Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: -20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ delay: 1.6, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.1, y: -5 }}
              className="absolute -bottom-4 -left-4 bg-card border border-border rounded-xl p-4 shadow-medium backdrop-blur-sm"
            >
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
                >
                  <Lock className="w-5 h-5 text-gold" />
                </motion.div>
                <span className="text-sm font-medium">256-bit Encryption</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Video Demo Modal */}
      <Dialog open={isVideoOpen} onOpenChange={setIsVideoOpen}>
        <DialogContent className="sm:max-w-4xl p-0 overflow-hidden bg-black border-gold/20">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="text-white flex items-center gap-2">
              <Play className="w-5 h-5 text-gold" />
              Legacy Wallet Demo
            </DialogTitle>
          </DialogHeader>
          <div className="relative w-full aspect-video">
            <iframe
              src={isVideoOpen ? demoVideoUrl : ""}
              title="Legacy Wallet Demo Video"
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default HeroSection;
