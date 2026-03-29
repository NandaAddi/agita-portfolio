import {
  SiCanva,
  SiAsana,
  SiGoogle,
  SiBlender,
  SiDelphi,
  SiYoutube,
} from "react-icons/si";
import { FaFileExcel, FaFileWord, FaFilePowerpoint } from "react-icons/fa";

export type SkillProps = {
  [key: string]: {
    icon: JSX.Element;
    background: string;
    color: string;
    isActive?: boolean;
  };
};

const iconSize = 26;

export const STACKS: SkillProps = {
  Canva: {
    icon: <SiCanva size={iconSize} />,
    background: "bg-blue-500",
    color: "text-blue-500",
    isActive: true,
  },
  Asana: {
    icon: <SiAsana size={iconSize} />,
    background: "bg-rose-500",
    color: "text-rose-500",
    isActive: true,
  },
  "Google Workspace": {
    icon: <SiGoogle size={iconSize} />,
    background: "bg-blue-600",
    color: "text-blue-600",
    isActive: true,
  },
  "Microsoft Office": {
    icon: <FaFileWord size={iconSize} />,
    background: "bg-red-600",
    color: "text-red-600",
    isActive: true,
  },
  Blender: {
    icon: <SiBlender size={iconSize} />,
    background: "bg-orange-500",
    color: "text-orange-500",
    isActive: true,
  },
  Delphi: {
    icon: <SiDelphi size={iconSize} />,
    background: "bg-blue-800",
    color: "text-blue-800",
    isActive: true,
  },
  Excel: {
    icon: <FaFileExcel size={iconSize} />,
    background: "bg-emerald-600",
    color: "text-emerald-600",
    isActive: true,
  },
  Word: {
    icon: <FaFileWord size={iconSize} />,
    background: "bg-blue-700",
    color: "text-blue-700",
    isActive: true,
  },
  PowerPoint: {
    icon: <FaFilePowerpoint size={iconSize} />,
    background: "bg-orange-700",
    color: "text-orange-700",
    isActive: true,
  },
  YouTube: {
    icon: <SiYoutube size={iconSize} />,
    background: "bg-red-600",
    color: "text-red-600",
    isActive: true,
  },
};
