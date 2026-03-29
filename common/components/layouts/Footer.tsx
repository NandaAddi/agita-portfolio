
import React from "react";
import {
  BsLinkedin as LinkedinIcon,
  BsInstagram as InstagramIcon,
  BsYoutube as YoutubeIcon
} from "react-icons/bs";
import { SiGmail as GmailIcon } from "react-icons/si";
import Copyright from "../elements/Copyright";

const socialLinks = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/agita-khairunnisa/",
    icon: <LinkedinIcon size={20} />,
    className: "hover:text-[#0077b5]"
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/agita.kh/",
    icon: <InstagramIcon size={20} />,
    className: "hover:text-[#e4405f]"
  },
  {
    name: "YouTube",
    href: "https://youtube.com/",
    icon: <YoutubeIcon size={20} />,
    className: "hover:text-[#ff0000]"
  },
  {
    name: "Gmail",
    href: "mailto:agitakhairunnisa14@gmail.com",
    icon: <GmailIcon size={20} />,
    className: "hover:text-[#ea4335]"
  }
];

const Footer = () => {
  return (
    <footer className="mx-auto w-full max-w-7xl px-6 py-12 lg:px-12 border-t border-neutral-200 dark:border-neutral-800 font-medium tracking-wide">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <Copyright />
        <div className="flex items-center gap-5 text-neutral-500 dark:text-neutral-500">
          {socialLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.name}
              className={`transition-colors duration-300 ${link.className}`}
            >
              {link.icon}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
