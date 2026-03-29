import { ReactNode } from "react";
import "react-loading-skeleton/dist/skeleton.css";

interface SkeletonLoaderProps {
  children: ReactNode;
}

const SkeletonLoader = ({ children }: SkeletonLoaderProps) => {
  return (
    <>
      {children}
    </>
  );
};

export default SkeletonLoader;
