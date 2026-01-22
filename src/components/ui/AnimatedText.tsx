import { motion } from "framer-motion";
import { ReactNode } from "react";

interface AnimatedTextProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}

const AnimatedText = ({
  text,
  className = "",
  delay = 0,
  duration = 0.5,
  stagger = 0.03,
  as = "span",
}: AnimatedTextProps) => {
  const words = text.split(" ");
  const Tag = as;

  return (
    <Tag className={className}>
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className="inline-block mr-2">
          {word.split("").map((char, charIndex) => (
            <motion.span
              key={charIndex}
              className="inline-block"
              initial={{ opacity: 0, y: 20, rotateX: -90 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{
                delay: delay + wordIndex * 0.1 + charIndex * stagger,
                duration: duration,
                ease: [0.25, 0.46, 0.45, 0.94], // Custom easing for smooth animation
              }}
              whileHover={{
                scale: 1.2,
                color: "#D4AF37", // gold color on hover
                transition: { duration: 0.2 },
              }}
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  );
};

export default AnimatedText;
