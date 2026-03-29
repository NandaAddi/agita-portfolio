"use client";

import { motion } from "framer-motion";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  [propName: string]: any;
}

const Container = ({ 
  children, 
  className = "", 
  delay = 0, 
  ...others 
}: ContainerProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ 
        duration: 0.8, 
        delay: delay,
        ease: "easeOut" 
      }}
      className={`mt-20 p-8 lg:mt-0 ${className}`}
      {...others}
    >
      {children}
    </motion.div>
  );
};

export default Container;
